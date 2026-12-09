import 'dotenv/config';
import { execFile as execFileCallback } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import cookieParser from 'cookie-parser';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import { neon } from '@neondatabase/serverless';
import multer from 'multer';

const app = express();
const port = Number(process.env.PORT || process.env.API_PORT || 3001);
const distPath = fileURLToPath(new URL('../dist/', import.meta.url));
const indexPath = fileURLToPath(new URL('../dist/index.html', import.meta.url));
const execFile = promisify(execFileCallback);
const sessionCookie = 'convertly_sid';
const sessionDuration = 180 * 24 * 60 * 60 * 1000;
const sessionPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const sql = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
const documentUpload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024, files: 1 } });
const documentRateLimit = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false });
const supportedDocumentExtensions = new Map([
  ['word-pdf', new Set(['.doc', '.docx'])],
  ['ppt-pdf', new Set(['.ppt', '.pptx'])],
]);
let databaseReady = false;
let activeDocumentConversions = 0;

app.disable('x-powered-by');
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());
app.use('/api', rateLimit({ windowMs: 60_000, limit: 60, standardHeaders: 'draft-7', legacyHeaders: false }));

function sendDatabaseUnavailable(response) {
  response.status(503).json({ error: 'History storage is not configured. Set DATABASE_URL and restart the API.' });
}

function getSessionId(request, response) {
  const existing = request.cookies[sessionCookie];
  if (existing && sessionPattern.test(existing)) return existing;

  const sessionId = randomUUID();
  response.cookie(sessionCookie, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: sessionDuration,
    path: '/',
  });
  return sessionId;
}

app.get('/api/health', (_request, response) => {
  response.status(databaseReady ? 200 : 503).json({ database: databaseReady ? 'connected' : 'unavailable' });
});

app.get('/api/history', async (request, response) => {
  if (!databaseReady) return sendDatabaseUnavailable(response);
  try {
    const sessionId = getSessionId(request, response);
    const entries = await sql`
      SELECT id, tool_id, result_text, created_at
      FROM conversion_history
      WHERE session_id = ${sessionId}
      ORDER BY created_at DESC
      LIMIT 50
    `;
    response.json({ entries });
  } catch (error) {
    console.error('History read failed:', error.message);
    response.status(500).json({ error: 'Could not load conversion history.' });
  }
});

app.post('/api/history', async (request, response) => {
  if (!databaseReady) return sendDatabaseUnavailable(response);
  const { toolId, result } = request.body ?? {};
  if (typeof toolId !== 'string' || !/^[a-z0-9-]{1,80}$/.test(toolId)) {
    return response.status(400).json({ error: 'A valid toolId is required.' });
  }
  if (typeof result !== 'string' || result.length === 0 || result.length > 5000) {
    return response.status(400).json({ error: 'Result must contain 1 to 5,000 characters.' });
  }

  try {
    const sessionId = getSessionId(request, response);
    const [entry] = await sql`
      INSERT INTO conversion_history (session_id, tool_id, result_text)
      VALUES (${sessionId}, ${toolId}, ${result})
      RETURNING id, tool_id, result_text, created_at
    `;
    await sql`
      DELETE FROM conversion_history
      WHERE session_id = ${sessionId}
        AND id NOT IN (
          SELECT id FROM conversion_history
          WHERE session_id = ${sessionId}
          ORDER BY created_at DESC
          LIMIT 50
        )
    `;
    response.status(201).json({ entry });
  } catch (error) {
    console.error('History save failed:', error.message);
    response.status(500).json({ error: 'Could not save conversion history.' });
  }
});

app.delete('/api/history', async (request, response) => {
  if (!databaseReady) return sendDatabaseUnavailable(response);
  const sessionId = request.cookies[sessionCookie];
  if (!sessionId || !sessionPattern.test(sessionId)) return response.json({ deleted: 0 });

  try {
    const deleted = await sql`
      DELETE FROM conversion_history
      WHERE session_id = ${sessionId}
      RETURNING id
    `;
    response.json({ deleted: deleted.length });
  } catch (error) {
    console.error('History delete failed:', error.message);
    response.status(500).json({ error: 'Could not clear conversion history.' });
  }
});

app.post('/api/documents/convert', documentRateLimit, documentUpload.single('file'), async (request, response) => {
  const { toolId } = request.body ?? {};
  const extension = request.file && path.extname(request.file.originalname).toLowerCase();
  const allowedExtensions = supportedDocumentExtensions.get(toolId);
  if (!allowedExtensions) return response.status(400).json({ error: 'This document conversion is not supported.' });
  if (!request.file) return response.status(400).json({ error: 'Choose a document to convert.' });
  if (!allowedExtensions.has(extension)) {
    return response.status(400).json({ error: 'Choose a file matching the selected document format.' });
  }
  if (activeDocumentConversions >= 1) {
    return response.status(429).json({ error: 'Another document is being converted. Please try again shortly.' });
  }

  activeDocumentConversions += 1;
  let workDirectory;
  try {
    workDirectory = await mkdtemp(path.join(tmpdir(), 'convertly-doc-'));
    const inputPath = path.join(workDirectory, `${randomUUID()}${extension}`);
    const profilePath = path.join(workDirectory, 'profile');
    await writeFile(inputPath, request.file.buffer, { flag: 'wx', mode: 0o600 });
    const executable = process.env.SOFFICE_PATH || (process.platform === 'win32'
      ? path.join(process.env.ProgramFiles || 'C:\\Program Files', 'LibreOffice', 'program', 'soffice.com')
      : 'soffice');
    await execFile(executable, [
      '--headless', '--nologo', '--nodefault', '--nolockcheck',
      `-env:UserInstallation=${pathToFileURL(profilePath).href}`,
      '--convert-to', 'pdf', '--outdir', workDirectory, inputPath,
    ], { timeout: 90_000, maxBuffer: 1024 * 1024, windowsHide: true });

    const outputPath = inputPath.replace(/\.[^.]+$/, '.pdf');
    const output = await readFile(outputPath);
    if (!output.subarray(0, 5).equals(Buffer.from('%PDF-')) || output.length > 50 * 1024 * 1024) {
      return response.status(422).json({ error: 'The converted document is invalid or exceeds the 50 MB output limit.' });
    }
    const baseName = path.basename(request.file.originalname, extension)
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .slice(0, 80) || 'converted-document';
    response.setHeader('Content-Type', 'application/pdf');
    response.setHeader('Content-Length', output.length);
    response.setHeader('Content-Disposition', `attachment; filename="${baseName}.pdf"`);
    response.setHeader('X-Output-Filename', encodeURIComponent(`${baseName}.pdf`));
    response.send(output);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return response.status(503).json({ error: 'LibreOffice is not installed. Install it or set SOFFICE_PATH, then restart the API.' });
    }
    if (error.killed || error.code === 'ETIMEDOUT') {
      return response.status(408).json({ error: 'Document conversion took too long and was stopped.' });
    }
    console.error('Document conversion failed:', error.message);
    response.status(422).json({ error: 'LibreOffice could not convert this document. Check that the file is valid.' });
  } finally {
    activeDocumentConversions -= 1;
    if (workDirectory) await rm(workDirectory, { recursive: true, force: true }).catch(() => {});
  }
});

app.use((error, _request, response, next) => {
  if (error instanceof multer.MulterError) {
    const status = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    return response.status(status).json({ error: status === 413 ? 'Files must be 20 MB or smaller.' : 'Invalid document upload.' });
  }
  next(error);
});

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(distPath, { index: false, maxAge: '1d' }));
  app.use((request, response, next) => {
    if (request.method !== 'GET' || request.path === '/api' || request.path.startsWith('/api/')) return next();
    response.sendFile(indexPath);
  });
}

async function start() {
  if (sql) {
    try {
      await sql`
        CREATE TABLE IF NOT EXISTS conversion_history (
          id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          session_id UUID NOT NULL,
          tool_id TEXT NOT NULL CHECK (char_length(tool_id) <= 80),
          result_text TEXT NOT NULL CHECK (char_length(result_text) BETWEEN 1 AND 5000),
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`CREATE INDEX IF NOT EXISTS conversion_history_session_created_idx ON conversion_history (session_id, created_at DESC)`;
      databaseReady = true;
      console.log('Neon history database is ready.');
    } catch (error) {
      console.error('Neon database initialization failed:', error.message);
    }
  } else {
    console.warn('DATABASE_URL is unset; conversion history is disabled.');
  }

  app.listen(port, '0.0.0.0', () => console.log(`Convertly API listening on port ${port}.`));
}

start();
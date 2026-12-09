import { createIcons, Search, ArrowRight, Zap, Moon, Sun, Calculator, Thermometer, Ruler, Weight, Braces, Image, Link, Palette, FileText, CodeXml, Replace, X, Copy, RotateCcw, Upload, Download, AlertCircle, Binary, ScanLine, Hash, Boxes, CircleDot } from 'lucide';
import { convertNumber } from './converters/number.js';
import { convertUnit } from './converters/unit.js';
import { convertTemperature } from './converters/temperature.js';
import { convertDeveloper } from './converters/developer.js';
import { bindSearch } from './search.js';
import { bindTheme } from './theme.js';
import { bindHistory, saveConversion } from './history.js';

const iconLibrary = { Search, ArrowRight, Zap, Moon, Sun, Calculator, Thermometer, Ruler, Weight, Braces, Image, Link, Palette, FileText, CodeXml, Replace, X, Copy, RotateCcw, Upload, Download, AlertCircle, Binary, ScanLine, Hash, Boxes, CircleDot };
const categories = [
  { id: 'numbers', label: 'Number Converter', icon: 'calculator' },
  { id: 'units', label: 'Unit Converter', icon: 'ruler' },
  { id: 'temperature', label: 'Temperature Converter', icon: 'thermometer' },
  { id: 'developer', label: 'Developer Tools', icon: 'braces' },
  { id: 'images', label: 'Image Converter', icon: 'image' },
  { id: 'documents', label: 'Document Converter', icon: 'file-text' },
];
const tools = [
  { id: 'decimal-binary', name: 'Decimal to Binary', description: 'Convert decimal numbers to binary.', category: 'numbers', mode: 'text', icon: 'binary', from: 'Decimal', to: 'Binary' },
  { id: 'binary-decimal', name: 'Binary to Decimal', description: 'Convert binary numbers to decimal.', category: 'numbers', mode: 'text', icon: 'scan-line', from: 'Binary', to: 'Decimal' },
  { id: 'decimal-hex', name: 'Decimal to Hexadecimal', description: 'Convert decimal numbers to hexadecimal.', category: 'numbers', mode: 'text', icon: 'hash', from: 'Decimal', to: 'Hexadecimal' },
  { id: 'hex-decimal', name: 'Hexadecimal to Decimal', description: 'Convert hexadecimal numbers to decimal.', category: 'numbers', mode: 'text', icon: 'code-xml', from: 'Hexadecimal', to: 'Decimal' },
  { id: 'decimal-octal', name: 'Decimal to Octal', description: 'Convert decimal numbers to octal.', category: 'numbers', mode: 'text', icon: 'boxes', from: 'Decimal', to: 'Octal' },
  { id: 'octal-decimal', name: 'Octal to Decimal', description: 'Convert octal numbers to decimal.', category: 'numbers', mode: 'text', icon: 'circle-dot', from: 'Octal', to: 'Decimal' },
  { id: 'km-meter', name: 'Kilometer to Meter', description: 'Convert kilometers to meters.', category: 'units', mode: 'text', icon: 'ruler', from: 'Kilometer (km)', to: 'Meter (m)' },
  { id: 'meter-cm', name: 'Meter to Centimeter', description: 'Convert meters to centimeters.', category: 'units', mode: 'text', icon: 'ruler', from: 'Meter (m)', to: 'Centimeter (cm)' },
  { id: 'kg-gram', name: 'Kilogram to Gram', description: 'Convert kilograms to grams.', category: 'units', mode: 'text', icon: 'weight', from: 'Kilogram (kg)', to: 'Gram (g)' },
  { id: 'liter-ml', name: 'Liter to Milliliter', description: 'Convert liters to milliliters.', category: 'units', mode: 'text', icon: 'replace', from: 'Liter (L)', to: 'Milliliter (mL)' },
  { id: 'inch-cm', name: 'Inch to Centimeter', description: 'Convert inches to centimeters.', category: 'units', mode: 'text', icon: 'ruler', from: 'Inch (in)', to: 'Centimeter (cm)' },
  { id: 'km-mile', name: 'Kilometer to Mile', description: 'Convert kilometers to miles.', category: 'units', mode: 'text', icon: 'ruler', from: 'Kilometer (km)', to: 'Mile (mi)' },
  { id: 'c-f', name: 'Celsius to Fahrenheit', description: 'Convert Celsius to Fahrenheit.', category: 'temperature', mode: 'text', icon: 'thermometer', from: 'Celsius (°C)', to: 'Fahrenheit (°F)' },
  { id: 'f-c', name: 'Fahrenheit to Celsius', description: 'Convert Fahrenheit to Celsius.', category: 'temperature', mode: 'text', icon: 'thermometer', from: 'Fahrenheit (°F)', to: 'Celsius (°C)' },
  { id: 'c-k', name: 'Celsius to Kelvin', description: 'Convert Celsius to Kelvin.', category: 'temperature', mode: 'text', icon: 'thermometer', from: 'Celsius (°C)', to: 'Kelvin (K)' },
  { id: 'k-c', name: 'Kelvin to Celsius', description: 'Convert Kelvin to Celsius.', category: 'temperature', mode: 'text', icon: 'thermometer', from: 'Kelvin (K)', to: 'Celsius (°C)' },
  { id: 'json-format', name: 'JSON Formatter', description: 'Format and validate JSON data.', category: 'developer', mode: 'text', icon: 'braces' },
  { id: 'json-minify', name: 'JSON Minifier', description: 'Minify JSON data.', category: 'developer', mode: 'text', icon: 'code-xml' },
  { id: 'base64-encode', name: 'Base64 Encoder', description: 'Encode UTF-8 text as Base64.', category: 'developer', mode: 'text', icon: 'palette' },
  { id: 'base64-decode', name: 'Base64 Decoder', description: 'Decode Base64 UTF-8 text.', category: 'developer', mode: 'text', icon: 'palette' },
  { id: 'url-encode', name: 'URL Encoder', description: 'Encode text for use in URLs.', category: 'developer', mode: 'text', icon: 'link' },
  { id: 'url-decode', name: 'URL Decoder', description: 'Decode URL-encoded text.', category: 'developer', mode: 'text', icon: 'link' },
  { id: 'html-format', name: 'HTML Formatter', description: 'Format HTML markup for readability.', category: 'developer', mode: 'text', icon: 'code-xml' },
  { id: 'html-minify', name: 'HTML Minifier', description: 'Remove excess whitespace from HTML.', category: 'developer', mode: 'text', icon: 'code-xml' },
  { id: 'image-jpg-png', name: 'JPG to PNG', description: 'Convert JPG images to PNG.', category: 'images', mode: 'file', icon: 'image', accept: 'image/jpeg,.jpg,.jpeg', output: 'PNG image' },
  { id: 'image-png-jpg', name: 'PNG to JPG', description: 'Convert PNG images to JPG.', category: 'images', mode: 'file', icon: 'image', accept: 'image/png,.png', output: 'JPG image' },
  { id: 'image-png-webp', name: 'PNG to WEBP', description: 'Convert PNG images to WEBP.', category: 'images', mode: 'file', icon: 'image', accept: 'image/png,.png', output: 'WEBP image' },
  { id: 'image-webp-jpg', name: 'WEBP to JPG', description: 'Convert WEBP images to JPG.', category: 'images', mode: 'file', icon: 'image', accept: 'image/webp,.webp', output: 'JPG image' },
  { id: 'image-compress', name: 'Image Compressor', description: 'Compress images to a smaller WEBP file.', category: 'images', mode: 'file', icon: 'image', accept: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp', output: 'Compressed WEBP image' },
  { id: 'pdf-jpg', name: 'PDF to JPG', description: 'Export the first PDF page as a JPG image.', category: 'documents', mode: 'file', icon: 'file-text', accept: 'application/pdf,.pdf', output: 'JPG image' },
  { id: 'jpg-pdf', name: 'JPG to PDF', description: 'Place a JPG image into a PDF file.', category: 'documents', mode: 'file', icon: 'file-text', accept: 'image/jpeg,.jpg,.jpeg', output: 'PDF document' },
  { id: 'word-pdf', name: 'Word to PDF', description: 'Convert a Word document to PDF with LibreOffice.', category: 'documents', mode: 'server-file', icon: 'file-text', accept: '.doc,.docx', output: 'PDF document' },
  { id: 'ppt-pdf', name: 'PPT to PDF', description: 'Convert a PowerPoint presentation to PDF with LibreOffice.', category: 'documents', mode: 'server-file', icon: 'file-text', accept: '.ppt,.pptx', output: 'PDF document' },
  { id: 'pdf-word', name: 'PDF to Word', description: 'PDF to Word requires layout reconstruction and OCR.', category: 'documents', mode: 'unavailable', icon: 'file-text', accept: 'application/pdf,.pdf', output: 'Word document', unavailableError: 'PDF to Word is not enabled: faithful conversion requires layout reconstruction and OCR. No substitute document was created.' },
];
const popularIds = ['decimal-binary', 'c-f', 'km-mile', 'kg-gram', 'json-format', 'image-jpg-png', 'url-encode', 'base64-encode'];
const iconNames = new Set(['calculator', 'thermometer', 'ruler', 'weight', 'braces', 'image', 'link', 'palette', 'file-text', 'code-xml', 'replace', 'binary', 'scan-line', 'hash', 'boxes', 'circle-dot']);
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

function cardMarkup(tool) {
  const icon = iconNames.has(tool.icon) ? tool.icon : 'zap';
  return `<button class="tool-card" type="button" data-tool-id="${tool.id}" data-search-text="${escapeHtml(`${tool.name} ${tool.description} ${tool.category}`.toLowerCase())}">
    <span class="tool-icon"><i data-lucide="${icon}"></i></span>
    <span class="tool-copy"><strong>${escapeHtml(tool.name)}</strong><span>${escapeHtml(tool.description)}</span></span>
    <span class="card-arrow"><i data-lucide="arrow-right"></i></span>
  </button>`;
}

function renderCatalog() {
  const popular = tools.filter((tool) => popularIds.includes(tool.id));
  document.querySelector('#popular-tools').innerHTML = popular.map(cardMarkup).join('');
  document.querySelector('#category-list').innerHTML = categories.map((category) => {
    const count = tools.filter((tool) => tool.category === category.id).length;
    return `<a class="category-link" href="#group-${category.id}" data-category="${category.id}"><span>${escapeHtml(category.label)}</span><span>${count} tools <i data-lucide="arrow-right"></i></span></a>`;
  }).join('');
  document.querySelector('#all-tools').innerHTML = categories.map((category) => {
    const categoryTools = tools.filter((tool) => tool.category === category.id);
    return `<section class="content-section tool-group" id="group-${category.id}" aria-labelledby="heading-${category.id}">
      <div class="section-heading"><h2 id="heading-${category.id}">${escapeHtml(category.label)}</h2></div>
      <div class="tool-grid">${categoryTools.map(cardMarkup).join('')}</div>
    </section>`;
  }).join('');
  createIcons({ icons: iconLibrary, attrs: { 'stroke-width': 2 } });
}

function showError(root, message) {
  const element = root.querySelector('.error-message');
  element.textContent = message;
  element.classList.add('is-visible');
}

function renderDialog(tool) {
  const root = document.querySelector('#dialog-root');
  const isText = tool.mode === 'text';
  const unavailable = tool.mode === 'unavailable';
  const dialog = document.createElement('div');
  dialog.className = 'dialog-backdrop';
  dialog.innerHTML = `<section class="converter-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
    <div class="dialog-top"><div class="dialog-title"><span class="tool-icon"><i data-lucide="${iconNames.has(tool.icon) ? tool.icon : 'zap'}"></i></span><div><h2 id="dialog-title">${escapeHtml(tool.name)}</h2><p>${escapeHtml(tool.description)}</p></div></div><button class="icon-button close-dialog" type="button" aria-label="Close converter"><i data-lucide="x"></i></button></div>
    ${unavailable ? `<div class="notice">PDF to Word is not available because reliable results require layout reconstruction and, for scanned files, OCR. Convertly will not upload your PDF or return a substitute document.</div>`
    : isText ? `<label class="field-label" for="source-input">${tool.from ? `${escapeHtml(tool.from)} value` : 'Input'}</label><textarea class="converter-input" id="source-input" placeholder="${tool.from ? `Enter ${escapeHtml(tool.from.toLowerCase())} value...` : 'Paste or type your data...'}" spellcheck="false"></textarea>
      ${tool.from ? `<div class="conversion-row"><div><label class="field-label">From</label><select class="converter-select" disabled><option>${escapeHtml(tool.from)}</option></select></div><div><label class="field-label">To</label><select class="converter-select" disabled><option>${escapeHtml(tool.to)}</option></select></div></div>` : ''}
      <div class="dialog-actions"><button class="primary-button" type="button" id="convert-button">Convert</button><button class="secondary-button" type="button" id="reset-button"><i data-lucide="rotate-ccw"></i> Reset</button></div>
      <label class="save-history-option"><input id="save-history" type="checkbox" /> Save result to browser history</label><p class="save-history-note">Only the output text and converter ID are saved. Your input is not stored.</p><p class="history-status" id="save-status" role="status"></p>
      <div class="output-wrap" id="output-wrap"><div class="output-head"><label class="field-label">Result</label><button class="copy-button" id="copy-button" type="button"><i data-lucide="copy"></i> Copy</button></div><pre class="converter-output output-text" id="output-text"></pre></div>`
    : `<label class="field-label">Select an input file (max 20 MB)</label><div class="drop-zone" id="drop-zone" tabindex="0" role="button" aria-label="Choose or drop a file"><div><i data-lucide="upload"></i><strong>Drop a file here or browse</strong><span>Supported: ${escapeHtml(tool.accept.replaceAll(',', ', '))}</span></div></div><input id="file-input" type="file" accept="${tool.accept}" hidden /><div class="file-meta" id="file-meta">No file selected</div>
      ${tool.mode === 'server-file' ? `<label class="upload-consent"><input id="upload-consent" type="checkbox" /><span>I agree to upload this document temporarily for conversion.</span></label><p class="save-history-note">The file is sent to this server and deleted after conversion. Maximum size: 20 MB.</p>` : ''}
      <div class="dialog-actions"><button class="primary-button" type="button" id="convert-button">Convert to ${escapeHtml(tool.output)}</button><button class="secondary-button" type="button" id="reset-button"><i data-lucide="rotate-ccw"></i> Reset</button></div>
      <div class="output-wrap" id="output-wrap"><div class="output-head"><label class="field-label">Result</label><a class="download-link" id="download-link" download><i data-lucide="download"></i> Download file</a></div><div class="converter-output output-text" id="output-text"></div></div>`}
    <div class="error-message" role="alert"></div>
  </section>`;
  root.replaceChildren(dialog);
  createIcons({ icons: iconLibrary, attrs: { 'stroke-width': 2 } });
  const close = () => {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    root.replaceChildren();
    document.removeEventListener('keydown', onKeydown);
  };
  const onKeydown = (event) => { if (event.key === 'Escape') close(); };
  document.addEventListener('keydown', onKeydown);
  dialog.querySelector('.close-dialog').addEventListener('click', close);
  dialog.addEventListener('click', (event) => { if (event.target === dialog) close(); });
  const sourceInput = dialog.querySelector('#source-input');
  const saveHistoryToggle = dialog.querySelector('#save-history');
  const saveStatus = dialog.querySelector('#save-status');
  if (saveHistoryToggle) {
    saveHistoryToggle.checked = localStorage.getItem('convertly-save-history') === 'true';
    saveHistoryToggle.addEventListener('change', () => {
      localStorage.setItem('convertly-save-history', String(saveHistoryToggle.checked));
      saveStatus.textContent = saveHistoryToggle.checked ? 'Future results will be saved after conversion.' : 'Future results will not be saved.';
      saveStatus.classList.remove('is-error');
    });
  }
  const fileInput = dialog.querySelector('#file-input');
  const uploadConsent = dialog.querySelector('#upload-consent');
  const fileMeta = dialog.querySelector('#file-meta');
  let selectedFile = null;
  let resultUrl = null;
  const outputWrap = dialog.querySelector('#output-wrap');
  const outputText = dialog.querySelector('#output-text');

  const acceptFile = (file) => {
    if (!file) return;
    const rejectFile = (message) => {
      selectedFile = null;
      fileMeta.textContent = 'No valid file selected';
      showError(dialog, message);
    };
    if (file.size > 20 * 1024 * 1024) { rejectFile('Files must be 20 MB or smaller.'); return; }
    const acceptedTypes = tool.accept.split(',').map((type) => type.trim().toLowerCase());
    const fileType = file.type.toLowerCase();
    const fileName = file.name.toLowerCase();
    const isAccepted = acceptedTypes.some((type) => type.startsWith('.')
      ? fileName.endsWith(type)
      : type.endsWith('/*') ? fileType.startsWith(type.slice(0, -1)) : type === fileType);
    if (!isAccepted) { rejectFile('Choose a file matching the required input format.'); return; }
    selectedFile = file;
    fileMeta.textContent = `${file.name} · ${(file.size / 1024 / 1024).toFixed(2)} MB`;
    dialog.querySelector('.error-message').classList.remove('is-visible');
  };
  if (fileInput) {
    fileInput.addEventListener('change', () => acceptFile(fileInput.files[0]));
    const dropZone = dialog.querySelector('#drop-zone');
    if (dropZone) {
      dropZone.addEventListener('click', () => fileInput.click());
      dropZone.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fileInput.click(); } });
      dropZone.addEventListener('dragover', (event) => { event.preventDefault(); dropZone.classList.add('is-dragging'); });
      dropZone.addEventListener('dragleave', () => dropZone.classList.remove('is-dragging'));
      dropZone.addEventListener('drop', (event) => { event.preventDefault(); dropZone.classList.remove('is-dragging'); acceptFile(event.dataTransfer.files[0]); });
    }
  }
  const resetButton = dialog.querySelector('#reset-button');
  if (resetButton) resetButton.addEventListener('click', () => {
    if (sourceInput) sourceInput.value = '';
    if (fileInput) fileInput.value = '';
    if (uploadConsent) uploadConsent.checked = false;
    selectedFile = null;
    if (fileMeta) fileMeta.textContent = 'No file selected';
    dialog.querySelector('.error-message').classList.remove('is-visible');
    outputWrap?.classList.remove('is-visible');
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    resultUrl = null;
  });
  const convertButton = dialog.querySelector('#convert-button');
  if (convertButton) convertButton.addEventListener('click', async () => {
    dialog.querySelector('.error-message').classList.remove('is-visible');
    try {
      if (isText) {
        const source = sourceInput.value;
        let result;
        if (tool.category === 'numbers') result = convertNumber(tool.id, source);
        else if (tool.category === 'units') result = convertUnit(tool.id, source);
        else if (tool.category === 'temperature') result = convertTemperature(tool.id, source);
        else result = convertDeveloper(tool.id, source);
        outputText.textContent = result;
        outputWrap.classList.add('is-visible');
        if (saveHistoryToggle.checked) await saveConversion(tool.id, result, saveStatus, tools);
        else saveStatus.textContent = 'This result was not saved.';
      } else {
        if (!selectedFile) throw new Error('Choose a file to convert.');
        if (unavailable) throw new Error(tool.unavailableError);
        let result;
        if (tool.mode === 'server-file') {
          if (!uploadConsent.checked) throw new Error('Please agree to the temporary document upload first.');
          const form = new FormData();
          form.append('toolId', tool.id);
          form.append('file', selectedFile);
          const response = await fetch('/api/documents/convert', { method: 'POST', body: form, credentials: 'same-origin' });
          if (!response.ok) {
            const payload = await response.json().catch(() => ({}));
            throw new Error(payload.error || 'Document conversion failed.');
          }
          const encodedName = response.headers.get('x-output-filename');
          result = {
            blob: await response.blob(),
            fileName: encodedName ? decodeURIComponent(encodedName) : `${selectedFile.name.replace(/\.[^.]+$/, '')}.pdf`,
          };
        } else if (tool.category === 'images') {
          const converter = await import('./converters/image.js');
          result = await converter.convertImage(tool.id, selectedFile);
        } else {
          const converter = await import('./converters/document.js');
          result = await converter.convertDocument(tool.id, selectedFile);
        }
        if (resultUrl) URL.revokeObjectURL(resultUrl);
        resultUrl = URL.createObjectURL(result.blob);
        outputText.textContent = `${result.fileName} · ${result.width && result.height ? `${result.width} × ${result.height} · ` : ''}${(result.blob.size / 1024 / 1024).toFixed(2)} MB${result.note ? ` · ${result.note}` : ''}`;
        const download = dialog.querySelector('#download-link');
        download.href = resultUrl;
        download.download = result.fileName;
        download.classList.add('is-visible');
        outputWrap.classList.add('is-visible');
      }
    } catch (error) { showError(dialog, error.message || 'Conversion failed.'); }
  });
  const copy = dialog.querySelector('#copy-button');
  if (copy) copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(outputText.textContent); copy.innerHTML = '<i data-lucide="copy"></i> Copied'; createIcons({ icons: iconLibrary }); }
    catch { showError(dialog, 'Clipboard access is unavailable in this browser context.'); }
  });
  if (sourceInput) sourceInput.focus();
}

renderCatalog();
bindSearch(tools);
bindTheme(iconLibrary);
bindHistory(tools);
document.querySelector('#copyright-year').textContent = new Date().getFullYear();
document.querySelector('#popular-tools').addEventListener('click', (event) => {
  const card = event.target.closest('[data-tool-id]');
  if (card) renderDialog(tools.find((tool) => tool.id === card.dataset.toolId));
});
document.querySelector('#all-tools').addEventListener('click', (event) => {
  const card = event.target.closest('[data-tool-id]');
  if (card) renderDialog(tools.find((tool) => tool.id === card.dataset.toolId));
});

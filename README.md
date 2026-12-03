# Convertly

Convertly is a browser-first collection of number, unit, temperature, developer, image and document converters.

## Run locally

Requirements: Node.js 20 or newer. Word and PowerPoint conversion also requires LibreOffice locally; the included Docker image installs it for deployment.

```sh
npm install
npm run dev
```

Create a Neon project, copy its pooled connection string, then make a local environment file:

```powershell
Copy-Item .env.example .env
```

Put the Neon connection string in `.env` as `DATABASE_URL`. Keep `.env` private; it is ignored by git. Start the frontend and API together with `npm run dev`, then open the Vite URL (normally `http://localhost:5173`). The API creates the `conversion_history` table and index on startup. If `DATABASE_URL` is absent, converters still work but history stays unavailable.

For local Word/PPT conversion, install LibreOffice and ensure `soffice` is on `PATH`. On Windows, set `SOFFICE_PATH` in `.env` to the full path of `soffice.com`, for example `C:/Program Files/LibreOffice/program/soffice.com`.

Create a production frontend build with `npm run build`. The Express API must also be deployed with `DATABASE_URL` and routed under the same origin at `/api` (or an equivalent reverse proxy).

## Publish on Render

The included `render.yaml` configures one public Docker web service with LibreOffice that serves the frontend and API together. Push the project to a Git repository, create a new Render Blueprint from that repository, and set `DATABASE_URL` in Render's environment prompt using the Neon pooled connection string. Render will build and publish the site at its `onrender.com` address. The free instance may sleep when idle and take a short time to wake.

## Browser-supported conversions

Number, unit and temperature conversions, JSON/HTML utilities, Base64 and URL encoding run directly in the browser. Image format conversions and compression use the Canvas API. PDF to JPG renders the first page with PDF.js; JPG to PDF uses jsPDF. File input is limited to 20 MB, and these tools do not upload files.

PDF to JPG currently exports page 1 only. Image compression outputs WEBP and is lossy; the browser selects the final encoding support.

## Document conversion limits

Word to PDF and PPT to PDF use LibreOffice in headless mode on the server. They require explicit per-conversion consent to upload the file, accept files up to 20 MB, and delete temporary files after conversion. The service processes one document at a time and stops conversions after 90 seconds. PDF to Word is not a faithful direct conversion in general; it requires a dedicated layout reconstruction and, for scanned documents, OCR pipeline, so it remains unavailable rather than generating a misleading file.

## Security and privacy

Image, PDF/JPG, and other supported browser conversions happen locally. Word/PPT files are sent only after explicit consent, stored in a temporary directory during processing, and deleted afterward; original files and converter inputs are not saved to Neon. Saving a text result to history is separately opt-in and unchecked by default; the API stores only the tool ID, result text (up to 5,000 characters), an anonymous browser-session ID, and timestamp. The session cookie is HTTP-only and same-site. Each browser retains at most 50 results and can clear its history from the History section. There are no user accounts, so clearing browser cookies loses access to that browser's saved history.

File input is capped at 20 MB. The font and icon assets currently load from Google Fonts and the npm bundle respectively; converters themselves need no paid API. Run `npm test` for converter tests and `npm audit` to check dependencies.

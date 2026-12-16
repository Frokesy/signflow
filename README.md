# SignFlow

Run `npm ci` and `npm run dev` with Node 24. Open http://localhost:3000.

Choose a PDF or open the sample. Create a signature, then click its saved preview or drag it onto a page. Drag stamps to move them and use the lower-right handle to resize. Download the signed copy before closing the tab.

PDF.js renders the active page. Positions and sizes are fractions of the rotated, cropped viewport. Export maps the bottom-left of each stamp back to PDF coordinates and embeds its PNG with pdf-lib. These are visual signatures without cryptographic certification.

Documents and saved signatures live in tab memory and disappear on refresh. Fonts, worker, character maps and decoders are served from the same origin. Next configuration copies PDF.js runtime assets into public/pdfjs from the installed package.

Run `npm run lint`, `npm run typecheck` and `npm run test:e2e` to verify. Playwright requires Chromium (`npx playwright install chromium`).

import { cpSync } from "node:fs";
for (const path of [
  "build/pdf.worker.min.mjs",
  "cmaps",
  "standard_fonts",
  "wasm",
  "iccs",
]) {
  cpSync("node_modules/pdfjs-dist/" + path, "public/pdfjs/" + path, {
    recursive: true,
  });
}
const config = { devIndicators: false };
export default config;

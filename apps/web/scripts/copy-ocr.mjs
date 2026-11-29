// Copies the OCR engine, its core and the English data from node_modules into public/ocr, so the served
// files always match the installed tesseract.js. Runs before dev and build; the copies are not committed.
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const root = (pkg) => dirname(require.resolve(`${pkg}/package.json`));
const out = fileURLToPath(new URL("../public/ocr/", import.meta.url));
mkdirSync(out, { recursive: true });

const files = [
  [join(root("tesseract.js"), "dist", "worker.min.js"), "worker.min.js"],
  [join(root("tesseract.js-core"), "tesseract-core-simd-lstm.wasm.js"), "tesseract-core-simd-lstm.wasm.js"],
  [join(root("@tesseract.js-data/eng"), "4.0.0_best_int", "eng.traineddata.gz"), "eng.traineddata.gz"],
];
for (const [from, name] of files) copyFileSync(from, join(out, name));
console.log(`OCR files copied to public/ocr (${files.length}).`);

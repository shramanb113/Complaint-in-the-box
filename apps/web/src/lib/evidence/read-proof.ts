/**
 * Reads the text out of a screenshot or photo, on the person's own device. The engine and its English
 * data are served from this site (public/ocr), so loading it contacts no one else, and the file itself
 * is never uploaded. Loaded only when a file is picked, so the rest of the site stays light.
 */
export async function readProofText(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) return "";
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr/tesseract-core-simd-lstm.wasm.js",
    langPath: "/ocr",
    gzip: true,
    workerBlobURL: false,
  });
  try {
    const { data } = await worker.recognize(file);
    return data.text;
  } finally {
    await worker.terminate();
  }
}

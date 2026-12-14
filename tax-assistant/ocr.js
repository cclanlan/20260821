// Read words from a photo in this browser. The image is not uploaded.

let workerPromise = null;

function vendorUrl(name) {
  return new URL(`./vendor/tesseract/${name}`, import.meta.url).href;
}

async function scaleImage(file) {
  try {
    const bitmap = await createImageBitmap(file);
    const maxEdge = 2000;
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    return canvas;
  } catch {
    return file;
  }
}

async function getWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const mod = await import("./vendor/tesseract/tesseract.esm.min.js");
      const createWorker = mod.default.createWorker;
      return createWorker("eng", 1, {
        workerPath: vendorUrl("worker.min.js"),
        corePath: vendorUrl(""),
        langPath: vendorUrl("lang"),
        workerBlobURL: true,
      });
    })().catch((error) => {
      workerPromise = null;
      throw error;
    });
  }
  return workerPromise;
}

export async function recognizeImage(file) {
  const worker = await getWorker();
  const image = await scaleImage(file);
  const result = await worker.recognize(image);
  return String(result?.data?.text || "").trim();
}

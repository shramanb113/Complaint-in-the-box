import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";

export interface PackItem {
  /** e.g. "A-1" */
  label: string;
  /** English, because the PDF's built-in font cannot draw Devanagari. */
  title: string;
  file: File;
}

const A4: [number, number] = [595, 842];
const MAX_SIDE = 1800;

function stamp(page: PDFPage, font: PDFFont, text: string) {
  const { height } = page.getSize();
  page.drawRectangle({ x: 20, y: height - 36, width: 300, height: 22, color: rgb(1, 0.84, 0.2) });
  page.drawText(text, { x: 26, y: height - 30, size: 12, font, color: rgb(0, 0, 0) });
}

/** Draws any image the browser can open onto a canvas and returns PNG bytes, shrunk so the pack stays small. */
async function imageToPng(file: File): Promise<Uint8Array> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("could not read image");
  return new Uint8Array(await blob.arrayBuffer());
}

/**
 * One PDF holding every file the person has, behind an index page, each stamped with its annexure label.
 * Built entirely in the browser.
 */
export async function buildEvidencePack(items: PackItem[], heading: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.HelveticaBold);
  const body = await pdf.embedFont(StandardFonts.Helvetica);

  const index = pdf.addPage(A4);
  index.drawText(heading, { x: 50, y: 780, size: 20, font });
  items.forEach((item, i) => {
    index.drawText(`${item.label}   ${item.title}`, { x: 50, y: 740 - i * 26, size: 13, font: body });
  });

  for (const item of items) {
    const label = `${item.label}  ${item.title}`;
    if (item.file.type === "application/pdf") {
      const source = await PDFDocument.load(await item.file.arrayBuffer(), { ignoreEncryption: true });
      const pages = await pdf.copyPages(source, source.getPageIndices());
      pages.forEach((page, n) => {
        pdf.addPage(page);
        if (n === 0) stamp(page, font, label);
      });
      continue;
    }
    const png = await pdf.embedPng(await imageToPng(item.file));
    const page = pdf.addPage(A4);
    const fit = Math.min((A4[0] - 60) / png.width, (A4[1] - 100) / png.height, 1);
    const w = png.width * fit;
    const h = png.height * fit;
    page.drawImage(png, { x: (A4[0] - w) / 2, y: A4[1] - 60 - h, width: w, height: h });
    stamp(page, font, label);
  }
  return pdf.save();
}

import { PDFDocument, degrees, type PDFImage } from "pdf-lib";
import type { PDFDocumentProxy } from "pdfjs-dist";
export type Asset = {
  png: string;
  ratio: number;
  date?: boolean;
  text?: string;
};
export type Stamp = Asset & {
  page: number;
  id: number;
  x: number;
  y: number;
  w: number;
  h: number;
};
export type DocumentFile = {
  name: string;
  data: ArrayBuffer;
  pdf: PDFDocumentProxy;
};
export async function download(file: DocumentFile, stamps: Stamp[]) {
  const doc = await PDFDocument.load(file.data);
  const images = new Map<string, PDFImage>();
  for (const s of stamps) {
    const page = doc.getPage(s.page - 1);
    const view = (await file.pdf.getPage(s.page)).getViewport({ scale: 1 });
    // Transform the displayed lower-left corner back to PDF user space, including crop and rotation.
    const [x, y] = view.convertToPdfPoint(
      s.x * view.width,
      (s.y + s.h) * view.height,
    );
    const image = images.get(s.png) ?? (await doc.embedPng(s.png));
    images.set(s.png, image);
    const [left, bottom, right, top] = view.viewBox;
    const sideways = view.rotation % 180 !== 0;
    page.drawImage(image, {
      x,
      y,
      width: s.w * (sideways ? top - bottom : right - left),
      height: s.h * (sideways ? right - left : top - bottom),
      rotate: degrees(view.rotation),
    });
  }
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([new Uint8Array(await doc.save())], { type: "application/pdf" }),
  );
  link.download = "signed-" + file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
export async function sample() {
  const doc = await PDFDocument.create();
  for (const heading of ["Service Agreement", "Confirmation"]) {
    const page = doc.addPage([612, 792]);
    page.drawText(heading, { x: 60, y: 690, size: 28 });
    page.drawText(
      "This sample document is provided for practicing PDF signing.\nPlace your signature and today’s date on the lines below.",
      { x: 60, y: 630, size: 14, lineHeight: 24 },
    );
    for (const [i, label] of ["Signature", "Date"].entries()) {
      const x = 60 + i * 310;
      page.drawLine({
        start: { x, y: 400 },
        end: { x: x + (i ? 160 : 250), y: 400 },
      });
      page.drawText(label, { x, y: 378, size: 12 });
    }
  }
  return new File([new Uint8Array(await doc.save())], "sample.pdf", {
    type: "application/pdf",
  });
}

import { useRef, useEffect } from "react";
import type { PDFPageProxy } from "pdfjs-dist";
import DraggableOverlay from "./DraggableOverlay";
import type { Stamp } from "@/lib/pdfExport";
type Props = {
  page: PDFPageProxy;
  width: number;
  stamps: Stamp[];
  selected?: number;
  select: (id?: number) => void;
  update: (stamp: Stamp) => void;
  edit: (stamp: Stamp) => void;
  remove: (id: number) => void;
  drop: (e: React.DragEvent) => void;
  fail: () => void;
};
export default function PdfViewer({
  page,
  width,
  stamps,
  selected,
  select,
  update,
  edit,
  remove,
  drop,
  fail,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const view = page.getViewport({ scale: 1 });
  const height = (width * view.height) / view.width;
  useEffect(() => {
    const canvas = ref.current!;
    const scale = Math.min(
      Math.max(devicePixelRatio, 2),
      Math.sqrt(16000000 / (width * height)),
    );
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const task = page.render({
      canvas,
      viewport: page.getViewport({ scale: canvas.width / view.width }),
    });
    task.promise.catch((e) => {
      if (e.name !== "RenderingCancelledException") fail();
    });
    return () => task.cancel();
  }, [page, width, height, fail, view.width]);
  return (
    <div
      className="relative mx-auto bg-white shadow-md"
      style={{ width, height }}
      onPointerDown={() => select()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={drop}
    >
      <canvas ref={ref} className="size-full" />
      {stamps
        .filter((s) => s.page === page.pageNumber)
        .map((s) => (
          <DraggableOverlay
            key={s.id}
            edit={() => edit(s)}
            stamp={s}
            selected={selected === s.id}
            select={() => select(s.id)}
            update={update}
            remove={() => remove(s.id)}
          />
        ))}
    </div>
  );
}

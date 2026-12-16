import { X, Pencil } from "lucide-react";
import type { Stamp } from "@/lib/pdfExport";
export const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));
export default function DraggableOverlay({
  stamp: s,
  selected,
  select,
  update,
  edit,
  remove,
}: {
  stamp: Stamp;
  selected: boolean;
  select: () => void;
  update: (s: Stamp) => void;
  edit: () => void;
  remove: () => void;
}) {
  function start(e: React.PointerEvent<HTMLDivElement>) {
    e.stopPropagation();
    select();
    const node = e.currentTarget;
    const box = node.parentElement!.getBoundingClientRect();
    const resize = e.target !== node;
    node.setPointerCapture(e.pointerId);
    node.onpointermove = (p) => {
      const dx = (p.clientX - e.clientX) / box.width,
        dy = (p.clientY - e.clientY) / box.height;
      if (resize) {
        const a = s.w * box.width,
          b = s.h * box.height;
        const k = Math.min(
          (1 - s.x) / s.w,
          (1 - s.y) / s.h,
          Math.max(
            20 / Math.max(a, b),
            1 + (dx * box.width * a + dy * box.height * b) / (a * a + b * b),
          ),
        );
        update({ ...s, w: s.w * k, h: s.h * k });
      } else
        update({
          ...s,
          x: clamp(s.x + dx, 1 - s.w),
          y: clamp(s.y + dy, 1 - s.h),
        });
    };
    node.onlostpointercapture = () => (node.onpointermove = null);
  }
  return (
    <div
      data-stamp
      aria-label={s.text}
      onDoubleClick={s.text ? edit : undefined}
      className={
        "absolute touch-none cursor-move bg-contain bg-center bg-no-repeat " +
        (selected ? "z-10 outline-2 outline-violet-500" : "")
      }
      style={{
        left: s.x * 100 + "%",
        top: s.y * 100 + "%",
        width: s.w * 100 + "%",
        height: s.h * 100 + "%",
        backgroundImage: "url(" + s.png + ")",
      }}
      onPointerDown={start}
    >
      {selected && (
        <>
          {s.text && (
            <button
              title="Edit text"
              className="absolute -left-3 -top-3 rounded-full bg-violet-600 p-1 text-white"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={edit}
            >
              <Pencil size={14} />
            </button>
          )}
          <button
            title="Delete stamp"
            className="absolute -right-3 -top-3 rounded-full bg-violet-600 p-1 text-white"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={remove}
          >
            <X size={14} />
          </button>
          <span
            title="Resize"
            className="absolute -bottom-2 -right-2 size-4 rounded-full border-2 border-white bg-violet-600 cursor-nwse-resize"
          />
        </>
      )}
    </div>
  );
}

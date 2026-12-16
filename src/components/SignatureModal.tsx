import { useState, useRef, useEffect } from "react";
import { X, Upload, PenLine, Type } from "lucide-react";
import { capture, lettering } from "@/lib/assets";
import type { Asset } from "@/lib/pdfExport";
const fonts = ["Great Vibes", "Dancing Script", "Pacifico", "Caveat"];
const inks = {
  Black: "#151821",
  "Navy Blue": "#143886",
  "Crimson Red": "#bc1637",
};
export default function SignatureModal({
  close,
  save,
}: {
  close: () => void;
  save: (asset: Asset) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    pad = useRef<HTMLCanvasElement>(null);
  const [tab, setTab] = useState(0),
    [color, setColor] = useState(inks.Black),
    [size, setSize] = useState(3),
    [name, setName] = useState(""),
    [font, setFont] = useState(fonts[0]),
    [image, setImage] = useState<Asset>(),
    [error, setError] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  function draw(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!e.isPrimary) return;
    const c = e.currentTarget,
      ctx = c.getContext("2d")!,
      rect = c.getBoundingClientRect();
    c.setPointerCapture(e.pointerId);
    const point = (p: PointerEvent) => ({
      x: ((p.clientX - rect.left) * c.width) / rect.width,
      y: ((p.clientY - rect.top) * c.height) / rect.height,
    });
    let last = point(e.nativeEvent);
    ctx.lineWidth = (size * c.width) / rect.width;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
    c.onpointermove = (p) => {
      if (p.pointerId !== e.pointerId) return;
      const next = point(p);
      ctx.quadraticCurveTo(
        last.x,
        last.y,
        (last.x + next.x) / 2,
        (last.y + next.y) / 2,
      );
      ctx.stroke();
      last = next;
    };
    c.onlostpointercapture = () => {
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
      c.onpointermove = null;
    };
  }
  async function upload(file: File) {
    setImage(undefined);
    setError("");
    try {
      if (!["image/png", "image/jpeg"].includes(file.type)) throw Error();
      const bitmap = await createImageBitmap(file);
      const c = document.createElement("canvas"),
        scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
      c.width = bitmap.width * scale;
      c.height = bitmap.height * scale;
      c.getContext("2d")!.drawImage(bitmap, 0, 0, c.width, c.height);
      bitmap.close();
      setImage(capture(c));
    } catch {
      setError("Choose a valid PNG or JPEG signature.");
    }
  }
  async function submit() {
    try {
      if (tab === 0) save(capture(pad.current!));
      if (tab === 1) {
        await document.fonts.load('160px "' + font + '"');
        save(lettering(name.trim(), font, color));
      }
      if (tab === 2 && image) save(image);
    } catch {
      setError("Please add a visible signature.");
    }
  }
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      className="m-auto w-[550px] rounded-2xl p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/35"
    >
      <div className="flex justify-between">
        <h2 className="text-xl font-semibold">Create signature</h2>
        <button title="Close" onClick={close}>
          <X />
        </button>
      </div>
      <div className="my-5 flex rounded-lg bg-slate-100 p-1">
        {["Draw", "Type", "Upload"].map((label, i) => {
          const Icon = [PenLine, Type, Upload][i];
          return (
            <button
              key={label}
              className={
                "btn flex-1 px-1 " +
                (tab === i ? "bg-white text-violet-700 shadow-sm" : "")
              }
              onClick={() => {
                setTab(i);
                setError("");
              }}
            >
              <Icon size={16} />
              {label}
            </button>
          );
        })}
      </div>
      <div hidden={tab !== 0}>
        <canvas
          ref={pad}
          width={1500}
          height={600}
          onPointerDown={draw}
          className="w-full cursor-crosshair touch-none rounded-xl border border-slate-200 bg-[linear-gradient(transparent_74%,#e2e8f0_74%,transparent_75%)]"
        />
        <div className="my-4 flex items-center gap-3">
          <label htmlFor="size">Thickness</label>
          <input
            id="size"
            type="range"
            min="1"
            max="9"
            value={size}
            onChange={(e) => setSize(+e.target.value)}
            className="w-1/3 accent-violet-600"
          />
          <button
            className="ml-auto text-violet-700"
            onClick={() =>
              pad.current!.getContext("2d")!.clearRect(0, 0, 1500, 600)
            }
          >
            Clear
          </button>
        </div>
      </div>
      {tab === 1 && (
        <>
          <input
            placeholder="Your name"
            maxLength={60}
            className="w-full rounded-lg border border-slate-300 p-3"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="my-4 grid grid-cols-2 gap-2">
            {fonts.map((f) => (
              <button
                key={f}
                title={f}
                style={{ fontFamily: f, color }}
                className={
                  "truncate rounded-lg border py-5 px-2 text-3xl " +
                  (font === f
                    ? "border-violet-600 bg-violet-50"
                    : "border-slate-200")
                }
                onClick={() => setFont(f)}
              >
                {name || f}
              </button>
            ))}
          </div>
        </>
      )}
      {tab === 2 ? (
        <label className="flex cursor-pointer flex-col items-center gap-4 rounded-xl border border-dashed border-violet-300 p-8">
          {image ? (
            <span
              className="h-32 w-full bg-contain bg-center bg-no-repeat"
              style={{ backgroundImage: "url(" + image.png + ")" }}
            />
          ) : (
            <Upload />
          )}
          Choose PNG or JPEG
          <input
            className="sr-only"
            type="file"
            accept=".png,.jpg,.jpeg"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f);
            }}
          />
        </label>
      ) : (
        <div className="flex items-center gap-3">
          Ink color
          {Object.entries(inks).map(([label, c]) => (
            <button
              key={c}
              title={label}
              style={{ background: c }}
              className={
                "size-6 rounded-full " +
                (color === c ? "ring-2 ring-violet-400 ring-offset-2" : "")
              }
              onClick={() => setColor(c)}
            />
          ))}
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-red-700">
          {error}
        </p>
      )}
      <div className="mt-7 flex justify-end gap-3">
        <button className="btn px-3" onClick={close}>
          Cancel
        </button>
        <button
          className="btn primary px-5"
          disabled={(tab === 1 && !name.trim()) || (tab === 2 && !image)}
          onClick={submit}
        >
          Save signature
        </button>
      </div>
    </dialog>
  );
}

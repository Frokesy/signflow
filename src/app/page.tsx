"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  Signature,
  CalendarDays,
  Type,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
  Download,
  Upload,
  ShieldCheck,
  FileText,
  X,
  PenLine,
  Menu,
  MoveHorizontal,
  Trash2,
} from "lucide-react";
import type { PDFPageProxy } from "pdfjs-dist";
import SignatureModal from "@/components/SignatureModal";
import PdfViewer from "@/components/PdfViewer";
import { clamp } from "@/components/DraggableOverlay";
import {
  download,
  sample,
  type DocumentFile,
  type Asset,
  type Stamp,
} from "@/lib/pdfExport";
import TextModal from "@/components/TextModal";
import { lettering, plainText } from "@/lib/assets";
export default function Home() {
  const [editor, setEditor] = useState<Stamp | "new">();
  const [file, setFile] = useState<DocumentFile>(),
    [page, setPage] = useState<PDFPageProxy>(),
    [zoom, setZoom] = useState<number | null>(1),
    [available, setAvailable] = useState(800);
  const [saved, setSaved] = useState<Asset[]>([]),
    [stamps, setStamps] = useState<Stamp[]>([]),
    [selected, select] = useState<number>();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [modal, setModal] = useState(false),
    [over, setOver] = useState(false),
    [menu, setMenu] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    area = useRef<HTMLElement>(null),
    counter = useRef(0);
  const number = page?.pageNumber ?? 0,
    total = file?.pdf.numPages ?? 0;
  const view = page?.getViewport({ scale: 1 });
  const base = ((view?.width ?? 600) * 4) / 3;
  const factor = zoom ?? available / base,
    width = base * factor;
  const fail = useCallback(
    () => setError("Could not render this PDF page."),
    [],
  );
  useEffect(() => {
    const node = area.current!;
    const observer = new ResizeObserver(() =>
      setAvailable(node.clientWidth - 48),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  async function open(f: File) {
    if (busy) return;
    setError("");
    if (!/\.pdf$/i.test(f.name)) return setError("Choose a PDF file.");
    if (
      stamps.length &&
      !confirm("Replace this PDF and discard its placed stamps?")
    )
      return;
    setBusy(true);
    try {
      const lib = await import("pdfjs-dist");
      lib.GlobalWorkerOptions.workerSrc = "/pdfjs/build/pdf.worker.min.mjs";
      const data = await f.arrayBuffer();
      const pdf = await lib.getDocument({
        data: data.slice(0),
        cMapUrl: "/pdfjs/cmaps/",
        cMapPacked: true,
        standardFontDataUrl: "/pdfjs/standard_fonts/",
        wasmUrl: "/pdfjs/wasm/",
        iccUrl: "/pdfjs/iccs/",
        useWorkerFetch: true,
      }).promise;
      const first = await pdf.getPage(1);
      void file?.pdf.loadingTask.destroy();
      setFile({ name: f.name, data, pdf });
      setPage(first);
      setZoom(null);
      setStamps([]);
      select(undefined);
      setMenu(false);
      area.current?.scrollTo(0, 0);
    } catch {
      setError("Unable to open this file. Choose a valid, unprotected PDF.");
    } finally {
      setBusy(false);
    }
  }
  async function navigate(n: number) {
    if (!file) return;
    setBusy(true);
    try {
      setPage(await file.pdf.getPage(n));
      select(undefined);
      area.current?.scrollTo(0, 0);
    } catch {
      fail();
    } finally {
      setBusy(false);
    }
  }
  async function exportFile() {
    if (!file) return;
    setBusy(true);
    try {
      await download(file, stamps);
    } catch {
      setError(
        "Could not save this PDF. Check that the document is unprotected.",
      );
    } finally {
      setBusy(false);
    }
  }
  function place(asset: Asset, e?: React.DragEvent) {
    if (!view || !area.current) return;
    const box = area.current.querySelector("canvas")!.getBoundingClientRect(),
      bounds = area.current.getBoundingClientRect();
    const x =
        ((e?.clientX ?? (bounds.left + bounds.right) / 2) - box.left) /
        box.width,
      y =
        ((e?.clientY ?? (bounds.top + bounds.bottom) / 2) - box.top) /
        box.height;
    const ratio = (asset.ratio * view.height) / view.width;
    const w = asset.text
        ? Math.min(0.9, ratio * 0.9, (asset.ratio * 18) / view.width)
        : Math.min(asset.date ? 0.19 : 0.25, ratio * 0.25),
      h = w / ratio,
      id = ++counter.current;
    setStamps((list) => [
      ...list,
      {
        ...asset,
        page: number,
        id,
        w,
        h,
        x: clamp(x - w / 2, 1 - w),
        y: clamp(y - h / 2, 1 - h),
      },
    ]);
    select(id);
    setMenu(false);
  }
  const controls = (
    <div className="flex items-center justify-center gap-1 text-slate-600">
      <button
        title="Previous page"
        className="icon"
        disabled={busy || number <= 1}
        onClick={() => navigate(number - 1)}
      >
        <ChevronLeft size={18} />
      </button>
      <span className="rounded-md border border-slate-200 px-3 py-1">
        {number}
      </span>
      <span className="mx-1 text-slate-500">/ &nbsp;{total}</span>
      <button
        title="Next page"
        className="icon"
        disabled={busy || number >= total}
        onClick={() => navigate(number + 1)}
      >
        <ChevronRight size={18} />
      </button>
      <span className="mx-2 h-5 border-l border-slate-200" />
      <button
        title="Zoom out"
        className="icon"
        disabled={!page || factor <= 0.1}
        onClick={() => setZoom(Math.max(0.1, factor - 0.15))}
      >
        <Minus size={18} />
      </button>
      <span className="w-12 text-center font-medium">
        {Math.round(factor * 100)}%
      </span>
      <button
        title="Zoom in"
        className="icon"
        disabled={!page || factor >= 4}
        onClick={() => setZoom(Math.min(4, factor + 0.15))}
      >
        <Plus size={18} />
      </button>
      <span className="mx-2 h-5 border-l border-slate-200" />
      <button
        title="Fit to width"
        className="icon"
        disabled={!page}
        onClick={() => setZoom(null)}
      >
        <MoveHorizontal size={20} />
      </button>
    </div>
  );
  return (
    <div className="flex h-dvh flex-col">
      <header className="z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:h-[72px] sm:px-6">
        <div className="flex items-center gap-2.5 lg:w-56">
          <button
            className="md:hidden"
            title="Signing tools"
            onClick={() => setMenu(!menu)}
          >
            <Menu size={21} />
          </button>
          <span className="grid size-9 place-items-center rounded-[11px] bg-[#7046ee] text-white">
            <Signature size={26} />
          </span>
          <strong className="text-[21px] tracking-[-.8px]">SignFlow</strong>
        </div>
        <div className="hidden lg:block">{controls}</div>
        <button
          className="btn primary h-10! px-4"
          disabled={!file || busy || !stamps.length}
          onClick={exportFile}
        >
          <Download size={17} />{" "}
          <span className="hidden sm:inline">Download Signed PDF</span>
          <span className="sm:hidden">Download</span>
        </button>
      </header>
      {file && (
        <div className="border-b border-slate-200 py-1 lg:hidden">
          {controls}
        </div>
      )}
      <div className="relative flex min-h-0 flex-1">
        {menu && (
          <button
            aria-label="Dismiss sidebar"
            className="absolute inset-0 z-10 bg-black/25 md:hidden"
            onClick={() => setMenu(false)}
          />
        )}
        <aside
          className={`absolute inset-y-0 z-10 w-[276px] shrink-0 flex-col overflow-auto border-r border-slate-200 bg-white md:static md:flex ${menu ? "flex" : "hidden"}`}
        >
          <div className="p-5 pt-7">
            {file && (
              <button
                className="btn secondary mb-6 w-full px-3"
                title="Replace PDF"
                onClick={() => input.current?.click()}
              >
                <FileText size={17} />
                <span className="flex-1 truncate text-left">{file.name}</span>
                <Upload size={16} />
              </button>
            )}
            <h2 className="mb-4 text-base font-semibold tracking-tight">
              Signing tools
            </h2>
            <button
              className="btn primary w-full"
              onClick={() => setModal(true)}
            >
              <PenLine size={18} />
              Create Signature
            </button>
            <button
              className="btn secondary mt-3 w-full"
              disabled={!file || busy}
              onClick={() => setEditor("new")}
            >
              <Type size={18} />
              Add Text
            </button>
            <button
              className="btn secondary mt-3 w-full"
              disabled={!file}
              onClick={() =>
                place(
                  lettering(
                    new Date().toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }),
                    "Inter",
                    "#151821",
                    true,
                  ),
                )
              }
            >
              <CalendarDays size={18} />
              Insert Today’s Date
            </button>
            <div className="my-6 border-t border-slate-200" />
            <h2 className="mb-4 flex items-center justify-between font-semibold">
              Saved Signatures
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                {saved.length}
              </span>
            </h2>
            {!saved.length && (
              <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-slate-50/60 py-6 text-center">
                <Signature
                  size={36}
                  className="mb-2 text-slate-400"
                  strokeWidth={1.5}
                />
                <p className="text-[13px] font-medium text-slate-600">
                  No saved signatures
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Create one to get started.
                </p>
              </div>
            )}
            {saved.map((a, i) => (
              <div
                key={i}
                className="mb-3 flex items-center rounded-lg border border-slate-200 p-2"
              >
                <button
                  title={file ? "Place signature" : "Open a PDF to place"}
                  className="h-16 flex-1 bg-contain bg-center bg-no-repeat"
                  style={{ backgroundImage: "url(" + a.png + ")" }}
                  draggable={!!file}
                  onDragStart={(e) =>
                    e.dataTransfer.setData("signature", String(i))
                  }
                  onClick={() => place(a)}
                />
                <button
                  className="icon"
                  title="Remove saved signature"
                  onClick={() => setSaved(saved.filter((_, j) => j !== i))}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          <div className="mt-auto flex gap-3 border-t border-slate-200 p-5">
            <ShieldCheck className="shrink-0 text-emerald-600" size={20} />
            <div>
              <b className="text-[13px] font-semibold">Private by design</b>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Your files stay on your device.
                <br />
                Nothing is uploaded.
              </p>
            </div>
          </div>
        </aside>
        <input
          hidden
          ref={input}
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void open(f);
            e.target.value = "";
          }}
        />
        <main
          ref={area}
          className="workspace min-w-0 flex-1 overflow-auto bg-slate-100 p-6"
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node))
              setOver(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            const f = e.dataTransfer.files[0];
            if (f) void open(f);
          }}
        >
          {page ? (
            <PdfViewer
              page={page}
              width={width}
              stamps={stamps}
              selected={selected}
              select={select}
              edit={setEditor}
              fail={fail}
              update={(s) =>
                setStamps((list) => list.map((v) => (v.id === s.id ? s : v)))
              }
              remove={(id) =>
                setStamps((list) => list.filter((v) => v.id !== id))
              }
              drop={(e) => {
                const i = e.dataTransfer.getData("signature");
                if (i && saved[+i]) place(saved[+i], e);
              }}
            />
          ) : (
            <div className="flex min-h-full flex-col items-center justify-center pb-[3vh] text-center">
              <div className={"upload " + (over ? "over" : "")}>
                <div className="mb-5 h-[clamp(110px,18vh,166px)] w-full bg-[url(/document.svg)] bg-contain bg-center bg-no-repeat" />
                <h1 className="text-[clamp(23px,3vw,29px)] font-bold tracking-[-1px]">
                  Upload a PDF to sign
                </h1>
                <p className="mt-2 text-[15px] text-slate-500">
                  Drag and drop your PDF here or choose a file
                </p>
                <button
                  className="btn primary mt-7 px-7"
                  disabled={busy}
                  onClick={() => input.current?.click()}
                >
                  <Upload size={18} />
                  {busy ? "Opening…" : "Choose PDF"}
                </button>
              </div>
              <button
                className="mt-6 flex items-center gap-2 font-medium text-[#6840dc] hover:underline"
                disabled={busy}
                onClick={async () => open(await sample())}
              >
                <FileText size={17} />
                Try a sample PDF
              </button>
            </div>
          )}
        </main>
      </div>
      {error && (
        <div
          role="alert"
          className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 gap-4 rounded-lg bg-slate-900 p-4 text-white"
        >
          {error}
          <button onClick={() => setError("")}>
            <X size={18} />
          </button>
        </div>
      )}
      {editor && (
        <TextModal
          initial={editor === "new" ? undefined : editor.text}
          close={() => setEditor(undefined)}
          save={(value) => {
            if (!view) return;
            const asset = plainText(value);
            if (editor === "new") place(asset);
            else {
              const ratio = (asset.ratio * view.height) / view.width;
              const w = Math.min(1, editor.h * ratio);
              setStamps((list) =>
                list.map((s) =>
                  s.id === editor.id
                    ? { ...s, ...asset, w, h: w / ratio, x: clamp(s.x, 1 - w) }
                    : s,
                ),
              );
            }
            setEditor(undefined);
          }}
        />
      )}
      {modal && (
        <SignatureModal
          close={() => setModal(false)}
          save={(a) => {
            setSaved([...saved, a]);
            setModal(false);
          }}
        />
      )}
    </div>
  );
}

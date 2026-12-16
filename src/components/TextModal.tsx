import { useEffect, useRef, useState } from "react";

export default function TextModal({
  initial,
  close,
  save,
}: {
  initial?: string;
  close: () => void;
  save: (value: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [value, setValue] = useState(initial ?? "");
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      aria-labelledby="text-heading"
      ref={ref}
      onCancel={close}
      className="m-auto w-[440px] rounded-2xl p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/35"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) save(value.trim());
        }}
      >
        <h2 id="text-heading" className="mb-5 text-xl font-semibold">
          {initial ? "Edit Text" : "Add Text"}
        </h2>
        <label className="font-medium">
          Text to place on the PDF
          <input
            autoFocus
            maxLength={120}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Full name, job title, or other details"
            className="mt-2 w-full rounded-lg border border-slate-300 p-3 font-normal outline-violet-500"
          />
        </label>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn px-3" onClick={close}>
            Cancel
          </button>
          <button className="btn primary px-5" disabled={!value.trim()}>
            {initial ? "Save Changes" : "Place Text"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

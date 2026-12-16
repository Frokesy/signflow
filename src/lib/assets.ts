export function capture(canvas: HTMLCanvasElement, date = false) {
  const { width, height } = canvas;
  const data = canvas.getContext("2d")!.getImageData(0, 0, width, height).data;
  let l = width,
    r = -1,
    t = height,
    b = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (data[(y * width + x) * 4 + 3]) {
        l = Math.min(x, l);
        r = Math.max(x, r);
        t = Math.min(y, t);
        b = Math.max(y, b);
      }
  if (r < 0) throw Error("Please add a visible signature.");
  const out = document.createElement("canvas");
  out.width = r - l + 9;
  out.height = b - t + 9;
  out.getContext("2d")!.drawImage(canvas, 4 - l, 4 - t);
  return { png: out.toDataURL(), ratio: out.width / out.height, date };
}
export function lettering(
  value: string,
  font: string,
  color: string,
  date = false,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 3200;
  canvas.height = 600;
  const ctx = canvas.getContext("2d")!;
  ctx.font = '160px "' + font + '"';
  ctx.fillStyle = color;
  ctx.fillText(value, 180, 350, 2800);
  return capture(canvas, date);
}

// Keep the same baseline and font size when a name is edited.
export function plainText(text: string) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const font = "72px Inter, sans-serif";
  ctx.font = font;
  canvas.width = Math.ceil(ctx.measureText(text).width) + 20;
  canvas.height = 108;
  ctx.font = font;
  ctx.fillStyle = "#151821";
  ctx.fillText(text, 10, 80);
  return { text, png: canvas.toDataURL(), ratio: canvas.width / canvas.height };
}

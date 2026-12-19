import type { Map as MlMap } from "maplibre-gl";

const YELLOW = "#FEC50C";
const NAVY = "#0B1F33";

/** Draws a teardrop pin on a canvas and registers it as a map image. */
function drawPin(size: number, opts: { fill: string; play?: boolean; check?: boolean }): ImageData {
  const ratio = 2;
  const w = size * ratio;
  const h = Math.round(size * 1.3) * ratio;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const r = w * 0.4;
  const cx = w / 2;
  const cy = r + ratio * 2;
  ctx.lineWidth = ratio * 2;
  ctx.strokeStyle = NAVY;
  ctx.fillStyle = opts.fill;
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI * 0.85, Math.PI * 0.15);
  ctx.lineTo(cx, h - ratio * 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = opts.fill === NAVY ? YELLOW : NAVY;
  if (opts.play) {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.3, cy - r * 0.4);
    ctx.lineTo(cx + r * 0.45, cy);
    ctx.lineTo(cx - r * 0.3, cy + r * 0.4);
    ctx.closePath();
    ctx.fill();
  } else if (opts.check) {
    ctx.strokeStyle = YELLOW;
    ctx.lineWidth = ratio * 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.4, cy);
    ctx.lineTo(cx - r * 0.1, cy + r * 0.3);
    ctx.lineTo(cx + r * 0.45, cy - r * 0.35);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
  }
  return ctx.getImageData(0, 0, w, h);
}

export function addPinImages(map: MlMap) {
  const add = (id: string, img: ImageData) => {
    if (!map.hasImage(id)) map.addImage(id, img, { pixelRatio: 2 });
  };
  add("pin", drawPin(22, { fill: YELLOW }));
  add("pin-video", drawPin(24, { fill: YELLOW, play: true }));
  add("pin-paid", drawPin(32, { fill: NAVY, check: true }));
  add("pin-paid-video", drawPin(32, { fill: NAVY, play: true }));
}

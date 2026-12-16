import type { SiteLang } from "@/lib/i18n-helpers";

export type ShareFrameStyle = "unframed" | "black" | "oak";
export type ShareResultStatus = "shared" | "downloaded" | "cancelled";

export interface ShareArtworkInput {
  image: string;
  width: number;
  height: number;
}

export interface ShareSetWallInput {
  title: string;
  roomLabel: string;
  roomImage: string;
  artworkBottomPct: number;
  isDarkWall?: boolean;
  artworks: ShareArtworkInput[];
  frameStyle?: ShareFrameStyle;
  filename: string;
  lang: SiteLang;
}

export interface ShareSingleWallInput {
  title: string;
  dimensionsLabel: string;
  roomLabel: string;
  roomImage: string;
  artworkBottomPct: number;
  isDarkWall?: boolean;
  artwork: ShareArtworkInput;
  printWidthPct: number;
  marginCm: number;
  frameStyle: ShareFrameStyle;
  customPlacement?: { xPct: number; yPct: number; widthPct: number };
  filename: string;
  lang: SiteLang;
}

const CANVAS_W = 1200;
const CANVAS_H = 800;

function loadCanvasImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
    img.src = src;
  });
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const srcRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const dstRatio = w / Math.max(1, h);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (srcRatio > dstRatio) {
    sw = img.naturalHeight * dstRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / dstRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawFramedPrint(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  matPx: number,
  frameStyle: ShareFrameStyle
) {
  const borderPx = frameStyle === "unframed" ? 0 : Math.max(4, Math.round(w * 0.025));

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.44)";
  ctx.shadowBlur = 26;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 12;

  if (frameStyle === "oak") {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, "#CFA97A");
    grad.addColorStop(0.55, "#B48C5B");
    grad.addColorStop(1, "#946E42");
    ctx.fillStyle = grad;
  } else if (frameStyle === "black") {
    ctx.fillStyle = "#191A1D";
  } else {
    ctx.fillStyle = "#F6F3EC";
  }
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  // Archivo paspartú interior
  const mx = x + borderPx;
  const my = y + borderPx;
  const mw = w - borderPx * 2;
  const mh = h - borderPx * 2;
  ctx.fillStyle = "#F6F3EC";
  ctx.fillRect(mx, my, mw, mh);

  // Borde sutil interior
  ctx.strokeStyle = "rgba(0, 0, 0, 0.08)";
  ctx.lineWidth = 1;
  ctx.strokeRect(mx + 0.5, my + 0.5, mw - 1, mh - 1);

  const ix = mx + matPx;
  const iy = my + matPx;
  const iw = Math.max(10, mw - matPx * 2);
  const ih = Math.max(10, mh - matPx * 2);
  drawCover(ctx, img, ix, iy, iw, ih);

  ctx.strokeStyle = "rgba(0, 0, 0, 0.14)";
  ctx.strokeRect(ix + 0.5, iy + 0.5, iw - 1, ih - 1);
}

function drawCaptionPill(
  ctx: CanvasRenderingContext2D,
  caption: string
) {
  ctx.save();
  ctx.font = '500 14px ui-monospace, SFMono-Regular, Menlo, monospace';
  const textWidth = ctx.measureText(caption).width;
  const padX = 16;
  const boxW = Math.min(CANVAS_W - 40, textWidth + padX * 2);
  const boxH = 30;
  const bx = CANVAS_W - boxW - 20;
  const by = CANVAS_H - boxH - 18;

  ctx.fillStyle = "rgba(11, 12, 14, 0.78)";
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(bx, by, boxW, boxH, 6);
  } else {
    ctx.rect(bx, by, boxW, boxH);
  }
  ctx.fill();

  ctx.strokeStyle = "rgba(197, 168, 128, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = "#EBE7DF";
  ctx.textBaseline = "middle";
  ctx.fillText(caption, bx + padX, by + boxH / 2 + 0.5, boxW - padX * 2);
  ctx.restore();
}

async function deliverCanvas(
  canvas: HTMLCanvasElement,
  filename: string,
  shareTitle: string,
  shareText: string
): Promise<ShareResultStatus> {
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas toBlob failed"))),
      "image/jpeg",
      0.91
    );
  });

  const file = new File([blob], filename, { type: "image/jpeg" });

  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function" &&
    navigator.canShare({ files: [file] })
  ) {
    try {
      await navigator.share({
        files: [file],
        title: shareTitle,
        text: shareText,
      });
      return "shared";
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return "cancelled";
      }
    }
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return "downloaded";
}

export async function exportAndShareSetWall(
  input: ShareSetWallInput
): Promise<ShareResultStatus> {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D context unavailable");

  const [roomImg, ...artImgs] = await Promise.all([
    loadCanvasImage(input.roomImage),
    ...input.artworks.map((a) => loadCanvasImage(a.image)),
  ]);

  drawCover(ctx, roomImg, 0, 0, CANVAS_W, CANVAS_H);

  const count = input.artworks.length;
  const topPx = CANVAS_H * 0.07;
  const bottomPx = CANVAS_H * (1 - input.artworkBottomPct / 100);
  const availH = bottomPx - topPx;
  const totalWidth = CANVAS_W * (count === 2 ? 0.64 : 0.72);
  const gap = count === 2 ? 26 : 22;
  const itemW = (totalWidth - gap * (count - 1)) / count;

  // Escalamos si las piezas exceden la altura libre sobre el mueble
  const maxNaturalH = Math.max(
    ...input.artworks.map((a) => itemW * (a.height / Math.max(1, a.width)))
  );
  const scaleFactor = maxNaturalH > availH * 0.9 ? (availH * 0.9) / maxNaturalH : 1;
  const w = itemW * scaleFactor;
  const rowW = w * count + gap * (count - 1);
  const startX = (CANVAS_W - rowW) / 2;

  input.artworks.forEach((art, idx) => {
    const h = w * (art.height / Math.max(1, art.width));
    const x = startX + idx * (w + gap);
    const y = topPx + (availH - h) / 2;
    const matPx = Math.max(8, Math.round(w * 0.075));
    drawFramedPrint(
      ctx,
      artImgs[idx],
      x,
      y,
      w,
      h,
      matPx,
      input.frameStyle ?? "black"
    );
  });

  const caption =
    input.lang === "en"
      ? `JARAL · ${input.title} (${input.roomLabel})`
      : `JARAL · ${input.title} (${input.roomLabel})`;
  drawCaptionPill(ctx, caption);

  const shareText =
    input.lang === "en"
      ? `${input.title} — Fine Art Wall Preview (${input.roomLabel}) | jaraleditions.com`
      : `${input.title} — Vista en ${input.roomLabel} | jaraleditions.com`;

  return deliverCanvas(canvas, input.filename, input.title, shareText);
}

export async function exportAndShareSingleWall(
  input: ShareSingleWallInput
): Promise<ShareResultStatus> {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D context unavailable");

  const [roomImg, artImg] = await Promise.all([
    loadCanvasImage(input.roomImage),
    loadCanvasImage(input.artwork.image),
  ]);

  drawCover(ctx, roomImg, 0, 0, CANVAS_W, CANVAS_H);

  const ratio = input.artwork.height / Math.max(1, input.artwork.width);
  let w: number;
  let h: number;
  let x: number;
  let y: number;

  if (input.customPlacement) {
    w = (CANVAS_W * input.customPlacement.widthPct) / 100;
    h = w * ratio;
    x = (CANVAS_W * input.customPlacement.xPct) / 100 - w / 2;
    y = (CANVAS_H * input.customPlacement.yPct) / 100 - h / 2;
  } else {
    const topPx = CANVAS_H * 0.06;
    const bottomPx = CANVAS_H * (1 - input.artworkBottomPct / 100);
    const availH = bottomPx - topPx;
    w = (CANVAS_W * input.printWidthPct) / 100;
    h = w * ratio;
    if (h > availH * 0.92) {
      h = availH * 0.92;
      w = h / ratio;
    }
    x = (CANVAS_W - w) / 2;
    y = topPx + (availH - h) / 2;
  }

  const matPx = Math.max(8, Math.round(w * 0.08));
  drawFramedPrint(ctx, artImg, x, y, w, h, matPx, input.frameStyle);

  const caption = `JARAL · ${input.title} · ${input.dimensionsLabel}`;
  drawCaptionPill(ctx, caption);

  const shareText =
    input.lang === "en"
      ? `${input.title} (${input.dimensionsLabel}) in ${input.roomLabel} | jaraleditions.com`
      : `${input.title} (${input.dimensionsLabel}) en ${input.roomLabel} | jaraleditions.com`;

  return deliverCanvas(canvas, input.filename, input.title, shareText);
}

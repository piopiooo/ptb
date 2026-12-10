import { FILTERS, PHOTO_H, PHOTO_W, STRIP_FOOT, drawEmoji, drawRoundedRect } from '../data/themes';
import type {
  FilterParams,
  Language,
  LayoutConfig,
  PhotoboothTheme,
  ShotEntry,
  StickerLevel,
} from '../types/photobooth';

function createFilterNoiseRng() {
  let s = 7;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export function applyFilterToCanvas(
  src: HTMLCanvasElement,
  params: FilterParams,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = PHOTO_W;
  c.height = PHOTO_H;
  const g = c.getContext('2d');
  if (!g) return c;

  g.drawImage(src, 0, 0, PHOTO_W, PHOTO_H);
  const im = g.getImageData(0, 0, PHOTO_W, PHOTO_H);
  const d = im.data;
  const t = params.t ?? [0, 0, 0];
  const cx = PHOTO_W / 2;
  const cy = PHOTO_H / 2;
  const md = Math.sqrt(cx * cx + cy * cy);
  const lift = params.lift ?? 0;
  const r = createFilterNoiseRng();

  for (let i = 0, n = 0; i < d.length; i += 4, n++) {
    let R = d[i] + params.b;
    let G = d[i + 1] + params.b;
    let B = d[i + 2] + params.b;

    R = (R - 128) * params.c + 128;
    G = (G - 128) * params.c + 128;
    B = (B - 128) * params.c + 128;

    const L = 0.299 * R + 0.587 * G + 0.114 * B;
    R = L + (R - L) * params.s;
    G = L + (G - L) * params.s;
    B = L + (B - L) * params.s;

    if (params.split) {
      const k = Math.max(0, Math.min(1, L / 255));
      R += (1 - k) * -14 + k * 16;
      G += (1 - k) * 6 + k * 4;
      B += (1 - k) * 16 + k * -14;
    }

    R += t[0];
    G += t[1];
    B += t[2];

    if (lift) {
      const m = 1 - lift / 255;
      R = lift + R * m;
      G = lift + G * m;
      B = lift + B * m;
    }

    if (params.v) {
      const x = (n % PHOTO_W) - cx;
      const y = ((n / PHOTO_W) | 0) - cy;
      const f = 1 - params.v * Math.pow(Math.sqrt(x * x + y * y) / md, 2);
      R *= f;
      G *= f;
      B *= f;
    }

    if (params.g) {
      const ng = (r() - 0.5) * params.g;
      R += ng;
      G += ng;
      B += ng;
    }

    d[i] = Math.max(0, Math.min(255, R));
    d[i + 1] = Math.max(0, Math.min(255, G));
    d[i + 2] = Math.max(0, Math.min(255, B));
  }

  g.putImageData(im, 0, 0);
  return c;
}

export function getFilteredShot(shot: ShotEntry, filterIndex: number): HTMLCanvasElement {
  if (!shot.filteredCache[filterIndex]) {
    const preset = FILTERS[filterIndex] ?? FILTERS[0];
    shot.filteredCache[filterIndex] = applyFilterToCanvas(shot.raw, preset.params);
  }
  return shot.filteredCache[filterIndex];
}

export function grabFrameToCanvas(
  src: HTMLVideoElement | HTMLImageElement,
  srcWidth: number,
  srcHeight: number,
  mirror: boolean,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = PHOTO_W;
  c.height = PHOTO_H;
  const g = c.getContext('2d');
  if (!g) return c;

  const targetRatio = PHOTO_W / PHOTO_H;
  const sourceRatio = srcWidth / Math.max(1, srcHeight);
  let sx = 0;
  let sy = 0;
  let sw = srcWidth;
  let sh = srcHeight;

  if (sourceRatio > targetRatio) {
    sw = srcHeight * targetRatio;
    sx = (srcWidth - sw) / 2;
  } else {
    sh = srcWidth / targetRatio;
    sy = (srcHeight - sh) / 2;
  }

  if (mirror) {
    g.translate(PHOTO_W, 0);
    g.scale(-1, 1);
  }
  g.drawImage(src, sx, sy, sw, sh, 0, 0, PHOTO_W, PHOTO_H);
  return c;
}

export interface DrawStripOptions {
  canvas: HTMLCanvasElement;
  theme: PhotoboothTheme;
  layout: LayoutConfig;
  shots: (ShotEntry | null)[];
  filterIndex: number;
  caption: string;
  stickerLevel: StickerLevel;
  stickerSeed: number;
  showDate: boolean;
  artOn: boolean;
  lang: Language;
}

export function drawPhotoStrip({
  canvas,
  theme,
  layout,
  shots,
  filterIndex,
  caption,
  stickerLevel,
  stickerSeed,
  showDate,
  artOn,
  lang,
}: DrawStripOptions): void {
  const { width: W, height: H, slots } = layout;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.filter = 'none';
  ctx.globalAlpha = 1;

  const baseMetrics = { w: W, h: H, sw: PHOTO_W, sh: PHOTO_H };
  theme.drawBackground(ctx, baseMetrics);
  if (theme.drawArt && artOn) {
    theme.drawArt(ctx, baseMetrics);
  }

  for (let q = 0; q < slots.length; q++) {
    const slot = slots[q];
    const shot = shots[slot.shotIndex] ?? null;
    const slotMetrics = { w: W, h: H, sw: slot.w, sh: slot.h };

    if (shot) {
      ctx.save();
      drawRoundedRect(ctx, slot.x, slot.y, slot.w, slot.h, theme.radius);
      ctx.clip();
      ctx.drawImage(getFilteredShot(shot, filterIndex), slot.x, slot.y, slot.w, slot.h);
      ctx.restore();
    } else {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      drawRoundedRect(ctx, slot.x, slot.y, slot.w, slot.h, theme.radius);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.55;
      ctx.font = '800 68px "Baloo 2",sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(slot.shotIndex + 1), slot.x + slot.w / 2, slot.y + slot.h / 2 + 24);
      ctx.restore();
    }

    theme.drawBorder(ctx, slot.x, slot.y, slotMetrics);

    if (theme.drawDeco && shot && stickerLevel > 0) {
      theme.drawDeco(ctx, slot.x, slot.y, slot.w, slot.h, q);
    }

    if (theme.stickers.length > 0 && shot && stickerLevel > 0) {
      const positions: [number, number, number][] = [
        [slot.x + slot.w - 8, slot.y + 8, 0.25],
        [slot.x + 8, slot.y + slot.h - 8, -0.25],
        [slot.x + 8, slot.y + 8, -0.18],
        [slot.x + slot.w - 8, slot.y + slot.h - 8, 0.18],
      ];
      const count = stickerLevel === 1 ? 2 : 4;
      for (let k = 0; k < count; k++) {
        ctx.save();
        ctx.translate(positions[k][0], positions[k][1]);
        ctx.rotate(positions[k][2]);
        ctx.shadowColor = 'rgba(0,0,0,0.3)';
        ctx.shadowBlur = 8;
        const emoji = theme.stickers[(q * 2 + k + stickerSeed) % theme.stickers.length];
        const emojiSize = Math.max(34, ((58 + (k % 2) * 10) * slot.w) / 512);
        drawEmoji(ctx, emoji, 0, 0, emojiSize);
        ctx.restore();
      }
    }
  }

  const defaultCap = lang === 'en' ? theme.defaultCaptionEn : theme.defaultCaption;
  const rawCap = caption.trim() ? caption : defaultCap;
  const showPre = Boolean(theme.pre && rawCap.trim().toLowerCase() === defaultCap.toLowerCase());
  const displayCap = theme.uppercase ? rawCap.toUpperCase() : rawCap;
  const fs = theme.fontSize ?? 46;
  const subText = lang === 'en' ? (theme.subEn ?? theme.sub) : theme.sub;
  const fy = showPre
    ? H - STRIP_FOOT + 92
    : subText
      ? H - STRIP_FOOT + 70
      : H - STRIP_FOOT + 74;

  ctx.textAlign = 'center';
  ctx.save();
  if (theme.goldText) {
    const gg = ctx.createLinearGradient(0, fy - fs, 0, fy + 8);
    gg.addColorStop(0, '#fff7d6');
    gg.addColorStop(0.5, '#f1d589');
    gg.addColorStop(1, '#c9983b');
    ctx.fillStyle = gg;
  } else {
    ctx.fillStyle = theme.ink;
  }
  if (theme.glowText) {
    ctx.shadowColor = theme.ink;
    ctx.shadowBlur = 18;
  }
  const weightPrefix =
    theme.fontWeight ??
    (theme.font === 'Playfair Display'
      ? 'italic 700 '
      : theme.font === 'Baloo 2'
        ? '800 '
        : '');
  ctx.font = `${weightPrefix}${fs}px "${theme.font}",sans-serif`;
  ctx.fillText(displayCap, W / 2, fy);
  ctx.restore();

  if (showPre && theme.pre) {
    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 26px "Be Vietnam Pro",sans-serif';
    ctx.textAlign = 'center';
    try {
      (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = '12px';
    } catch {
      // ignore unsupported letterSpacing
    }
    ctx.fillText(theme.pre, W / 2 + 6, H - STRIP_FOOT + 34);
    ctx.restore();
  }

  if (subText) {
    ctx.fillStyle = theme.subColor ?? theme.ink;
    ctx.font = theme.subFont ?? 'italic 500 24px "Cormorant Garamond",serif';
    ctx.fillText(subText, W / 2, H - STRIP_FOOT + 108);
  }

  if (showDate && !theme.noDate) {
    ctx.save();
    ctx.fillStyle = theme.ink;
    ctx.globalAlpha = 0.72;
    ctx.font = '400 20px "Be Vietnam Pro",sans-serif';
    const locale = lang === 'en' ? 'en-US' : 'vi-VN';
    ctx.fillText(
      new Date().toLocaleDateString(locale),
      W / 2,
      subText || showPre ? H - STRIP_FOOT + 132 : H - STRIP_FOOT + 114,
    );
    ctx.restore();
  }

  if (theme.drawFoot) {
    theme.drawFoot(ctx, baseMetrics);
  }
}

export function downloadCanvasAsPng(canvas: HTMLCanvasElement, filename = 'photobooth.png'): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to create PNG blob'));
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      resolve();
    }, 'image/png');
  });
}

export async function copyCanvasToClipboard(canvas: HTMLCanvasElement): Promise<boolean> {
  if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
    return false;
  }
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return false;
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  return true;
}

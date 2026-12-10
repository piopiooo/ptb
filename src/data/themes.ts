import type { FilterPreset, LayoutConfig, PhotoboothTheme, SlotRect } from '../types/photobooth';

export const PHOTO_W = 512;
export const PHOTO_H = 384;
export const STRIP_TOP = 96;
export const STRIP_FOOT = 150;
export const STRIP_MARGIN = 44;

export const FILTERS: FilterPreset[] = [
  {
    id: 'natural',
    name: 'Tự nhiên',
    nameEn: 'Natural',
    swatch: 'linear-gradient(135deg, #f8fafc 0%, #cbd5e1 100%)',
    cssPreview: 'brightness(1.03) contrast(1.05) saturate(1.12)',
    params: { b: 6, c: 1.06, s: 1.12 },
  },
  {
    id: 'korean',
    name: 'Hàn Quốc',
    nameEn: 'Seoul Glow',
    swatch: 'linear-gradient(135deg, #fff1f5 0%, #e0e7ff 100%)',
    cssPreview: 'brightness(1.1) contrast(0.92) saturate(1.04) sepia(0.06)',
    params: { b: 16, c: 0.93, s: 1.05, lift: 14, t: [10, 2, 6] },
  },
  {
    id: 'warm-film',
    name: 'Film ấm',
    nameEn: 'Warm Film',
    swatch: 'linear-gradient(135deg, #fde68a 0%, #d97706 100%)',
    cssPreview: 'brightness(1.01) contrast(1.1) saturate(1.1) sepia(0.18)',
    params: { b: 2, c: 1.1, s: 1.1, t: [14, 4, -14], g: 10, v: 0.25 },
  },
  {
    id: 'pastel',
    name: 'Pastel',
    nameEn: 'Pastel Soft',
    swatch: 'linear-gradient(135deg, #fbcfe8 0%, #ddd6fe 100%)',
    cssPreview: 'brightness(1.12) contrast(0.88) saturate(1.26) hue-rotate(-4deg)',
    params: { b: 20, c: 0.88, s: 1.3, lift: 20, t: [6, 0, 10] },
  },
  {
    id: 'cinema',
    name: 'Điện ảnh',
    nameEn: 'Cinema',
    swatch: 'linear-gradient(135deg, #0ea5e9 0%, #f59e0b 100%)',
    cssPreview: 'brightness(0.98) contrast(1.15) saturate(1.06)',
    params: { b: -2, c: 1.15, s: 1.05, split: 1, v: 0.3 },
  },
  {
    id: 'bw',
    name: 'Đen trắng',
    nameEn: 'Monochrome',
    swatch: 'linear-gradient(135deg, #f1f5f9 0%, #1e293b 100%)',
    cssPreview: 'brightness(1.03) contrast(1.22) grayscale(1)',
    params: { b: 4, c: 1.2, s: 0, v: 0.3, g: 8 },
  },
];

export const LAYOUT_OPTIONS = [
  { id: 'strip-4', name: 'Dải 4', nameEn: '4-Strip' },
  { id: 'strip-3', name: 'Dải 3', nameEn: '3-Strip' },
  { id: 'grid-2x2', name: 'Lưới 2×2', nameEn: '2×2 Grid' },
  { id: 'grid-6', name: 'Lưới 6', nameEn: '6-Grid' },
  { id: 'double-strip', name: 'Dải đôi', nameEn: 'Double Strip' },
] as const;

export function buildLayout(layoutIndex: number, topPadding = STRIP_TOP): LayoutConfig {
  const slots: SlotRect[] = [];
  let shotCount = 4;
  let width = 600;
  let height = 1828;

  const pushColumn = (count: number, offsetX: number) => {
    for (let i = 0; i < count; i++) {
      slots.push({
        x: offsetX + STRIP_MARGIN,
        y: topPadding + i * (PHOTO_H + 22),
        w: PHOTO_W,
        h: PHOTO_H,
        shotIndex: i,
      });
    }
  };

  if (layoutIndex === 0 || layoutIndex === 1) {
    shotCount = layoutIndex === 1 ? 3 : 4;
    pushColumn(shotCount, 0);
    height = topPadding + shotCount * PHOTO_H + (shotCount - 1) * 22 + STRIP_FOOT;
  } else if (layoutIndex === 2) {
    for (let i = 0; i < 4; i++) {
      slots.push({
        x: STRIP_MARGIN + (i % 2) * 444,
        y: topPadding + Math.floor(i / 2) * 339,
        w: 420,
        h: 315,
        shotIndex: i,
      });
    }
    width = 952;
    height = topPadding + 315 * 2 + 24 + STRIP_FOOT;
  } else if (layoutIndex === 3) {
    shotCount = 6;
    for (let i = 0; i < 6; i++) {
      slots.push({
        x: STRIP_MARGIN + (i % 2) * 320,
        y: topPadding + Math.floor(i / 2) * 245,
        w: 300,
        h: 225,
        shotIndex: i,
      });
    }
    width = 708;
    height = topPadding + 225 * 3 + 40 + STRIP_FOOT;
  } else {
    pushColumn(4, 0);
    pushColumn(4, 600);
    width = 1200;
    height = topPadding + 4 * PHOTO_H + 3 * 22 + STRIP_FOOT;
  }

  const meta = LAYOUT_OPTIONS[layoutIndex] ?? LAYOUT_OPTIONS[0];
  return {
    id: meta.id,
    name: meta.name,
    nameEn: meta.nameEn,
    slots,
    shotCount,
    width,
    height,
  };
}

// Deterministic pseudo-random generator for reproducible canvas art
function createRng(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export function drawRoundedRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

export function drawEmoji(
  g: CanvasRenderingContext2D,
  emoji: string,
  x: number,
  y: number,
  size: number,
) {
  g.font = `${size}px serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(emoji, x, y);
  g.textBaseline = 'alphabetic';
}

let cachedNoiseCanvas: HTMLCanvasElement | null = null;
function drawGrain(g: CanvasRenderingContext2D, w: number, h: number, alpha: number) {
  if (!cachedNoiseCanvas) {
    cachedNoiseCanvas = document.createElement('canvas');
    cachedNoiseCanvas.width = 160;
    cachedNoiseCanvas.height = 160;
    const n = cachedNoiseCanvas.getContext('2d');
    if (n) {
      const im = n.createImageData(160, 160);
      const r = createRng(13);
      for (let i = 0; i < im.data.length; i += 4) {
        const v = r() > 0.5 ? 255 : 0;
        im.data[i] = v;
        im.data[i + 1] = v;
        im.data[i + 2] = v;
        im.data[i + 3] = Math.floor(r() * 70);
      }
      n.putImageData(im, 0, 0);
    }
  }
  const pat = g.createPattern(cachedNoiseCanvas, 'repeat');
  if (!pat) return;
  g.save();
  g.globalAlpha = alpha;
  g.fillStyle = pat;
  g.fillRect(0, 0, w, h);
  g.restore();
}

function drawSpark(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  g.save();
  g.fillStyle = color;
  g.shadowColor = color;
  g.shadowBlur = r * 1.2;
  g.beginPath();
  g.moveTo(x, y - r);
  g.quadraticCurveTo(x + r * 0.1, y - r * 0.1, x + r, y);
  g.quadraticCurveTo(x + r * 0.1, y + r * 0.1, x, y + r);
  g.quadraticCurveTo(x - r * 0.1, y + r * 0.1, x - r, y);
  g.quadraticCurveTo(x - r * 0.1, y - r * 0.1, x, y - r);
  g.fill();
  g.restore();
}

function drawFlake(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 1.6;
  g.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    g.save();
    g.translate(x, y);
    g.rotate((k * Math.PI) / 3);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -r);
    g.moveTo(0, -r * 0.55);
    g.lineTo(r * 0.22, -r * 0.8);
    g.moveTo(0, -r * 0.55);
    g.lineTo(-r * 0.22, -r * 0.8);
    g.stroke();
    g.restore();
  }
  g.restore();
}

function drawBauble(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  gr.addColorStop(0, '#fff6d6');
  gr.addColorStop(0.35, color);
  gr.addColorStop(1, 'rgba(0,0,0,0.45)');
  g.fillStyle = gr;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#d9a441';
  g.fillRect(x - r * 0.2, y - r - r * 0.28, r * 0.4, r * 0.3);
}

function drawHolly(g: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.fillStyle = '#2a7a45';
  [-0.5, 0.5].forEach((a) => {
    g.save();
    g.rotate(a - 1.57);
    g.beginPath();
    g.ellipse(14, 0, 14, 6, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  });
  g.fillStyle = '#d62839';
  [
    [0, 2],
    [-6, -4],
    [6, -4],
  ].forEach(([bx, by]) => {
    g.beginPath();
    g.arc(bx, by, 5, 0, Math.PI * 2);
    g.fill();
  });
  g.restore();
}

function drawTree(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  color = '#2a7a45',
) {
  g.save();
  g.translate(x, y);
  g.scale(scale, scale);
  g.fillStyle = color;
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    g.moveTo(0, -70 + k * 22);
    g.lineTo(-20 - k * 10, -22 + k * 22);
    g.lineTo(20 + k * 10, -22 + k * 22);
    g.fill();
  }
  g.fillStyle = '#6b3f1f';
  g.fillRect(-5, 18, 10, 10);
  g.fillStyle = '#ffd23f';
  [
    [-8, -30],
    [10, -8],
    [-14, 6],
    [14, 12],
  ].forEach(([ox, oy]) => {
    g.beginPath();
    g.arc(ox, oy, 3, 0, Math.PI * 2);
    g.fill();
  });
  g.restore();
}

function drawStar(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  g.save();
  g.fillStyle = color;
  g.shadowColor = color;
  g.shadowBlur = 16;
  g.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const q = k % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
  g.fill();
  g.restore();
}

function drawSpiralTree(
  g: CanvasRenderingContext2D,
  cx: number,
  y0: number,
  h: number,
  w: number,
  cols: string[],
) {
  const r = createRng(7);
  const n = 6;
  const steps = 240;
  const pts: [number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = t * n * 2 * Math.PI;
    const rad = w * (0.04 + 0.96 * t) * 0.5;
    pts.push([cx + Math.cos(ang) * rad, y0 + t * h + Math.sin(ang) * rad * 0.32]);
  }

  g.save();
  g.lineCap = 'round';
  [
    [10, 0.18],
    [4, 0.5],
    [1.6, 1],
  ].forEach(([lw, alpha]) => {
    g.lineWidth = lw;
    g.globalAlpha = alpha;
    const gr = g.createLinearGradient(0, y0, 0, y0 + h);
    gr.addColorStop(0, cols[0]);
    gr.addColorStop(1, cols[cols.length - 1]);
    g.strokeStyle = gr;
    g.beginPath();
    pts.forEach((p, j) => {
      if (j) g.lineTo(p[0], p[1]);
      else g.moveTo(p[0], p[1]);
    });
    g.stroke();
  });

  for (let i = 0; i < 340; i++) {
    const p = pts[Math.floor(r() * pts.length)];
    g.fillStyle = cols[Math.floor(r() * cols.length)];
    g.globalAlpha = 0.4 + r() * 0.6;
    g.beginPath();
    g.arc(p[0] + (r() - 0.5) * 16, p[1] + (r() - 0.5) * 14, 0.7 + r() * 1.8, 0, Math.PI * 2);
    g.fill();
  }

  g.globalAlpha = 1;
  drawSpark(g, cx, y0 - 4, 24, cols[0]);
  for (let i = 0; i < 7; i++) {
    const q = pts[Math.floor(r() * pts.length)];
    drawSpark(g, q[0], q[1], 4 + r() * 6, cols[0]);
  }
  g.restore();
}

function drawPine(g: CanvasRenderingContext2D, x: number, y: number, d: number) {
  g.save();
  g.strokeStyle = '#1f6b3a';
  g.lineWidth = 3;
  g.lineCap = 'round';
  for (let k = 0; k < 9; k++) {
    const a = -0.15 - k * 0.16;
    const len = 100 - k * 4;
    const ex = x + d * Math.cos(a) * len;
    const ey = y + Math.sin(a) * len;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(ex, ey);
    g.stroke();
    for (let j = 1; j < 9; j++) {
      const px = x + ((ex - x) * j) / 9;
      const py = y + ((ey - y) * j) / 9;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + d * 8, py - 12);
      g.moveTo(px, py);
      g.lineTo(px + d * 10, py + 6);
      g.stroke();
    }
  }
  g.restore();
  drawBauble(g, x + d * 36, y - 30, 14, '#d62839');
  drawBauble(g, x + d * 70, y - 8, 12, '#e6b95c');
  drawBauble(g, x + d * 20, y - 70, 11, '#e6b95c');
}

function drawGarland(g: CanvasRenderingContext2D, w: number, cols: string[]) {
  g.strokeStyle = '#0b3d2e';
  g.lineWidth = 4;
  for (let k = 0; k < Math.ceil(w / 200); k++) {
    const x0 = k * 200;
    const cx = x0 + 100;
    const x1 = x0 + 200;
    g.beginPath();
    g.moveTo(x0, 18);
    g.quadraticCurveTo(cx, 92, x1, 18);
    g.stroke();
    for (let j = 1; j < 5; j++) {
      const t = j / 5;
      const u = 1 - t;
      const bx = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const by = u * u * 18 + 2 * u * t * 92 + t * t * 18;
      const c = cols[(k * 4 + j) % cols.length];
      g.save();
      g.shadowColor = c;
      g.shadowBlur = 16;
      g.fillStyle = c;
      g.beginPath();
      g.arc(bx, by + 9, 9, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
  }
}

export const THEMES: PhotoboothTheme[] = [
  {
    id: 'noel-green',
    name: 'Noel xanh',
    nameEn: 'Pine Noel',
    emoji: '🌲',
    defaultFilterIndex: 1,
    defaultCaption: 'Christmas',
    defaultCaptionEn: 'Christmas',
    pre: 'MERRY',
    font: 'Great Vibes',
    fontSize: 74,
    goldText: true,
    ink: '#fff8d6',
    radius: 6,
    headerHeight: 330,
    stickers: [],
    ambientFx: ['✦', '✧', '·', '❄'],
    ui: {
      bg: '#0d3512',
      panel: '#164d1b',
      ink: '#f5ffe8',
      muted: '#b4d9a0',
      line: '#2f7a2c',
      acc: '#d4f26a',
      accink: '#0d3512',
      on: '#e8f59a',
      glow: 'rgba(190,255,120,0.28)',
    },
    drawBackground: (g, { w, h }) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#3f8a24');
      gr.addColorStop(0.45, '#1f5e1a');
      gr.addColorStop(1, '#0f3a14');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);

      const rg = g.createRadialGradient(w / 2, 0, 10, w / 2, 0, h * 0.55);
      rg.addColorStop(0, 'rgba(230,255,150,0.65)');
      rg.addColorStop(1, 'rgba(230,255,150,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, w, h);

      drawGrain(g, w, h, 0.5);
      const r = createRng(7);
      for (let i = 0; i < 22; i++) {
        const sx = r() * w;
        const sy = r() * h;
        if (sy > h - 140 && sx > w * 0.18 && sx < w * 0.82) continue;
        drawSpark(g, sx, sy, 3 + r() * 5, 'rgba(255,255,255,0.9)');
      }
      drawSpark(g, w / 2, 42, 28, '#fffbd0');
      drawFlake(g, w * 0.12, 60, 13, '#fff');
      drawFlake(g, w * 0.9, h - 150, 13, '#fff');
    },
    drawArt: (g, { w }) => {
      const tg = g.createLinearGradient(0, 40, 0, 280);
      tg.addColorStop(0, 'rgba(220,255,140,0.55)');
      tg.addColorStop(1, 'rgba(220,255,140,0.05)');
      g.fillStyle = tg;
      g.beginPath();
      g.moveTo(w / 2, 40);
      g.lineTo(w / 2 + 190, 300);
      g.lineTo(w / 2 - 190, 300);
      g.closePath();
      g.fill();
      drawSpiralTree(g, w / 2, 44, 235, 390, ['#ffffff', '#f6e7a0']);
    },
    drawBorder: (g, x, y, { sw, sh }) => {
      g.save();
      g.strokeStyle = 'rgba(255,255,255,0.92)';
      g.lineWidth = 3;
      drawRoundedRect(g, x, y, sw, sh, 6);
      g.stroke();
      g.restore();
    },
    drawDeco: (g, x, y, w, h, q) => {
      drawSpark(g, x + w - 6, y + 8, 15, '#fff');
      drawSpark(g, x + 12, y + h - 10, 11, '#fff');
      drawSpark(g, x + w - 34, y + h - 14, 6, '#fff');
      if (q % 2) drawFlake(g, x + 24, y + 24, 11, '#fff');
    },
  },
  {
    id: 'noel-gold',
    name: 'Noel đỏ vàng',
    nameEn: 'Crimson Gold',
    emoji: '🔔',
    defaultFilterIndex: 2,
    defaultCaption: 'Merry Christmas',
    defaultCaptionEn: 'Merry Christmas',
    font: 'Great Vibes',
    fontSize: 66,
    goldText: true,
    ink: '#f1d589',
    sub: 'Giáng sinh an lành',
    subEn: 'Warm & bright wishes',
    subFont: '42px "Great Vibes",cursive',
    subColor: '#ecd08a',
    radius: 6,
    headerHeight: 330,
    stickers: [],
    ambientFx: ['✦', '✧', '•', '✦'],
    ui: {
      bg: '#4a0a10',
      panel: '#6b1019',
      ink: '#fff0cf',
      muted: '#e6b8a0',
      line: '#9a2432',
      acc: '#e8c36a',
      accink: '#4a0a10',
      on: '#f1d589',
      glow: 'rgba(241,213,137,0.25)',
    },
    drawBackground: (g, { w, h }) => {
      const rg = g.createRadialGradient(w / 2, h * 0.35, 40, w / 2, h * 0.35, h * 0.8);
      rg.addColorStop(0, '#c8222f');
      rg.addColorStop(1, '#6f0c16');
      g.fillStyle = rg;
      g.fillRect(0, 0, w, h);
      drawGrain(g, w, h, 0.45);
      const r = createRng(11);
      for (let i = 0; i < 28; i++) {
        const sx = r() * w;
        const sy = r() * h;
        if (sy > h - 145 && sx > w * 0.16 && sx < w * 0.84) continue;
        drawSpark(g, sx, sy, 3 + r() * 6, '#f6dd94');
      }
      drawStar(g, w / 2, 44, 22, '#f6d36b');
      drawBauble(g, 60, 58, 19, '#e6b95c');
      drawBauble(g, w - 60, 58, 19, '#e6b95c');
    },
    drawArt: (g, { w }) => {
      drawSpiralTree(g, w / 2, 44, 235, 380, ['#fff3b8', '#f2c14e', '#d9a441']);
      drawBauble(g, w / 2 - 40, 150, 13, '#e6b95c');
      drawBauble(g, w / 2 + 55, 205, 13, '#e6b95c');
      drawBauble(g, w / 2 - 85, 245, 12, '#e6b95c');
      drawBauble(g, w / 2 + 20, 95, 11, '#d62839');
    },
    drawBorder: (g, x, y, { sw, sh }) => {
      g.save();
      const gg = g.createLinearGradient(x, y, x + sw, y + sh);
      gg.addColorStop(0, '#fff0b8');
      gg.addColorStop(0.5, '#d9a441');
      gg.addColorStop(1, '#fff0b8');
      g.strokeStyle = gg;
      g.lineWidth = 5;
      drawRoundedRect(g, x, y, sw, sh, 6);
      g.stroke();
      g.restore();
    },
    drawDeco: (g, x, y, w, h, q) => {
      drawSpark(g, x + w - 6, y + 8, 15, '#ffe9a8');
      drawSpark(g, x + 12, y + h - 10, 11, '#ffe9a8');
      if (q % 2) drawBauble(g, x + w - 22, y + h - 18, 13, '#d62839');
      else drawBauble(g, x + 22, y + 20, 13, '#e6b95c');
    },
  },
  {
    id: 'noel-arch',
    name: 'Noel vòm',
    nameEn: 'Holiday Arch',
    emoji: '🎅',
    defaultFilterIndex: 1,
    defaultCaption: 'Merry Christmas',
    defaultCaptionEn: 'Merry Christmas',
    font: 'Great Vibes',
    fontSize: 62,
    ink: '#b3202e',
    sub: 'GIÁNG SINH AN LÀNH',
    subEn: 'HOLIDAY MEMORIES',
    subFont: '600 24px "Cormorant Garamond",serif',
    subColor: '#1f5d3a',
    radius: 8,
    headerHeight: 330,
    stickers: [],
    ambientFx: ['❄', '✦', '·', '❅'],
    ui: {
      bg: '#6e1018',
      panel: '#8c1823',
      ink: '#fff4e0',
      muted: '#f0bfae',
      line: '#b3303c',
      acc: '#f8ecd6',
      accink: '#8a1620',
      on: '#ffd98a',
      glow: 'rgba(255,217,138,0.22)',
    },
    drawBackground: (g, { w, h }) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#b3202e');
      gr.addColorStop(1, '#8a1620');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      const r = createRng(19);
      g.fillStyle = '#fff';
      for (let i = 0; i < 90; i++) {
        g.globalAlpha = 0.2 + r() * 0.5;
        g.beginPath();
        g.arc(r() * w, r() * h, 1 + r() * 2.5, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      g.fillStyle = '#f8ecd6';
      drawRoundedRect(g, 22, 16, w - 44, h - 34, Math.min(w / 2 - 22, 230));
      g.fill();
      g.strokeStyle = '#d9a441';
      g.lineWidth = 2;
      drawRoundedRect(g, 32, 26, w - 64, h - 54, Math.min(w / 2 - 32, 220));
      g.stroke();
      drawGarland(g, w, ['#ffd23f', '#fff3b0', '#ffb703']);
      drawStar(g, w / 2, 36, 20, '#f2b632');
      drawTree(g, 58, h - 34, 0.9);
      drawTree(g, w - 58, h - 34, 0.9);
    },
    drawArt: (g, { w }) => {
      g.fillStyle = '#9a1925';
      g.beginPath();
      g.arc(w / 2, 170, 112, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#d9a441';
      g.lineWidth = 3;
      g.stroke();
      drawTree(g, w / 2, 236, 1.75, '#ffffff');
      g.fillStyle = '#d62839';
      g.fillRect(w / 2 - 90, 236, 34, 26);
      g.fillStyle = '#2a7a45';
      g.fillRect(w / 2 + 58, 240, 30, 22);
    },
    drawBorder: (g, x, y, { sw, sh }) => {
      g.save();
      g.strokeStyle = '#fff';
      g.lineWidth = 8;
      drawRoundedRect(g, x, y, sw, sh, 8);
      g.stroke();
      g.strokeStyle = '#d9a441';
      g.lineWidth = 2;
      drawRoundedRect(g, x - 6, y - 6, sw + 12, sh + 12, 12);
      g.stroke();
      g.restore();
    },
    drawDeco: (g, x, y, w, h) => {
      drawHolly(g, x + w - 16, y + 16, 1.2);
      drawHolly(g, x + 16, y + h - 14, 1.2);
    },
  },
  {
    id: 'noel-golden-tree',
    name: 'Noel cây vàng',
    nameEn: 'Golden Tree',
    emoji: '🌟',
    defaultFilterIndex: 2,
    defaultCaption: 'Christmas',
    defaultCaptionEn: 'Christmas',
    pre: 'MERRY',
    noDate: true,
    font: 'Great Vibes',
    fontSize: 76,
    goldText: true,
    ink: '#f1d589',
    radius: 6,
    headerHeight: 330,
    stickers: [],
    ambientFx: ['✦', '✧', '•'],
    ui: {
      bg: '#3d070b',
      panel: '#5c0d13',
      ink: '#fff0cf',
      muted: '#e3b5a0',
      line: '#8a1f2a',
      acc: '#e8c36a',
      accink: '#3d070b',
      on: '#f1d589',
      glow: 'rgba(241,213,137,0.22)',
    },
    drawBackground: (g, { w, h }) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#7a1015');
      gr.addColorStop(1, '#4e080d');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      drawGrain(g, w, h, 0.3);
      const r = createRng(29);
      for (let i = 0; i < 26; i++) {
        const sx = r() * w;
        const sy = r() * h;
        if (sy > h - 140 && sx > w * 0.18 && sx < w * 0.82) continue;
        drawSpark(g, sx, sy, 3 + r() * 6, '#f2c96b');
      }
    },
    drawArt: (g, { w }) => {
      drawSpiralTree(g, w / 2, 44, 235, 380, ['#fff3b8', '#f2c14e', '#d9a441']);
    },
    drawBorder: (g, x, y, { sw, sh }) => {
      g.save();
      const gg = g.createLinearGradient(x, y, x + sw, y + sh);
      gg.addColorStop(0, '#fff0b8');
      gg.addColorStop(0.5, '#d9a441');
      gg.addColorStop(1, '#fff0b8');
      g.strokeStyle = gg;
      g.lineWidth = 5;
      drawRoundedRect(g, x, y, sw, sh, 6);
      g.stroke();
      g.restore();
    },
    drawDeco: (g, x, y, w, h) => {
      drawSpark(g, x + w - 6, y + 8, 15, '#ffe9a8');
      drawSpark(g, x + 12, y + h - 10, 11, '#ffe9a8');
    },
    drawFoot: (g, { w, h }) => {
      drawPine(g, 0, h, 1);
      drawPine(g, w, h, -1);
      drawEmoji(g, '🔔', w / 2, h - 20, 38);
    },
  },
  {
    id: 'tet',
    name: 'Tết',
    nameEn: 'Lunar Tet',
    emoji: '🧧',
    defaultFilterIndex: 0,
    defaultCaption: 'Chúc mừng năm mới',
    defaultCaptionEn: 'Happy Lunar New Year',
    font: 'Lobster',
    ink: '#ffd166',
    radius: 6,
    stickers: ['🏮', '🪭', '🍊', '🫶', '🌸', '🧧', '🌼', '✨'],
    ambientFx: ['🌸', '🌼', '🧧'],
    ui: {
      bg: '#3a0610',
      panel: '#5a0b18',
      ink: '#fff1d6',
      muted: '#e8b9a0',
      line: '#8c1b2b',
      acc: '#ffd166',
      accink: '#5a0b18',
      on: '#ffd166',
      glow: 'rgba(255,209,102,0.22)',
    },
    drawBackground: (g, { w, h }) => {
      g.fillStyle = '#b8001f';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ffd166';
      g.lineWidth = 4;
      g.strokeRect(12, 12, w - 24, h - 24);
      g.lineWidth = 1.5;
      g.strokeRect(22, 22, w - 44, h - 44);
      g.lineWidth = 2;
      [70, w - 70].forEach((x) => {
        g.beginPath();
        g.moveTo(x, 22);
        g.lineTo(x, 44);
        g.stroke();
        drawEmoji(g, '🏮', x, 66, 48);
      });
      drawEmoji(g, '🌼', w / 2, 56, 34);
    },
    drawBorder: (g, x, y, { sw, sh }) => {
      g.strokeStyle = '#ffd166';
      g.lineWidth = 7;
      drawRoundedRect(g, x, y, sw, sh, 6);
      g.stroke();
    },
  },
  {
    id: 'kawaii',
    name: 'Kawaii',
    nameEn: 'Kawaii Pop',
    emoji: '🎀',
    defaultFilterIndex: 3,
    defaultCaption: 'Cute lắm luôn',
    defaultCaptionEn: 'So Cute!',
    font: 'Baloo 2',
    ink: '#ff4d8d',
    radius: 26,
    stickers: ['🩷', '🧸', '🫧', '🍓', '🪽', '🥹', '💖', '🎀', '✨', '🌈'],
    ambientFx: ['💖', '✨', '🌸', '⭐'],
    ui: {
      bg: '#3b1230',
      panel: '#561a46',
      ink: '#fff0f7',
      muted: '#f2b6d6',
      line: '#7d2a65',
      acc: '#ff8fb1',
      accink: '#3b1230',
      on: '#ffc2dd',
      glow: 'rgba(255,143,177,0.3)',
    },
    drawBackground: (g, { w, h }) => {
      g.fillStyle = '#ffc9de';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#fff';
      g.globalAlpha = 0.6;
      for (let y = 0; y < h + 40; y += 44) {
        for (let x = ((y / 44) % 2) * 22; x < w + 40; x += 44) {
          g.beginPath();
          g.arc(x, y, 8, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.globalAlpha = 1;
      drawEmoji(g, '🎀', w / 2, 50, 52);
    },
    drawBorder: (g, x, y, { sw, sh }) => {
      g.strokeStyle = '#fff';
      g.lineWidth = 12;
      drawRoundedRect(g, x, y, sw, sh, 26);
      g.stroke();
    },
  },
  {
    id: 'vintage-film',
    name: 'Phim cổ',
    nameEn: '35mm Film',
    emoji: '🎞️',
    defaultFilterIndex: 2,
    defaultCaption: 'Memories',
    defaultCaptionEn: 'Memories',
    font: 'Playfair Display',
    ink: '#f4a261',
    radius: 2,
    stickers: ['📷', '🎞️', '🕰️', '✨'],
    ambientFx: ['·', '•', '∙'],
    ui: {
      bg: '#14110e',
      panel: '#221c16',
      ink: '#f1e9d2',
      muted: '#b3a58a',
      line: '#43392d',
      acc: '#f4a261',
      accink: '#14110e',
      on: '#f4a261',
      glow: 'rgba(244,162,97,0.18)',
    },
    drawBackground: (g, { w, h }) => {
      g.fillStyle = '#141414';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#f1e9d2';
      for (let y = 14; y < h; y += 44) {
        drawRoundedRect(g, 12, y, 18, 26, 5);
        g.fill();
        drawRoundedRect(g, w - 30, y, 18, 26, 5);
        g.fill();
      }
    },
    drawBorder: (g, x, y, { sw, sh }) => {
      g.strokeStyle = '#000';
      g.lineWidth = 3;
      g.strokeRect(x, y, sw, sh);
    },
  },
  {
    id: 'neon',
    name: 'Neon',
    nameEn: 'After Hours',
    emoji: '⚡',
    defaultFilterIndex: 4,
    defaultCaption: 'NIGHT OUT',
    defaultCaptionEn: 'NIGHT OUT',
    font: 'Baloo 2',
    ink: '#ff3df0',
    radius: 8,
    stickers: ['🪩', '🎧', '🔮', '⚡', '💜', '✦', '🌙'],
    ambientFx: ['✦', '✧', '+'],
    glowText: true,
    ui: {
      bg: '#070615',
      panel: '#12102b',
      ink: '#eafffd',
      muted: '#8fd9d2',
      line: '#2a2670',
      acc: '#00f5d4',
      accink: '#070615',
      on: '#00f5d4',
      glow: 'rgba(255,61,240,0.25)',
    },
    drawBackground: (g, { w, h }) => {
      g.fillStyle = '#090818';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(0,245,212,0.14)';
      g.lineWidth = 1;
      for (let x = 0; x <= w; x += 40) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.stroke();
      }
      for (let y = 0; y <= h; y += 40) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(w, y);
        g.stroke();
      }
    },
    drawBorder: (g, x, y, { sw, sh }) => {
      g.save();
      g.strokeStyle = '#00f5d4';
      g.shadowColor = '#00f5d4';
      g.shadowBlur = 20;
      g.lineWidth = 4;
      drawRoundedRect(g, x, y, sw, sh, 8);
      g.stroke();
      g.restore();
    },
  },
  {
    id: 'y2k',
    name: 'Y2K',
    nameEn: 'Y2K Chrome',
    emoji: '🪩',
    defaultFilterIndex: 3,
    defaultCaption: 'y2k baby',
    defaultCaptionEn: 'y2k baby',
    font: 'Baloo 2',
    ink: '#7a5cff',
    radius: 18,
    stickers: ['🪩', '🦋', '💿', '🫧', '🩵', '🫶'],
    ambientFx: ['🫧', '🦋', '✨', '🪩'],
    ui: {
      bg: '#141a3d',
      panel: '#1f2860',
      ink: '#f2f4ff',
      muted: '#aab4f5',
      line: '#35419a',
      acc: '#9ad0ff',
      accink: '#141a3d',
      on: '#ffb3f0',
      glow: 'rgba(154,208,255,0.3)',
    },
    drawBackground: (g, { w, h }) => {
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#bfe0ff');
      gr.addColorStop(0.5, '#f3cfff');
      gr.addColorStop(1, '#c9f0ff');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      const r = createRng(23);
      g.fillStyle = '#fff';
      for (let i = 0; i < 26; i++) {
        drawEmoji(g, '✦', r() * w, r() * h, 10 + r() * 16);
      }
      drawEmoji(g, '🪩', w / 2, 50, 56);
    },
    drawBorder: (g, x, y, { sw, sh }) => {
      g.strokeStyle = '#fff';
      g.lineWidth = 9;
      drawRoundedRect(g, x, y, sw, sh, 18);
      g.stroke();
      g.strokeStyle = '#9ad0ff';
      g.lineWidth = 2;
      drawRoundedRect(g, x - 5, y - 5, sw + 10, sh + 10, 22);
      g.stroke();
    },
  },
  {
    id: 'minimal-studio',
    name: 'Tối giản',
    nameEn: 'Editorial Mono',
    emoji: '🤍',
    defaultFilterIndex: 5,
    defaultCaption: 'ATELIER STUDIO',
    defaultCaptionEn: 'ATELIER STUDIO',
    font: 'Cormorant Garamond',
    fontWeight: '600 ',
    fontSize: 38,
    uppercase: true,
    ink: '#18181b',
    sub: 'Khoảnh khắc nguyên bản',
    subEn: 'Original Frame Archive',
    subFont: 'italic 500 24px "Cormorant Garamond",serif',
    subColor: '#52525b',
    radius: 4,
    stickers: [],
    ambientFx: ['·', '✦', '∘'],
    ui: {
      bg: '#111113',
      panel: '#1c1c20',
      ink: '#fafafa',
      muted: '#a1a1aa',
      line: '#2e2e36',
      acc: '#fafafa',
      accink: '#111113',
      on: '#f4f4f5',
      glow: 'rgba(255,255,255,0.12)',
    },
    drawBackground: (g, { w, h }) => {
      g.fillStyle = '#f8f7f4';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#e4e2dc';
      g.lineWidth = 2;
      g.strokeRect(18, 18, w - 36, h - 36);
      g.fillStyle = '#18181b';
      g.font = '600 18px "Be Vietnam Pro",sans-serif';
      g.textAlign = 'center';
      g.fillText('NO. 01  ·  PORTRAIT SERIES', w / 2, 58);
    },
    drawBorder: (g, x, y, { sw, sh }) => {
      g.strokeStyle = '#d4d1c9';
      g.lineWidth = 2;
      drawRoundedRect(g, x, y, sw, sh, 4);
      g.stroke();
    },
  },
  {
    id: 'golden-hour',
    name: 'Hoàng hôn',
    nameEn: 'Golden Hour',
    emoji: '🌅',
    defaultFilterIndex: 2,
    defaultCaption: 'Golden Hour',
    defaultCaptionEn: 'Golden Hour',
    font: 'Pacifico',
    fontSize: 46,
    ink: '#fff4e6',
    sub: 'Nắng chiều dịu êm',
    subEn: 'Chasing warm sunlight',
    subFont: 'italic 500 24px "Cormorant Garamond",serif',
    subColor: '#fde68a',
    radius: 14,
    stickers: ['🌅', '✨', '🧡', '🥂', '🌼', '☀️'],
    ambientFx: ['✦', '·', '☀️'],
    ui: {
      bg: '#241418',
      panel: '#361d22',
      ink: '#fff7ed',
      muted: '#e7bfb0',
      line: '#5c3138',
      acc: '#fbbf24',
      accink: '#241418',
      on: '#fde68a',
      glow: 'rgba(251,191,36,0.22)',
    },
    drawBackground: (g, { w, h }) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, '#f97316');
      gr.addColorStop(0.45, '#be185d');
      gr.addColorStop(1, '#3b0764');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      drawGrain(g, w, h, 0.35);
      const rg = g.createRadialGradient(w / 2, 60, 10, w / 2, 60, w * 0.7);
      rg.addColorStop(0, 'rgba(254,240,138,0.65)');
      rg.addColorStop(1, 'rgba(254,240,138,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, w, h);
    },
    drawBorder: (g, x, y, { sw, sh }) => {
      g.strokeStyle = 'rgba(255,247,237,0.88)';
      g.lineWidth = 6;
      drawRoundedRect(g, x, y, sw, sh, 14);
      g.stroke();
    },
  },
];

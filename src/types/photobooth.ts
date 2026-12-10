export type Language = 'vi' | 'en';

export type CountdownSeconds = 0 | 3 | 5;

export type StickerLevel = 0 | 1 | 2;

export interface ThemeUiPalette {
  bg: string;
  panel: string;
  ink: string;
  muted: string;
  line: string;
  acc: string;
  accink: string;
  on: string;
  glow: string;
}

export interface CanvasMetrics {
  w: number;
  h: number;
  sw: number;
  sh: number;
}

export interface PhotoboothTheme {
  id: string;
  name: string;
  nameEn: string;
  emoji: string;
  defaultFilterIndex: number;
  defaultCaption: string;
  defaultCaptionEn: string;
  font: string;
  fontWeight?: string;
  fontSize?: number;
  uppercase?: boolean;
  goldText?: boolean;
  pre?: string;
  noDate?: boolean;
  ink: string;
  sub?: string;
  subEn?: string;
  subFont?: string;
  subColor?: string;
  radius: number;
  stickers: string[];
  ambientFx: string[];
  glowText?: boolean;
  headerHeight?: number;
  ui: ThemeUiPalette;
  drawBackground: (g: CanvasRenderingContext2D, m: CanvasMetrics) => void;
  drawArt?: (g: CanvasRenderingContext2D, m: CanvasMetrics) => void;
  drawBorder: (g: CanvasRenderingContext2D, x: number, y: number, m: CanvasMetrics) => void;
  drawDeco?: (
    g: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    slotIndex: number,
  ) => void;
  drawFoot?: (g: CanvasRenderingContext2D, m: CanvasMetrics) => void;
}

export interface FilterParams {
  b: number;
  c: number;
  s: number;
  lift?: number;
  t?: [number, number, number];
  g?: number;
  v?: number;
  split?: number;
}

export interface FilterPreset {
  id: string;
  name: string;
  nameEn: string;
  swatch: string;
  cssPreview: string;
  params: FilterParams;
}

export interface SlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
  shotIndex: number;
}

export interface LayoutConfig {
  id: string;
  name: string;
  nameEn: string;
  slots: SlotRect[];
  shotCount: number;
  width: number;
  height: number;
}

export interface ShotEntry {
  id: string;
  raw: HTMLCanvasElement;
  filteredCache: Record<number, HTMLCanvasElement>;
}

export interface SavedStrip {
  id: string;
  dataUrl: string;
  themeName: string;
  layoutName: string;
  caption: string;
  createdAt: number;
  width: number;
  height: number;
}

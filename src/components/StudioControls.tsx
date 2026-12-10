import { Shuffle } from 'lucide-react';
import { FILTERS, LAYOUT_OPTIONS } from '../data/themes';
import type { Language, PhotoboothTheme, StickerLevel } from '../types/photobooth';

interface StudioControlsProps {
  theme: PhotoboothTheme;
  layoutIndex: number;
  filterIndex: number;
  stickerLevel: StickerLevel;
  caption: string;
  showDate: boolean;
  artOn: boolean;
  lang: Language;
  onSelectLayout: (index: number) => void;
  onSelectFilter: (index: number) => void;
  onSelectStickerLevel: (level: StickerLevel) => void;
  onShuffleStickers: () => void;
  onCaptionChange: (value: string) => void;
  onToggleDate: () => void;
  onToggleArt: (value: boolean) => void;
}

export function StudioControls({
  theme,
  layoutIndex,
  filterIndex,
  stickerLevel,
  caption,
  showDate,
  artOn,
  lang,
  onSelectLayout,
  onSelectFilter,
  onSelectStickerLevel,
  onShuffleStickers,
  onCaptionChange,
  onToggleDate,
  onToggleArt,
}: StudioControlsProps) {
  const t =
    lang === 'en'
      ? {
          artLabel: 'Holiday Header Art',
          on: 'On',
          off: 'Off',
          layoutLabel: 'Frame Layout',
          filterLabel: 'Color Filter',
          captionLabel: 'Footer Caption',
          captionPlaceholder: theme.defaultCaptionEn,
          stickerLabel: 'Stickers & Accents',
          shuffle: 'Shuffle',
          dateStamp: 'Date Stamp',
          levels: [
            { label: 'Rich', value: 2 as StickerLevel },
            { label: 'Balanced', value: 1 as StickerLevel },
            { label: 'Off', value: 0 as StickerLevel },
          ],
        }
      : {
          artLabel: 'Tranh nền Giáng sinh',
          on: 'Bật',
          off: 'Tắt',
          layoutLabel: 'Kiểu khung',
          filterLabel: 'Bộ lọc màu',
          captionLabel: 'Dòng chữ cuối dải ảnh',
          captionPlaceholder: theme.defaultCaption,
          stickerLabel: 'Sticker & Trang trí',
          shuffle: 'Đổi vị trí',
          dateStamp: 'In ngày chụp',
          levels: [
            { label: 'Nhiều', value: 2 as StickerLevel },
            { label: 'Vừa', value: 1 as StickerLevel },
            { label: 'Tắt', value: 0 as StickerLevel },
          ],
        };

  return (
    <div
      className="mt-5 grid gap-5 border-t pt-5"
      style={{ borderColor: 'var(--line)' }}
    >
      {/* Christmas Header Art Toggle */}
      {theme.drawArt && (
        <div>
          <h2 className="mb-2 text-xs font-semibold tracking-wide" style={{ color: 'var(--muted)' }}>
            {t.artLabel}
          </h2>
          <div className="flex flex-wrap gap-2">
            {[
              { label: t.on, value: true },
              { label: t.off, value: false },
            ].map((opt) => {
              const active = opt.value === artOn;
              return (
                <button
                  key={opt.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onToggleArt(opt.value)}
                  className="min-h-10 rounded-full border-2 px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
                  style={{
                    borderColor: active ? 'var(--on)' : 'var(--line)',
                    backgroundColor: active ? 'var(--on)' : 'transparent',
                    color: active ? '#111111' : 'var(--ink)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Layouts */}
      <div>
        <h2 className="mb-2 text-xs font-semibold tracking-wide" style={{ color: 'var(--muted)' }}>
          {t.layoutLabel}
        </h2>
        <div className="flex flex-wrap gap-2">
          {LAYOUT_OPTIONS.map((lay, index) => {
            const active = index === layoutIndex;
            return (
              <button
                key={lay.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectLayout(index)}
                className="min-h-10 rounded-full border-2 px-4 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
                style={{
                  borderColor: active ? 'var(--on)' : 'var(--line)',
                  backgroundColor: active ? 'var(--on)' : 'transparent',
                  color: active ? '#111111' : 'var(--ink)',
                }}
              >
                {lang === 'en' ? lay.nameEn : lay.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div>
        <h2 className="mb-2 text-xs font-semibold tracking-wide" style={{ color: 'var(--muted)' }}>
          {t.filterLabel}
        </h2>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f, index) => {
            const active = index === filterIndex;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectFilter(index)}
                className="inline-flex min-h-10 items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
                style={{
                  borderColor: active ? 'var(--on)' : 'var(--line)',
                  backgroundColor: active ? 'var(--on)' : 'transparent',
                  color: active ? '#111111' : 'var(--ink)',
                }}
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 rounded-full border border-black/20 shrink-0"
                  style={{ background: f.swatch }}
                />
                {lang === 'en' ? f.nameEn : f.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Caption & Stickers Row */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="strip-caption-input"
              className="text-xs font-semibold tracking-wide"
              style={{ color: 'var(--muted)' }}
            >
              {t.captionLabel}
            </label>
            <button
              type="button"
              aria-pressed={showDate}
              onClick={onToggleDate}
              className="text-xs font-medium underline-offset-4 hover:underline cursor-pointer"
              style={{ color: showDate ? 'var(--on)' : 'var(--muted)' }}
            >
              {t.dateStamp}: {showDate ? (lang === 'en' ? 'On' : 'Bật') : (lang === 'en' ? 'Off' : 'Tắt')}
            </button>
          </div>
          <input
            id="strip-caption-input"
            type="text"
            maxLength={28}
            value={caption}
            placeholder={t.captionPlaceholder}
            onChange={(e) => onCaptionChange(e.target.value)}
            className="min-h-10 w-full rounded-xl border-2 bg-black/25 px-3.5 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
            style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
          />
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs font-semibold tracking-wide" style={{ color: 'var(--muted)' }}>
              {t.stickerLabel}
            </h2>
            {theme.stickers.length > 0 && stickerLevel > 0 && (
              <button
                type="button"
                onClick={onShuffleStickers}
                className="inline-flex items-center gap-1 text-xs font-medium hover:underline cursor-pointer"
                style={{ color: 'var(--on)' }}
              >
                <Shuffle className="h-3 w-3" />
                {t.shuffle}
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {t.levels.map((lvl) => {
              const active = lvl.value === stickerLevel;
              return (
                <button
                  key={lvl.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelectStickerLevel(lvl.value)}
                  className="min-h-10 rounded-full border-2 px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
                  style={{
                    borderColor: active ? 'var(--on)' : 'var(--line)',
                    backgroundColor: active ? 'var(--on)' : 'transparent',
                    color: active ? '#111111' : 'var(--ink)',
                  }}
                >
                  {lvl.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

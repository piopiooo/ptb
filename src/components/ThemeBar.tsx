import type { Language, PhotoboothTheme } from '../types/photobooth';

interface ThemeBarProps {
  themes: PhotoboothTheme[];
  activeIndex: number;
  onSelect: (index: number) => void;
  lang: Language;
}

export function ThemeBar({ themes, activeIndex, onSelect, lang }: ThemeBarProps) {
  return (
    <div
      role="group"
      aria-label={lang === 'en' ? 'Photobooth themes' : 'Chủ đề khung ảnh'}
      className="theme-scroll flex gap-2.5 overflow-x-auto pb-2.5 pt-1"
    >
      {themes.map((t, index) => {
        const isActive = index === activeIndex;
        const label = lang === 'en' ? t.nameEn : t.name;
        return (
          <button
            key={t.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(index)}
            className="group relative flex-none min-w-[116px] rounded-2xl border-2 px-3.5 py-2.5 text-center transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
            style={{
              backgroundColor: 'var(--panel)',
              borderColor: isActive ? 'var(--on)' : 'var(--line)',
              color: 'var(--ink)',
              transform: isActive ? 'translateY(-2px)' : 'translateY(0)',
              boxShadow: isActive ? '0 10px 24px -6px var(--glow)' : 'none',
            }}
          >
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <span className="text-2xl leading-none" aria-hidden="true">
                {t.emoji}
              </span>
            </div>
            <span className="block text-sm font-semibold whitespace-nowrap shrink-0">
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

import { Download, Trash2, X } from 'lucide-react';
import type { Language, SavedStrip } from '../types/photobooth';

interface GalleryDrawerProps {
  open: boolean;
  strips: SavedStrip[];
  lang: Language;
  onClose: () => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export function GalleryDrawer({
  open,
  strips,
  lang,
  onClose,
  onDelete,
  onClearAll,
}: GalleryDrawerProps) {
  if (!open) return null;

  const t =
    lang === 'en'
      ? {
          title: 'Saved Strips',
          empty: 'No saved strips yet. Capture a strip and click “Save Strip”.',
          clearAll: 'Clear All',
          download: 'Download',
          delete: 'Delete',
          close: 'Close',
        }
      : {
          title: 'Tủ ảnh đã lưu',
          empty: 'Chưa có dải ảnh nào được lưu. Chụp xong hãy bấm “Lưu vào tủ”.',
          clearAll: 'Xóa tất cả',
          download: 'Tải về',
          delete: 'Xóa',
          close: 'Đóng',
        };

  const handleDownloadSaved = (item: SavedStrip) => {
    const a = document.createElement('a');
    a.href = item.dataUrl;
    a.download = `photobooth-${item.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l p-5 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg)',
          borderColor: 'var(--line)',
          color: 'var(--ink)',
        }}
      >
        <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--line)' }}>
          <h2 className="font-display text-lg font-bold">
            {t.title} ({strips.length})
          </h2>
          <div className="flex items-center gap-2">
            {strips.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="text-xs underline-offset-4 hover:underline cursor-pointer"
                style={{ color: 'var(--muted)' }}
              >
                {t.clearAll}
              </button>
            )}
            <button
              type="button"
              aria-label={t.close}
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer hover:bg-white/10"
              style={{ borderColor: 'var(--line)' }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto space-y-4 pr-1">
          {strips.length === 0 ? (
            <p className="py-12 text-center text-sm" style={{ color: 'var(--muted)' }}>
              {t.empty}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {strips.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col rounded-2xl border p-2.5"
                  style={{
                    backgroundColor: 'var(--panel)',
                    borderColor: 'var(--line)',
                  }}
                >
                  <div className="mb-2 flex h-56 items-center justify-center overflow-hidden rounded-lg bg-black/30">
                    <img
                      src={item.dataUrl}
                      alt={item.caption || item.themeName}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="mb-2 min-w-0">
                    <p className="truncate text-xs font-semibold">{item.themeName}</p>
                    <p className="truncate text-[11px]" style={{ color: 'var(--muted)' }}>
                      {item.layoutName} ·{' '}
                      {new Date(item.createdAt).toLocaleTimeString(
                        lang === 'en' ? 'en-US' : 'vi-VN',
                        { hour: '2-digit', minute: '2-digit' },
                      )}
                    </p>
                  </div>
                  <div className="mt-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDownloadSaved(item)}
                      className="flex flex-1 min-h-8 items-center justify-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold cursor-pointer"
                      style={{ backgroundColor: 'var(--acc)', color: 'var(--accink)' }}
                    >
                      <Download className="h-3 w-3" />
                      {t.download}
                    </button>
                    <button
                      type="button"
                      aria-label={t.delete}
                      onClick={() => onDelete(item.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer hover:bg-white/10"
                      style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

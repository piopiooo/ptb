import { useState, type DragEvent, type MouseEvent, type RefObject } from 'react';
import { BookmarkPlus, Check, Copy, Download, Maximize2, X } from 'lucide-react';
import type { Language, LayoutConfig } from '../types/photobooth';

interface StripPreviewProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  layout: LayoutConfig;
  streamActive: boolean;
  isBusy: boolean;
  isComplete: boolean;
  hasAnyShot: boolean;
  lang: Language;
  onRetakeSlot: (shotIndex: number) => void;
  onDropFiles: (files: FileList) => void;
  onDownload: () => void;
  onCopy: () => Promise<boolean>;
  onSaveToGallery: () => void;
}

export function StripPreview({
  canvasRef,
  layout,
  streamActive,
  isBusy,
  isComplete,
  hasAnyShot,
  lang,
  onRetakeSlot,
  onDropFiles,
  onDownload,
  onCopy,
  onSaveToGallery,
}: StripPreviewProps) {
  const [modalImage, setModalImage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleCanvasClick = (e: MouseEvent<HTMLCanvasElement>) => {
    if (!streamActive || isBusy || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * layout.width) / rect.width;
    const y = ((e.clientY - rect.top) * layout.height) / rect.height;

    for (const slot of layout.slots) {
      if (x >= slot.x && x <= slot.x + slot.w && y >= slot.y && y <= slot.y + slot.h) {
        onRetakeSlot(slot.shotIndex);
        return;
      }
    }
  };

  const handleOpenPreview = () => {
    if (!canvasRef.current) return;
    setModalImage(canvasRef.current.toDataURL('image/png'));
  };

  const handleCopyClick = async () => {
    const ok = await onCopy();
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      handleOpenPreview();
    }
  };

  const handleSaveGalleryClick = () => {
    onSaveToGallery();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onDropFiles(e.dataTransfer.files);
    }
  };

  const t =
    lang === 'en'
      ? {
          hintCam: 'Click any photo frame on the strip to retake that shot.',
          hintDrop: 'Turn on camera or drop photos onto the strip.',
          download: 'Download PNG',
          copy: copied ? 'Copied' : 'Copy',
          saveGallery: savedNotice ? 'Saved' : 'Save Strip',
          preview: 'Expand View',
          modalHelp: 'Press and hold (mobile) or right-click (desktop) to save image.',
          close: 'Close',
        }
      : {
          hintCam: 'Bấm vào một ô ảnh bất kỳ trên dải để chụp lại riêng tấm đó.',
          hintDrop: 'Bật camera hoặc kéo thả ảnh trực tiếp vào khung dải ảnh.',
          download: 'Tải ảnh PNG',
          copy: copied ? 'Đã chép' : 'Sao chép',
          saveGallery: savedNotice ? 'Đã lưu' : 'Lưu vào tủ',
          preview: 'Xem ảnh lớn',
          modalHelp: 'Bấm giữ vào ảnh (điện thoại) hoặc chuột phải (máy tính) để lưu.',
          close: 'Đóng',
        };

  return (
    <section
      aria-label={lang === 'en' ? 'Photo Strip Preview' : 'Dải ảnh'}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="rounded-3xl border-2 p-4 text-center transition-colors"
      style={{
        backgroundColor: 'var(--panel)',
        borderColor: isDragging ? 'var(--on)' : 'var(--line)',
      }}
    >
      <div className="relative mx-auto w-full">
        <canvas
          ref={canvasRef}
          onClick={handleCanvasClick}
          className={`block h-auto w-full rounded-lg shadow-lg ${
            streamActive && !isBusy ? 'cursor-pointer' : 'cursor-default'
          }`}
        />
      </div>

      <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
        {streamActive ? t.hintCam : t.hintDrop}
      </p>

      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          disabled={!isComplete}
          onClick={onDownload}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-5 py-2 text-sm font-semibold transition-transform active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
          style={{ backgroundColor: 'var(--acc)', color: 'var(--accink)' }}
        >
          <Download className="h-4 w-4" />
          {t.download}
        </button>

        <button
          type="button"
          disabled={!isComplete}
          onClick={handleCopyClick}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
          style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {t.copy}
        </button>

        <button
          type="button"
          disabled={!hasAnyShot}
          onClick={handleSaveGalleryClick}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-3.5 py-2 text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
          style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
        >
          {savedNotice ? <Check className="h-4 w-4" /> : <BookmarkPlus className="h-4 w-4" />}
          {t.saveGallery}
        </button>
      </div>

      {hasAnyShot && (
        <button
          type="button"
          onClick={handleOpenPreview}
          className="mt-2 inline-flex items-center gap-1 text-xs underline-offset-4 hover:underline cursor-pointer"
          style={{ color: 'var(--muted)' }}
        >
          <Maximize2 className="h-3 w-3" />
          {t.preview}
        </button>
      )}

      {/* Fullscreen Lightbox Modal */}
      {modalImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'en' ? 'Your photo strip' : 'Ảnh của bạn'}
          onClick={() => setModalImage(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-black/90 p-5"
        >
          <button
            type="button"
            aria-label={t.close}
            onClick={() => setModalImage(null)}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={modalImage}
            alt="Photobooth strip"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[78vh] max-w-full rounded-lg shadow-2xl"
          />
          <p className="text-center text-sm text-white/85">{t.modalHelp}</p>
        </div>
      )}
    </section>
  );
}

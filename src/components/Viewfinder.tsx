import type { ChangeEvent, RefObject } from 'react';
import {
  Camera,
  CameraOff,
  FlipHorizontal2,
  Grid3x3,
  ImagePlus,
  RotateCcw,
  Timer,
} from 'lucide-react';
import type { CountdownSeconds, FilterPreset, Language } from '../types/photobooth';

interface ViewfinderProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  streamActive: boolean;
  cameraError: string | null;
  isBusy: boolean;
  countdownValue: number | null;
  flashTrigger: number;
  activeFilter: FilterPreset;
  mirror: boolean;
  showGrid: boolean;
  countdownSeconds: CountdownSeconds;
  shotCount: number;
  filledCount: number;
  devices: MediaDeviceInfo[];
  selectedDeviceId: string;
  lang: Language;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onSelectDevice: (deviceId: string) => void;
  onToggleMirror: () => void;
  onToggleGrid: () => void;
  onCycleCountdown: () => void;
  onShootAll: () => void;
  onReset: () => void;
  onFilesSelected: (files: FileList) => void;
}

export function Viewfinder({
  videoRef,
  streamActive,
  cameraError,
  isBusy,
  countdownValue,
  flashTrigger,
  activeFilter,
  mirror,
  showGrid,
  countdownSeconds,
  shotCount,
  filledCount,
  devices,
  selectedDeviceId,
  lang,
  onStartCamera,
  onStopCamera,
  onSelectDevice,
  onToggleMirror,
  onToggleGrid,
  onCycleCountdown,
  onShootAll,
  onReset,
  onFilesSelected,
}: ViewfinderProps) {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelected(e.target.files);
    }
    e.target.value = '';
  };

  const t =
    lang === 'en'
      ? {
          startCam: 'Start Camera',
          stopCam: 'Stop Camera',
          shootAll: `Capture ${shotCount} Shots`,
          capturing: 'Capturing…',
          reset: 'Clear All',
          upload: 'Upload Photos',
          prompt: 'Turn on your camera or upload photos to begin.',
          mirror: 'Mirror',
          grid: 'Grid',
          timer: countdownSeconds === 0 ? 'Instant' : `${countdownSeconds}s`,
        }
      : {
          startCam: 'Bật camera',
          stopCam: 'Tắt camera',
          shootAll: `Chụp ${shotCount} tấm`,
          capturing: 'Đang chụp…',
          reset: 'Xóa hết',
          upload: 'Chọn ảnh từ máy',
          prompt: 'Bấm “Bật camera” hoặc chọn ảnh từ máy để bắt đầu.',
          mirror: 'Lật gương',
          grid: 'Lưới 3×3',
          timer: countdownSeconds === 0 ? 'Chụp ngay' : `${countdownSeconds} giây`,
        };

  return (
    <div className="space-y-3.5">
      {/* Live Camera Viewport */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#07070f] border border-white/10">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className="h-full w-full object-cover transition-[filter] duration-200"
          style={{
            transform: mirror ? 'scaleX(-1)' : 'none',
            filter: activeFilter.cssPreview,
          }}
        />

        {/* Subtle Rule-of-Thirds Composition Grid */}
        {streamActive && showGrid && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
          >
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="border border-white/20" />
            ))}
          </div>
        )}

        {/* Live Filter Indicator Label (unboxed typographic scrim) */}
        {streamActive && (
          <div className="pointer-events-none absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs font-medium text-white/90 drop-shadow">
            <span>{lang === 'en' ? activeFilter.nameEn : activeFilter.name}</span>
            <span className="tabular-nums">
              {filledCount}/{shotCount}
            </span>
          </div>
        )}

        {/* Empty / Error Camera Overlay */}
        {!streamActive && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center bg-black/55">
            <div
              className="flex h-14 w-14 items-center justify-center rounded-2xl border"
              style={{
                borderColor: 'var(--line)',
                backgroundColor: 'var(--panel)',
                color: 'var(--on)',
              }}
            >
              <Camera className="h-7 w-7" />
            </div>
            <p className="max-w-sm text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
              {cameraError ?? t.prompt}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onStartCamera}
                className="inline-flex min-h-10 items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
                style={{ backgroundColor: 'var(--acc)', color: 'var(--accink)' }}
              >
                <Camera className="h-4 w-4" />
                {t.startCam}
              </button>
              <label
                htmlFor="booth-file-overlay"
                className="inline-flex min-h-10 items-center gap-2 rounded-full border-2 px-5 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 hover:bg-white/10"
                style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
              >
                <ImagePlus className="h-4 w-4" />
                {t.upload}
              </label>
              <input
                id="booth-file-overlay"
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="sr-only"
              />
            </div>
          </div>
        )}

        {/* Countdown Overlay */}
        {countdownValue !== null && (
          <div
            aria-live="assertive"
            className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/25"
          >
            <span
              key={countdownValue}
              className="font-display text-[8.5rem] font-extrabold leading-none text-white select-none"
              style={{
                textShadow: '0 0 36px var(--acc), 0 6px 28px rgba(0,0,0,0.65)',
              }}
            >
              {countdownValue}
            </span>
          </div>
        )}

        {/* Shutter Flash Overlay */}
        <div
          key={flashTrigger}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-white transition-opacity duration-300 ${
            flashTrigger > 0 ? 'opacity-0 animate-[flashFade_380ms_ease-out]' : 'opacity-0'
          }`}
        />
      </div>

      {/* Primary Action & Camera Utility Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {!streamActive ? (
            <button
              type="button"
              onClick={onStartCamera}
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
              style={{ backgroundColor: 'var(--acc)', color: 'var(--accink)' }}
            >
              <Camera className="h-4 w-4" />
              {t.startCam}
            </button>
          ) : (
            <button
              type="button"
              disabled={isBusy}
              onClick={onShootAll}
              className="inline-flex min-h-10 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition-transform active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
              style={{ backgroundColor: 'var(--acc)', color: 'var(--accink)' }}
            >
              <Camera className="h-4 w-4" />
              {isBusy ? t.capturing : t.shootAll}
            </button>
          )}

          <button
            type="button"
            disabled={isBusy || filledCount === 0}
            onClick={onReset}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
            style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
          >
            <RotateCcw className="h-4 w-4" />
            {t.reset}
          </button>

          <label
            htmlFor="booth-file-bar"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 hover:bg-white/5"
            style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
          >
            <ImagePlus className="h-4 w-4" />
            {t.upload}
          </label>
          <input
            id="booth-file-bar"
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="sr-only"
          />
        </div>

        {/* Viewfinder Quick Toggles */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-pressed={mirror}
            onClick={onToggleMirror}
            title={t.mirror}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
            style={{
              borderColor: mirror ? 'var(--on)' : 'var(--line)',
              backgroundColor: mirror ? 'var(--on)' : 'transparent',
              color: mirror ? '#111' : 'var(--ink)',
            }}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            {t.mirror}
          </button>

          <button
            type="button"
            aria-pressed={showGrid}
            onClick={onToggleGrid}
            title={t.grid}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
            style={{
              borderColor: showGrid ? 'var(--on)' : 'var(--line)',
              backgroundColor: showGrid ? 'var(--on)' : 'transparent',
              color: showGrid ? '#111' : 'var(--ink)',
            }}
          >
            <Grid3x3 className="h-3.5 w-3.5" />
            {t.grid}
          </button>

          <button
            type="button"
            onClick={onCycleCountdown}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
            style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
          >
            <Timer className="h-3.5 w-3.5" />
            {t.timer}
          </button>

          {streamActive && (
            <button
              type="button"
              disabled={isBusy}
              onClick={onStopCamera}
              title={t.stopCam}
              aria-label={t.stopCam}
              className="inline-flex min-h-10 items-center justify-center rounded-full border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
              style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
            >
              <CameraOff className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Multi-Camera Device Selector (shown only when >1 camera is available) */}
      {devices.length > 1 && (
        <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--muted)' }}>
          <label htmlFor="camera-device-select" className="whitespace-nowrap shrink-0">
            {lang === 'en' ? 'Camera:' : 'Thiết bị:'}
          </label>
          <select
            id="camera-device-select"
            value={selectedDeviceId}
            onChange={(e) => onSelectDevice(e.target.value)}
            disabled={isBusy}
            className="max-w-xs rounded-lg border px-2.5 py-1.5 text-xs bg-black/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
            style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
          >
            {devices.map((d, idx) => (
              <option key={d.deviceId} value={d.deviceId} className="bg-zinc-900 text-white">
                {d.label || `Camera ${idx + 1}`}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}

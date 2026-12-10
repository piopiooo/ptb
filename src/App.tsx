import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { FolderHeart, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { AmbientCanvas } from './components/AmbientCanvas';
import { GalleryDrawer } from './components/GalleryDrawer';
import { StripPreview } from './components/StripPreview';
import { StudioControls } from './components/StudioControls';
import { ThemeBar } from './components/ThemeBar';
import { Viewfinder } from './components/Viewfinder';
import { buildLayout, FILTERS, PHOTO_H, PHOTO_W, THEMES } from './data/themes';
import type {
  CountdownSeconds,
  Language,
  SavedStrip,
  ShotEntry,
  StickerLevel,
} from './types/photobooth';
import {
  copyCanvasToClipboard,
  downloadCanvasAsPng,
  drawPhotoStrip,
  grabFrameToCanvas,
} from './utils/canvasEngine';
import { playCompleteChime, playCountdownTick, playShutterSound } from './utils/soundFx';

const GALLERY_STORAGE_KEY = 'atelier_photobooth_gallery_v1';
const PREFS_STORAGE_KEY = 'atelier_photobooth_prefs_v1';

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(PREFS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { lang?: Language };
        if (parsed.lang === 'en' || parsed.lang === 'vi') return parsed.lang;
      }
    } catch {
      // ignore storage errors
    }
    return 'vi';
  });

  const [themeIndex, setThemeIndex] = useState(0);
  const [layoutIndex, setLayoutIndex] = useState(0);
  const [filterIndex, setFilterIndex] = useState(THEMES[0].defaultFilterIndex);
  const [stickerLevel, setStickerLevel] = useState<StickerLevel>(2);
  const [stickerSeed, setStickerSeed] = useState(0);
  const [caption, setCaption] = useState(THEMES[0].defaultCaption);
  const [captionEdited, setCaptionEdited] = useState(false);
  const [showDate, setShowDate] = useState(true);
  const [artOn, setArtOn] = useState(true);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [ambientEnabled, setAmbientEnabled] = useState(true);
  const [mirror, setMirror] = useState(true);
  const [showGrid, setShowGrid] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState<CountdownSeconds>(3);

  const [shots, setShots] = useState<(ShotEntry | null)[]>([]);
  const [streamActive, setStreamActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');

  const [isBusy, setIsBusy] = useState(false);
  const [countdownValue, setCountdownValue] = useState<number | null>(null);
  const [flashTrigger, setFlashTrigger] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [fontsLoadedTick, setFontsLoadedTick] = useState(0);

  const [galleryOpen, setGalleryOpen] = useState(false);
  const [savedStrips, setSavedStrips] = useState<SavedStrip[]>(() => {
    try {
      const raw = localStorage.getItem(GALLERY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedStrip[]) : [];
    } catch {
      return [];
    }
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const stripCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const abortShootRef = useRef(false);

  const theme = THEMES[themeIndex];
  const topPadding = theme.drawArt && artOn ? (theme.headerHeight ?? 330) : 96;
  const layout = useMemo(
    () => buildLayout(layoutIndex, topPadding),
    [layoutIndex, topPadding],
  );
  const activeFilter = FILTERS[filterIndex] ?? FILTERS[0];

  const filledCount = useMemo(() => {
    let count = 0;
    for (let i = 0; i < layout.shotCount; i++) {
      if (shots[i]) count++;
    }
    return count;
  }, [shots, layout.shotCount]);

  const isComplete = filledCount >= layout.shotCount;
  const hasAnyShot = filledCount > 0;

  // Sync CSS theme variables on :root
  useEffect(() => {
    const root = document.documentElement.style;
    for (const [key, value] of Object.entries(theme.ui)) {
      root.setProperty(`--${key}`, value);
    }
    document.body.style.backgroundColor = theme.ui.bg;
  }, [theme]);

  // Save lightweight language preference
  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify({ lang }));
    } catch {
      // ignore
    }
  }, [lang]);

  // Save strip gallery to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(savedStrips));
    } catch {
      // ignore quota limits
    }
  }, [savedStrips]);

  // Preload all expressive strip canvas fonts cleanly
  useEffect(() => {
    if (!document.fonts) return;
    const fontList = [
      '46px Pacifico',
      '46px Lobster',
      '800 46px "Baloo 2"',
      'italic 700 46px "Playfair Display"',
      '22px "Be Vietnam Pro"',
      'italic 600 40px "Cormorant Garamond"',
      '66px "Great Vibes"',
    ];
    Promise.all(fontList.map((f) => document.fonts.load(f, 'Chúc mừng ăâêôơư'))).then(() => {
      setFontsLoadedTick((t) => t + 1);
    });
  }, []);

  // Re-render photo strip canvas whenever state changes
  useEffect(() => {
    const canvas = stripCanvasRef.current;
    if (!canvas) return;
    drawPhotoStrip({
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
    });
  }, [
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
    fontsLoadedTick,
  ]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      abortShootRef.current = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }
    };
  }, []);

  const stopCamera = useCallback(() => {
    abortShootRef.current = true;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStreamActive(false);
  }, []);

  const startCamera = useCallback(
    async (deviceId?: string) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          lang === 'en'
            ? 'Your browser does not support camera capture. Please upload photos instead.'
            : 'Trình duyệt không hỗ trợ camera. Hãy dùng “Chọn ảnh từ máy”.',
        );
        return;
      }

      if (streamRef.current) {
        streamRef.current.getTracks().forEach((tr) => tr.stop());
      }

      try {
        setCameraError(null);
        const videoConstraints: MediaTrackConstraints = deviceId
          ? { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 960 } }
          : { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } };

        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setStreamActive(true);

        const enumerated = await navigator.mediaDevices.enumerateDevices();
        const cams = enumerated.filter((d) => d.kind === 'videoinput');
        setDevices(cams);
        const activeTrack = stream.getVideoTracks()[0];
        const activeId = activeTrack?.getSettings()?.deviceId ?? '';
        if (activeId) setSelectedDeviceId(activeId);
      } catch {
        setStreamActive(false);
        setCameraError(
          lang === 'en'
            ? 'Camera access was denied or unavailable. Grant permission or upload photos.'
            : 'Không mở được camera. Hãy cấp quyền truy cập camera hoặc chọn ảnh từ máy.',
        );
      }
    },
    [lang],
  );

  const captureSequence = useCallback(
    async (indices: number[], clearExisting: boolean) => {
      if (isBusy || !streamActive || !videoRef.current) return;
      abortShootRef.current = false;
      setIsBusy(true);

      if (clearExisting) {
        setShots([]);
      }

      for (let k = 0; k < indices.length; k++) {
        if (abortShootRef.current || !videoRef.current) break;

        if (countdownSeconds > 0) {
          for (let sec: number = countdownSeconds; sec > 0; sec--) {
            if (abortShootRef.current) break;
            setCountdownValue(sec);
            if (soundEnabled) playCountdownTick(sec === 1);
            await wait(950);
          }
          setCountdownValue(null);
        }

        if (abortShootRef.current || !videoRef.current) break;

        setFlashTrigger((n) => n + 1);
        if (soundEnabled) playShutterSound();

        const video = videoRef.current;
        const capturedCanvas = grabFrameToCanvas(
          video,
          video.videoWidth || PHOTO_W,
          video.videoHeight || PHOTO_H,
          mirror,
        );

        const shotIndex = indices[k];
        const newEntry: ShotEntry = {
          id: `${Date.now()}-${shotIndex}`,
          raw: capturedCanvas,
          filteredCache: {},
        };

        setShots((prev) => {
          const next = [...prev];
          next[shotIndex] = newEntry;
          return next;
        });

        setStatusMessage(
          lang === 'en' ? `Captured shot ${shotIndex + 1}` : `Đã chụp tấm ${shotIndex + 1}`,
        );

        if (k < indices.length - 1) {
          await wait(650);
        }
      }

      if (!abortShootRef.current && soundEnabled && indices.length > 1) {
        playCompleteChime();
      }
      setCountdownValue(null);
      setIsBusy(false);
    },
    [isBusy, streamActive, countdownSeconds, soundEnabled, mirror, lang],
  );

  const handleShootAll = () => {
    const indices = Array.from({ length: layout.shotCount }, (_, i) => i);
    captureSequence(indices, true);
  };

  const handleRetakeSlot = (slotIndex: number) => {
    captureSequence([slotIndex], false);
  };

  const handleFilesSelected = (fileList: FileList) => {
    const files = Array.from(fileList).slice(0, layout.shotCount);
    if (files.length === 0) return;

    Promise.all(
      files.map(
        (file) =>
          new Promise<ShotEntry | null>((resolve) => {
            const img = new Image();
            const objUrl = URL.createObjectURL(file);
            img.onload = () => {
              const canvas = grabFrameToCanvas(img, img.naturalWidth, img.naturalHeight, false);
              URL.revokeObjectURL(objUrl);
              resolve({
                id: `${Date.now()}-${Math.random()}`,
                raw: canvas,
                filteredCache: {},
              });
            };
            img.onerror = () => {
              URL.revokeObjectURL(objUrl);
              resolve(null);
            };
            img.src = objUrl;
          }),
      ),
    ).then((loaded) => {
      const valid = loaded.filter((x): x is ShotEntry => x !== null);
      if (valid.length === 0) return;
      const next: (ShotEntry | null)[] = [];
      for (let i = 0; i < layout.shotCount; i++) {
        next[i] = valid[Math.min(i, valid.length - 1)];
      }
      setShots(next);
    });
  };

  const handleSelectTheme = (index: number) => {
    setThemeIndex(index);
    const nextTheme = THEMES[index];
    setFilterIndex(nextTheme.defaultFilterIndex);
    if (!captionEdited) {
      setCaption(lang === 'en' ? nextTheme.defaultCaptionEn : nextTheme.defaultCaption);
    }
  };

  const handleToggleLanguage = () => {
    const nextLang: Language = lang === 'vi' ? 'en' : 'vi';
    setLang(nextLang);
    if (!captionEdited) {
      setCaption(nextLang === 'en' ? theme.defaultCaptionEn : theme.defaultCaption);
    }
  };

  const handleCycleCountdown = () => {
    setCountdownSeconds((prev) => (prev === 3 ? 5 : prev === 5 ? 0 : 3));
  };

  const handleDownload = () => {
    if (!stripCanvasRef.current) return;
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCanvasAsPng(stripCanvasRef.current, `photobooth-${theme.id}-${stamp}.png`);
  };

  const handleCopy = async (): Promise<boolean> => {
    if (!stripCanvasRef.current) return false;
    try {
      return await copyCanvasToClipboard(stripCanvasRef.current);
    } catch {
      return false;
    }
  };

  const handleSaveToGallery = () => {
    if (!stripCanvasRef.current) return;
    const dataUrl = stripCanvasRef.current.toDataURL('image/png', 0.92);
    const item: SavedStrip = {
      id: `${Date.now()}`,
      dataUrl,
      themeName: lang === 'en' ? theme.nameEn : theme.name,
      layoutName: lang === 'en' ? layout.nameEn : layout.name,
      caption: caption || (lang === 'en' ? theme.defaultCaptionEn : theme.defaultCaption),
      createdAt: Date.now(),
      width: layout.width,
      height: layout.height,
    };
    setSavedStrips((prev) => [item, ...prev].slice(0, 12));
  };

  const stripColumnWidth = Math.round(320 + (layout.width - 600) * 0.25);

  return (
    <div className="relative min-h-screen">
      <AmbientCanvas theme={theme} enabled={ambientEnabled} />

      {/* Clean 3-Zone Studio Top Bar */}
      <header
        className="relative z-10 border-b"
        style={{ borderColor: 'var(--line)' }}
      >
        <div className="mx-auto flex max-w-[1220px] items-center justify-between gap-6 px-5 py-3.5">
          <a
            href="#top"
            className="font-display text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0"
            style={{ color: 'var(--on)' }}
          >
            Photobooth
          </a>

          <p
            className="hidden md:block text-sm truncate"
            style={{ color: 'var(--muted)' }}
          >
            {lang === 'en'
              ? 'Choose a theme, capture your moments, export crisp photo strips.'
              : 'Chọn chủ đề, chụp liên tiếp, tải dải ảnh sắc nét.'}
          </p>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="min-h-9 rounded-full border px-3 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
              style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
            >
              {lang === 'vi' ? 'VI / EN' : 'EN / VI'}
            </button>

            <button
              type="button"
              aria-pressed={soundEnabled}
              aria-label={lang === 'en' ? 'Toggle shutter sound' : 'Bật/tắt âm thanh'}
              onClick={() => setSoundEnabled((s) => !s)}
              className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
              style={{
                borderColor: soundEnabled ? 'var(--on)' : 'var(--line)',
                color: soundEnabled ? 'var(--on)' : 'var(--muted)',
              }}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>

            <button
              type="button"
              aria-pressed={ambientEnabled}
              aria-label={lang === 'en' ? 'Toggle ambient particles' : 'Bật/tắt hiệu ứng nền'}
              onClick={() => setAmbientEnabled((a) => !a)}
              className="flex h-9 w-9 items-center justify-center rounded-full border transition-colors cursor-pointer hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
              style={{
                borderColor: ambientEnabled ? 'var(--on)' : 'var(--line)',
                color: ambientEnabled ? 'var(--on)' : 'var(--muted)',
              }}
            >
              <Sparkles className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setGalleryOpen(true)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-transform active:scale-95 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--on)]"
              style={{ backgroundColor: 'var(--acc)', color: 'var(--accink)' }}
            >
              <FolderHeart className="h-3.5 w-3.5" />
              {lang === 'en' ? 'Gallery' : 'Tủ ảnh'}
              {savedStrips.length > 0 && (
                <span className="tabular-nums">({savedStrips.length})</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <div id="top" className="relative z-10 mx-auto max-w-[1220px] px-5 pb-14 pt-5">
        <ThemeBar
          themes={THEMES}
          activeIndex={themeIndex}
          onSelect={handleSelectTheme}
          lang={lang}
        />

        <main
          className="mt-4 grid items-start gap-6 lg:grid-cols-[1fr_var(--strip-col)]"
          style={{ '--strip-col': `${stripColumnWidth}px` } as CSSProperties}
        >
          {/* Camera & Controls Panel */}
          <section
            aria-label={lang === 'en' ? 'Camera Studio' : 'Máy chụp'}
            className="rounded-3xl border-2 p-4 sm:p-5"
            style={{ backgroundColor: 'var(--panel)', borderColor: 'var(--line)' }}
          >
            <Viewfinder
              videoRef={videoRef}
              streamActive={streamActive}
              cameraError={cameraError}
              isBusy={isBusy}
              countdownValue={countdownValue}
              flashTrigger={flashTrigger}
              activeFilter={activeFilter}
              mirror={mirror}
              showGrid={showGrid}
              countdownSeconds={countdownSeconds}
              shotCount={layout.shotCount}
              filledCount={filledCount}
              devices={devices}
              selectedDeviceId={selectedDeviceId}
              lang={lang}
              onStartCamera={() => startCamera()}
              onStopCamera={stopCamera}
              onSelectDevice={(id) => startCamera(id)}
              onToggleMirror={() => setMirror((m) => !m)}
              onToggleGrid={() => setShowGrid((g) => !g)}
              onCycleCountdown={handleCycleCountdown}
              onShootAll={handleShootAll}
              onReset={() => setShots([])}
              onFilesSelected={handleFilesSelected}
            />

            <StudioControls
              theme={theme}
              layoutIndex={layoutIndex}
              filterIndex={filterIndex}
              stickerLevel={stickerLevel}
              caption={caption}
              showDate={showDate}
              artOn={artOn}
              lang={lang}
              onSelectLayout={(idx) => setLayoutIndex(idx)}
              onSelectFilter={(idx) => setFilterIndex(idx)}
              onSelectStickerLevel={(lvl) => setStickerLevel(lvl)}
              onShuffleStickers={() => setStickerSeed((s) => s + 1)}
              onCaptionChange={(val) => {
                setCaptionEdited(true);
                setCaption(val);
              }}
              onToggleDate={() => setShowDate((d) => !d)}
              onToggleArt={(val) => setArtOn(val)}
            />
          </section>

          {/* Live Strip Output Panel */}
          <StripPreview
            canvasRef={stripCanvasRef}
            layout={layout}
            streamActive={streamActive}
            isBusy={isBusy}
            isComplete={isComplete}
            hasAnyShot={hasAnyShot}
            lang={lang}
            onRetakeSlot={handleRetakeSlot}
            onDropFiles={handleFilesSelected}
            onDownload={handleDownload}
            onCopy={handleCopy}
            onSaveToGallery={handleSaveToGallery}
          />
        </main>
      </div>

      <div className="sr-only" aria-live="polite">
        {statusMessage}
      </div>

      <GalleryDrawer
        open={galleryOpen}
        strips={savedStrips}
        lang={lang}
        onClose={() => setGalleryOpen(false)}
        onDelete={(id) => setSavedStrips((prev) => prev.filter((s) => s.id !== id))}
        onClearAll={() => setSavedStrips([])}
      />
    </div>
  );
}

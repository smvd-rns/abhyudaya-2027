import { useEffect, useRef, useState } from 'react';
import {
  Html5Qrcode,
  Html5QrcodeSupportedFormats,
  type CameraDevice,
} from 'html5-qrcode';
import {
  Camera,
  CameraOff,
  Flashlight,
  PauseCircle,
  PlayCircle,
  RefreshCw,
  SwitchCamera,
} from 'lucide-react';

interface QrCameraScannerProps {
  active: boolean;
  locked?: boolean;
  onScan: (decodedText: string) => void;
}

export function QrCameraScanner({
  active,
  locked = false,
  onScan,
}: QrCameraScannerProps) {
  const containerId = 'abhyudaya-qr-reader';
  const scannerRef = useRef<Html5Qrcode | null>(null);
  // Serialize start/stop transitions so React StrictMode never mounts two camera streams
  const lifecycleRef = useRef<Promise<void>>(Promise.resolve());
  const lastScanRef = useRef<{ text: string; time: number }>({ text: '', time: 0 });
  const onScanRef = useRef(onScan);
  const lockedRef = useRef(locked);
  onScanRef.current = onScan;
  lockedRef.current = locked;

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const stopCurrentScanner = async () => {
      const existing = scannerRef.current;
      scannerRef.current = null;
      if (existing) {
        try {
          if (existing.isScanning) {
            await existing.stop();
          }
          existing.clear();
        } catch {
          // Ignore teardown errors
        }
      }
      const el = document.getElementById(containerId);
      if (el) el.innerHTML = '';
    };

    if (!active || paused) {
      setRunning(false);
      setTorchSupported(false);
      setTorchOn(false);
      lifecycleRef.current = lifecycleRef.current.then(stopCurrentScanner);
      return () => {
        cancelled = true;
      };
    }

    const startNewScanner = async () => {
      await stopCurrentScanner();
      if (cancelled) return;

      const el = document.getElementById(containerId);
      if (!el) return;
      el.innerHTML = '';

      const scanner = new Html5Qrcode(containerId, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        useBarCodeDetectorIfSupported: true,
        verbose: false,
      });
      scannerRef.current = scanner;

      const cameraSource: string | MediaTrackConstraints = selectedCameraId
        ? selectedCameraId
        : { facingMode: 'environment' };

      try {
        await scanner.start(
          cameraSource,
          {
            fps: 18,
            disableFlip: false,
            qrbox: (viewfinderWidth, viewfinderHeight) => {
              const minEdge = Math.min(viewfinderWidth, viewfinderHeight);
              const size = Math.max(180, Math.min(260, Math.floor(minEdge * 0.72)));
              return { width: size, height: size };
            },
            videoConstraints: selectedCameraId
              ? {
                  deviceId: { exact: selectedCameraId },
                  width: { ideal: 1280 },
                  height: { ideal: 720 },
                }
              : {
                  facingMode: 'environment',
                  width: { ideal: 1280 },
                  height: { ideal: 720 },
                },
          },
          (decodedText) => {
            if (lockedRef.current || cancelled) return;
            const now = Date.now();
            if (
              decodedText === lastScanRef.current.text &&
              now - lastScanRef.current.time < 2200
            ) {
              return;
            }
            lastScanRef.current = { text: decodedText, time: now };
            onScanRef.current(decodedText);
          },
          () => {
            // Ignore per-frame decode misses
          }
        );

        // If StrictMode unmounted while start() was resolving, immediately stop & clean up
        if (cancelled) {
          try {
            if (scanner.isScanning) await scanner.stop();
            scanner.clear();
          } catch {
            // Ignore cleanup errors
          }
          if (scannerRef.current === scanner) {
            scannerRef.current = null;
          }
          return;
        }

        setRunning(true);
        setCameraError(null);
        setTorchOn(false);

        try {
          const caps = scanner.getRunningTrackCameraCapabilities();
          const torch = caps.torchFeature();
          if (!cancelled) setTorchSupported(torch.isSupported());
        } catch {
          if (!cancelled) setTorchSupported(false);
        }

        try {
          const list = await Html5Qrcode.getCameras();
          if (!cancelled && list.length > 0) setCameras(list);
        } catch {
          // Ignore camera enumeration errors
        }
      } catch {
        if (scannerRef.current === scanner) {
          scannerRef.current = null;
        }
        if (!cancelled) {
          setRunning(false);
          setTorchSupported(false);
          setCameraError(
            'Camera permission was denied or no rear camera was detected.'
          );
        }
      }
    };

    lifecycleRef.current = lifecycleRef.current.then(startNewScanner);

    return () => {
      cancelled = true;
      setRunning(false);
      setTorchSupported(false);
      setTorchOn(false);
      lifecycleRef.current = lifecycleRef.current.then(stopCurrentScanner);
    };
  }, [active, paused, retryTick, selectedCameraId]);

  const toggleTorch = async () => {
    const scanner = scannerRef.current;
    if (!scanner || !running || !torchSupported) return;
    try {
      const torch = scanner.getRunningTrackCameraCapabilities().torchFeature();
      const next = !torchOn;
      await torch.apply(next);
      setTorchOn(next);
    } catch {
      // Ignore unsupported toggle errors
    }
  };

  const switchCamera = () => {
    if (cameras.length < 2) return;
    const currentIdx = selectedCameraId
      ? cameras.findIndex((c) => c.id === selectedCameraId)
      : cameras.findIndex((c) => /back|rear|environment/i.test(c.label));
    const nextIdx = ((currentIdx >= 0 ? currentIdx : 0) + 1) % cameras.length;
    setSelectedCameraId(cameras[nextIdx].id);
  };

  return (
    <div className="w-full max-w-lg mx-auto rounded-3xl overflow-hidden bg-navy-950 border border-navy-800 shadow-xl">
      {/* Top Camera Controls */}
      <div className="px-3.5 py-2.5 bg-navy-900/95 border-b border-white/10 flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              locked
                ? 'bg-amber-400'
                : running
                ? 'bg-emerald-400 animate-pulse'
                : cameraError
                ? 'bg-red-400'
                : 'bg-amber-400'
            }`}
          />
          <span className="font-bold text-white truncate">
            {paused
              ? 'Camera Paused'
              : locked
              ? 'Action Pending • Scanner Locked'
              : running
              ? 'Ready • Align QR inside frame'
              : cameraError
              ? 'Camera Unavailable'
              : 'Starting Camera...'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {running && torchSupported && (
            <button
              type="button"
              onClick={toggleTorch}
              aria-label={torchOn ? 'Turn flashlight off' : 'Turn flashlight on'}
              className={`min-h-[34px] px-2.5 py-1 rounded-lg font-bold text-[11px] inline-flex items-center gap-1 transition ${
                torchOn
                  ? 'bg-amber-400 text-navy-950'
                  : 'bg-white/10 hover:bg-white/20 text-white'
              }`}
            >
              <Flashlight className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{torchOn ? 'Light On' : 'Light'}</span>
            </button>
          )}

          {running && cameras.length > 1 && (
            <button
              type="button"
              onClick={switchCamera}
              aria-label="Switch camera lens"
              className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-[11px] inline-flex items-center gap-1 transition"
            >
              <SwitchCamera className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Flip</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setPaused((prev) => !prev)}
            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-bold text-[11px] inline-flex items-center gap-1 transition"
          >
            {paused ? (
              <>
                <PlayCircle className="w-3.5 h-3.5 text-emerald-300" /> Resume
              </>
            ) : (
              <>
                <PauseCircle className="w-3.5 h-3.5 text-amber-300" /> Pause
              </>
            )}
          </button>
        </div>
      </div>

      {/* Single Fixed-Height Viewfinder */}
      <div className="relative h-[300px] sm:h-[340px] w-full flex items-center justify-center bg-navy-950 overflow-hidden">
        <div
          id={containerId}
          className={`w-full h-full ${paused || cameraError ? 'hidden' : 'block'}`}
        />

        {/* Subtle Dark Vignette + Clean Corner Reticle + Sweep Line */}
        {running && !paused && !cameraError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-navy-950/20">
            <div className="w-52 h-52 relative rounded-2xl shadow-[0_0_0_9999px_rgba(13,25,51,0.38)] overflow-hidden">
              <span className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-saffron-400 rounded-tl-xl" />
              <span className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-saffron-400 rounded-tr-xl" />
              <span className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-saffron-400 rounded-bl-xl" />
              <span className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-saffron-400 rounded-br-xl" />
              <div className="animate-scan-sweep mx-3 h-0.5 rounded-full bg-gradient-to-r from-transparent via-saffron-400 to-transparent shadow-[0_0_8px_rgba(247,166,28,0.8)]" />
            </div>
          </div>
        )}

        {paused && (
          <div className="p-6 text-center space-y-3 text-slate-200">
            <PauseCircle className="w-10 h-10 text-amber-300 mx-auto" />
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-white">Scanner Paused</p>
              <p className="text-xs text-slate-300">
                Tap Resume Camera when ready for the next participant.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPaused(false)}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-abhyudaya-cta text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow"
            >
              <PlayCircle className="w-4 h-4" /> Resume Camera
            </button>
          </div>
        )}

        {!paused && !running && !cameraError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-200 gap-2.5 text-xs p-4 text-center">
            <Camera className="w-8 h-8 text-saffron-400 animate-pulse" />
            <span className="font-semibold">Starting rear camera...</span>
          </div>
        )}

        {!paused && cameraError && (
          <div className="p-5 sm:p-6 text-center space-y-3 max-w-sm mx-auto">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-300 flex items-center justify-center mx-auto">
              <CameraOff className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-amber-200">{cameraError}</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                Allow <strong>Camera Access</strong> in browser settings (HTTPS required on mobile Safari/Chrome), then tap Retry—or use <strong>Manual Lookup</strong> below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setCameraError(null);
                setRetryTick((t) => t + 1);
              }}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-white text-navy-900 text-xs font-extrabold inline-flex items-center gap-1.5 shadow"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry Camera
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

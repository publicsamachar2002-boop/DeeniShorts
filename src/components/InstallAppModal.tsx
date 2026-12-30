import { CheckCircle2, Download, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
}

export function InstallAppModal({ open, onClose }: InstallAppModalProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  if (!open) return null;

  const handleInstallClick = async () => {
    const ok = await install();
    if (ok) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-[#2F3E37] studio-3d-modal overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1E2824] studio-3d-topbar">
          <div className="flex items-center gap-3">
            <img
              src="/pwa-192x192.png"
              alt="NoorReel"
              className="w-9 h-9 rounded-[22%] object-cover ring-1 ring-[#C8A252]/40 shadow-[0_6px_16px_rgba(200,162,82,0.28)]"
            />
            <div>
              <h2
                className="text-lg font-semibold text-[#F4F1E8] leading-tight"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Install NoorReel App
              </h2>
              <p className="text-[11px] text-[#9BA49E]">
                Direct phone install & GitHub Android APK build
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install modal"
            className="p-2 rounded-lg text-[#8B958F] hover:text-[#EAE8E1] studio-3d-chip"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Option 1: Direct Install (PWA) */}
          <div className="p-4 rounded-xl border border-[#2A3832] studio-3d-card space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg studio-3d-btn-gold flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4 text-[#120F08]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#F4F1E8]">
                  Option 1 — Instant Phone App Install (Recommended)
                </h3>
                <p className="mt-1 text-xs text-[#9BA49E] leading-relaxed">
                  NoorReel works as a full-screen standalone app on Android and iPhone with offline caching and no browser bar.
                </p>
              </div>
            </div>

            {isInstalled ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#12261E] border border-[#2A5C46] text-xs text-[#8FE0B9]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                NoorReel is already installed on this device.
              </div>
            ) : isInstallable ? (
              <button
                type="button"
                onClick={handleInstallClick}
                className="w-full py-2.5 text-xs font-semibold studio-3d-btn-gold rounded-lg flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Install NoorReel on This Device
              </button>
            ) : isIOS ? (
              <div className="p-3 rounded-lg studio-3d-well text-xs text-[#C7CEC9] space-y-1">
                <p className="font-medium text-[#DFBF73]">iPhone / iPad (Safari):</p>
                <p>1. Tap the <strong>Share</strong> button in Safari toolbar.</p>
                <p>2. Select <strong>Add to Home Screen</strong> and tap <strong>Add</strong>.</p>
              </div>
            ) : (
              <div className="p-3 rounded-lg studio-3d-well text-xs text-[#C7CEC9] space-y-1">
                <p className="font-medium text-[#DFBF73]">Android Chrome / Edge:</p>
                <p>1. Open the browser menu (<strong>⋮</strong>) at the top right.</p>
                <p>2. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
              </div>
            )}
          </div>

          {/* Option 2: GitHub Actions Real Android APK */}
          <div className="p-4 rounded-xl border border-[#2A3832] studio-3d-card space-y-3">
            <h3 className="text-sm font-semibold text-[#F4F1E8]">
              Option 2 — Build Real Android APK via GitHub
            </h3>
            <p className="text-xs text-[#9BA49E] leading-relaxed">
              This project includes a ready-to-run Capacitor Android config and GitHub Actions APK workflow so GitHub compiles a genuine installable <span className="font-mono text-[#DFBF73]">app-debug.apk</span> automatically.
            </p>
            <ol className="space-y-1.5 text-xs text-[#C7CEC9] list-decimal list-inside studio-3d-well p-3 rounded-lg">
              <li>Push this app to your GitHub repository using the GitHub sync button in chat.</li>
              <li>Open the <strong>Actions</strong> tab in your GitHub repo.</li>
              <li>Run <strong>Build NoorReel Android APK</strong> (runs automatically on push).</li>
              <li>Download <strong>NoorReel-Android-APK</strong> artifact and install on Android.</li>
            </ol>
            <p className="text-[11px] text-[#8B958F]">
              Note: GitHub builds the live <span className="font-mono text-[#DFBF73]">NoorReel-debug.apk</span> in the cloud using Node 22, Java 21, and Capacitor 7 — download it from the Actions artifact after the green checkmark.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

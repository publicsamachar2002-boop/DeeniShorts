import { useState } from "react";
import { Check, CheckCircle2, Download, Share2, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
}

export function InstallAppModal({ open, onClose }: InstallAppModalProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [shareState, setShareState] = useState<"idle" | "copied" | "shared">("idle");

  if (!open) return null;

  const handleInstallClick = async () => {
    const ok = await install();
    if (ok) onClose();
  };

  const handleShareApp = async () => {
    const url = window.location.origin;
    const text =
      "NoorReel — 3D Islamic Short Video Studio with Quran recitation (22 famous Qaris including Ahmed Al-Ajmi), 14 Arabic fonts, 400+ Ramadan themes & 1,000 luxury backdrops!";
    try {
      if (navigator.share) {
        await navigator.share({ title: "NoorReel — Islamic Short Video Studio", text, url });
        setShareState("shared");
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        setShareState("copied");
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setShareState("copied");
      } catch {
        setShareState("idle");
      }
    }
    window.setTimeout(() => setShareState("idle"), 2600);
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
                Install & Share NoorReel
              </h2>
              <p className="text-[11px] text-[#9BA49E]">
                Direct phone install, share link & GitHub APK release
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
        <div className="p-6 space-y-4 max-h-[76vh] overflow-y-auto">
          {/* Option 1: Direct Install (PWA) */}
          <div className="p-4 rounded-xl border border-[#2A3832] studio-3d-card space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg studio-3d-btn-gold flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4 text-[#120F08]" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[#F4F1E8]">
                  Instant App Install (Android & iPhone)
                </h3>
                <p className="mt-1 text-xs text-[#9BA49E] leading-relaxed">
                  No APK error, no wait — installs directly to your phone home screen as a full-screen standalone app.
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
                Install NoorReel on This Phone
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
                <p>1. Open the browser menu (<strong>⋮</strong>) at top right.</p>
                <p>2. Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>
              </div>
            )}
          </div>

          {/* Share NoorReel Card */}
          <div className="p-4 rounded-xl border border-[#2A3832] studio-3d-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#F4F1E8]">Share NoorReel</h3>
              <p className="mt-0.5 text-xs text-[#9BA49E]">
                Send this app on WhatsApp, Telegram, or copy link.
              </p>
            </div>
            <button
              type="button"
              onClick={handleShareApp}
              className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold studio-3d-chip text-[#EAE8E1] rounded-lg whitespace-nowrap shrink-0"
            >
              {shareState === "copied" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#5BE3A8]" />
                  Link Copied
                </>
              ) : shareState === "shared" ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#5BE3A8]" />
                  Shared
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-[#C8A252]" />
                  Share Link
                </>
              )}
            </button>
          </div>

          {/* GitHub Direct Release APK */}
          <div className="p-4 rounded-xl border border-[#2A3832] studio-3d-card space-y-2.5">
            <h3 className="text-sm font-semibold text-[#F4F1E8]">
              GitHub Releases — Direct Android APK
            </h3>
            <p className="text-xs text-[#9BA49E] leading-relaxed">
              The workflow now uses the pre-installed Android SDK (API 35), Node 22, Java 21, and Capacitor 7.6.11 — and automatically publishes a direct <span className="font-mono text-[#DFBF73]">NoorReel-debug.apk</span> link under your repo&apos;s <strong>Releases</strong> tab (no zip needed).
            </p>
            <ol className="space-y-1 text-xs text-[#C7CEC9] list-decimal list-inside studio-3d-well p-3 rounded-lg">
              <li>Push this latest update using the <strong>GitHub</strong> button in chat.</li>
              <li>Open <strong>Releases → NoorReel Android APK</strong> in your GitHub repo.</li>
              <li>Tap <span className="font-mono text-[#DFBF73]">NoorReel-debug.apk</span> directly to download & install.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}

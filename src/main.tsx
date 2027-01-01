import { Component, ErrorInfo, ReactNode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || "Unexpected rendering issue" };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("NoorReel ErrorBoundary:", error, info);
  }

  handleRecover = async () => {
    try {
      if ("serviceWorker" in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // ignore cleanup failures
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#090D0C] text-[#F4F1E8] text-center gap-4">
          <img
            src="/assets/aistudio/noorreel-icon.png"
            alt="NoorReel"
            className="w-16 h-16 rounded-2xl shadow-lg"
          />
          <h1 className="text-xl font-bold">
            Noor<span className="text-[#FFC847]">Reel</span> Reload Needed
          </h1>
          <p className="text-sm text-[#A5B0AA] max-w-sm">
            {this.state.message || "App could not load cached files."}
          </p>
          <button
            type="button"
            onClick={() => void this.handleRecover()}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-[#FFC847] text-[#110E08]"
          >
            Refresh & Fix Now
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Auto-recover if a stale cached Service Worker serves an outdated chunk hash
window.addEventListener("unhandledrejection", (event) => {
  const reason = String(event.reason || "");
  if (
    reason.includes("Failed to fetch dynamically imported module") ||
    reason.includes("Importing a module script failed") ||
    reason.includes("ChunkLoadError")
  ) {
    const retried = sessionStorage.getItem("nr_chunk_retry");
    if (!retried) {
      sessionStorage.setItem("nr_chunk_retry", "1");
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.unregister())))
          .finally(() => window.location.reload());
      } else {
        window.location.reload();
      }
    }
  }
});

// Clear stale retry flag on clean load
window.setTimeout(() => {
  try {
    sessionStorage.removeItem("nr_chunk_retry");
  } catch {
    // ignore
  }
}, 4000);

createRoot(document.getElementById("root")!).render(
  <AppErrorBoundary>
    <App />
  </AppErrorBoundary>
);

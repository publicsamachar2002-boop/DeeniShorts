// Safe typed wrapper around fix-webm-duration so exported WebM videos always
// contain an exact EBML Duration header (prevents 0:00 duration in mobile/PC galleries).

type FixWebmFn = (
  blob: Blob,
  durationMs: number,
  callback: (fixedBlob: Blob) => void,
  options?: { logger?: boolean }
) => void;

export async function ensureVideoDurationMetadata(
  blob: Blob,
  durationMs: number,
  mimeType: string
): Promise<Blob> {
  const safeDuration = Math.max(1000, Math.round(durationMs));
  // MP4 containers from native MediaRecorder already write moov duration headers;
  // WebM containers from MediaRecorder omit EBML Duration unless patched.
  if (!mimeType.toLowerCase().includes("webm")) {
    return blob;
  }

  try {
    const mod = (await import("fix-webm-duration")) as { default?: FixWebmFn } & FixWebmFn;
    const fixFn: FixWebmFn | undefined = typeof mod.default === "function" ? mod.default : typeof mod === "function" ? mod : undefined;
    if (!fixFn) return blob;

    return await new Promise<Blob>((resolve) => {
      const timeout = setTimeout(() => resolve(blob), 5000);
      try {
        fixFn(
          blob,
          safeDuration,
          (fixedBlob: Blob) => {
            clearTimeout(timeout);
            resolve(fixedBlob && fixedBlob.size > 0 ? fixedBlob : blob);
          },
          { logger: false }
        );
      } catch {
        clearTimeout(timeout);
        resolve(blob);
      }
    });
  } catch {
    return blob;
  }
}

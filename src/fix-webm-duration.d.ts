declare module "fix-webm-duration" {
  export default function fixWebmDuration(
    blob: Blob,
    durationMs: number,
    callback: (fixedBlob: Blob) => void,
    options?: { logger?: boolean }
  ): void;
}

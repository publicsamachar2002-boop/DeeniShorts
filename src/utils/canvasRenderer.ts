import { resolveBackdrop } from "../data/luxuryBackdrops";
import { getArabicFontPreset, getWordHighlightPalette } from "../data/presets";
import { getUrduFontPreset } from "../data/urduFonts";
import {
  AspectRatioKey,
  DepthMotifType,
  IslamicTheme,
  LightEffectType,
  ProjectSettings,
  VideoSlide,
} from "../types";

function computeArabicWordTimings(words: string[]): Array<{ start: number; end: number }> {
  if (words.length === 0) return [];
  const weights = words.map((raw) => {
    // Base consonants (strip harakat/marks)
    const bare = raw.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
    const maddMatches = raw.match(/[اويآى\u0670]/g)?.length || 0;
    const shaddah = (raw.match(/\u0651/g)?.length || 0) * 0.9;
    return Math.max(1.4, bare.length * 0.85 + maddMatches * 0.55 + shaddah);
  });
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  // Use 0.06..0.90 of slide progress so highlighting feels synced with voice & finishes gracefully
  const spanStart = 0.05;
  const spanLen = 0.85;
  let acc = 0;
  return weights.map((wt) => {
    const start = spanStart + (acc / total) * spanLen;
    acc += wt;
    const end = spanStart + (acc / total) * spanLen;
    return { start, end };
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function hexToRgba(hex: string, alpha: number): string {
  const cleaned = hex.replace("#", "").trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((c) => c + c)
          .join("")
      : cleaned;
  if (full.length !== 6) return `rgba(255,216,107,${alpha})`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return `rgba(255,216,107,${alpha})`;
  }
  return `rgba(${r},${g},${b},${alpha})`;
}

export function getCanvasDimensions(
  aspectRatio: AspectRatioKey,
  resolution: "preview" | "720p" | "1080p" = "preview"
): { width: number; height: number } {
  const mult = resolution === "1080p" ? 1.5 : resolution === "720p" ? 1 : 0.75;
  if (aspectRatio === "1:1") {
    const s = Math.round(720 * mult);
    return { width: s, height: s };
  }
  if (aspectRatio === "16:9") {
    return { width: Math.round(1280 * mult), height: Math.round(720 * mult) };
  }
  return { width: Math.round(720 * mult), height: Math.round(1280 * mult) };
}

// Cache loaded backdrop images cleanly
const imageCache = new Map<string, HTMLImageElement>();

export function preloadBackdrop(src: string): HTMLImageElement | null {
  if (!src) return null;
  const cached = imageCache.get(src);
  if (cached) return cached;
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  imageCache.set(src, img);
  return img;
}

const videoCache = new Map<string, HTMLVideoElement>();

export function preloadBackdropVideo(src: string): HTMLVideoElement | null {
  if (!src) return null;
  const cached = videoCache.get(src);
  if (cached) {
    if (cached.paused) {
      void cached.play().catch(() => {});
    }
    return cached;
  }
  const vid = document.createElement("video");
  vid.src = src;
  vid.muted = true;
  vid.loop = true;
  vid.playsInline = true;
  vid.crossOrigin = "anonymous";
  vid.preload = "auto";
  void vid.play().catch(() => {});
  videoCache.set(src, vid);
  return vid;
}

function drawStarPolygon(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  points: number,
  outerR: number,
  innerR: number
) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawIslamicPattern(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: IslamicTheme,
  time: number,
  opacityScale: number
) {
  const alpha = Math.max(0, Math.min(0.65, theme.patternOpacity * opacityScale));
  if (alpha <= 0.005) return;

  ctx.save();
  ctx.strokeStyle = theme.accentColor;
  ctx.fillStyle = theme.accentColor;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = Math.max(1, w / 520);

  const cellBase = Math.max(70, Math.min(w, h) * 0.24 * theme.patternScale);

  switch (theme.pattern) {
    case "star8": {
      const slowRot = time * 0.04;
      for (let y = -cellBase; y < h + cellBase; y += cellBase) {
        for (let x = -cellBase; x < w + cellBase; x += cellBase) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(slowRot);
          ctx.strokeRect(-cellBase * 0.25, -cellBase * 0.25, cellBase * 0.5, cellBase * 0.5);
          ctx.rotate(Math.PI / 4);
          ctx.strokeRect(-cellBase * 0.25, -cellBase * 0.25, cellBase * 0.5, cellBase * 0.5);
          ctx.beginPath();
          ctx.arc(0, 0, cellBase * 0.14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
      break;
    }
    case "star12": {
      const cx = w / 2;
      const cy = h * 0.44;
      const maxR = Math.max(w, h) * 0.55;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.03);
      for (let ring = 1; ring <= 4; ring++) {
        const r = (maxR * ring) / 4;
        drawStarPolygon(ctx, 0, 0, 12, r, r * 0.72);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "arch": {
      const archW = w * 0.66;
      const archH = h * 0.72;
      const ax = (w - archW) / 2;
      const ay = h * 0.14;
      for (let k = 0; k < 3; k++) {
        const pad = k * (w * 0.035);
        const left = ax + pad;
        const right = ax + archW - pad;
        const midX = w / 2;
        const topY = ay + pad;
        const springY = topY + archH * 0.32;
        const bottomY = ay + archH - pad * 0.5;
        ctx.beginPath();
        ctx.moveTo(left, bottomY);
        ctx.lineTo(left, springY);
        ctx.bezierCurveTo(left, topY + archH * 0.14, midX - archW * 0.18, topY + archH * 0.05, midX, topY);
        ctx.bezierCurveTo(midX + archW * 0.18, topY + archH * 0.05, right, topY + archH * 0.14, right, springY);
        ctx.lineTo(right, bottomY);
        ctx.stroke();
      }
      break;
    }
    case "dome": {
      const cx = w / 2;
      const baseY = h * 0.88;
      const domeR = w * 0.36;
      ctx.globalAlpha = alpha * 1.15;
      ctx.beginPath();
      ctx.moveTo(w * 0.06, baseY);
      ctx.lineTo(cx - domeR, baseY);
      ctx.bezierCurveTo(cx - domeR, baseY - domeR * 0.9, cx - domeR * 0.4, baseY - domeR * 1.2, cx, baseY - domeR * 1.38);
      ctx.bezierCurveTo(cx + domeR * 0.4, baseY - domeR * 1.2, cx + domeR, baseY - domeR * 0.9, cx + domeR, baseY);
      ctx.lineTo(w * 0.94, baseY);
      ctx.stroke();
      // Subtle finial crescent
      ctx.beginPath();
      ctx.moveTo(cx, baseY - domeR * 1.38);
      ctx.lineTo(cx, baseY - domeR * 1.56);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, baseY - domeR * 1.62, w * 0.02, 0.3, Math.PI * 1.9);
      ctx.stroke();
      // Slender minarets
      [0.14, 0.86].forEach((xr) => {
        const mx = w * xr;
        const mw = w * 0.028;
        ctx.strokeRect(mx - mw / 2, baseY - domeR * 1.35, mw, domeR * 1.35);
        ctx.beginPath();
        ctx.moveTo(mx - mw * 0.8, baseY - domeR * 1.35);
        ctx.lineTo(mx, baseY - domeR * 1.65);
        ctx.lineTo(mx + mw * 0.8, baseY - domeR * 1.35);
        ctx.stroke();
      });
      break;
    }
    case "crescent": {
      const cx = w * 0.72;
      const cy = h * 0.2;
      const r = Math.min(w, h) * 0.13;
      ctx.globalAlpha = alpha * 1.4;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(cx - r * 0.34, cy - r * 0.14, r * 0.86, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Thin orbital arc
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.45, Math.min(w, h) * 0.42, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "lanterns": {
      const positions = [
        { x: 0.18, len: 0.16, scale: 0.85 },
        { x: 0.5, len: 0.09, scale: 0.7 },
        { x: 0.82, len: 0.19, scale: 0.95 },
      ];
      ctx.globalAlpha = alpha * 1.35;
      positions.forEach((p, idx) => {
        const sway = Math.sin(time * 0.8 + idx * 1.7) * 5;
        const px = w * p.x;
        const topY = h * p.len;
        const lw = w * 0.068 * p.scale;
        const lh = lw * 1.65;
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px + sway, topY);
        ctx.stroke();

        ctx.save();
        ctx.translate(px + sway, topY);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(lw * 0.5, lh * 0.25);
        ctx.lineTo(lw * 0.4, lh * 0.8);
        ctx.lineTo(0, lh);
        ctx.lineTo(-lw * 0.4, lh * 0.8);
        ctx.lineTo(-lw * 0.5, lh * 0.25);
        ctx.closePath();
        ctx.stroke();

        // Warm core glow inside lantern
        const lg = ctx.createRadialGradient(0, lh * 0.5, 1, 0, lh * 0.5, lw * 0.85);
        lg.addColorStop(0, theme.accentColor);
        lg.addColorStop(1, "transparent");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(0, lh * 0.5, lw * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      break;
    }
    case "mashrabiya": {
      const step = cellBase * 0.6;
      for (let y = 0; y < h + step; y += step) {
        for (let x = 0; x < w + step; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, y - step / 2);
          ctx.lineTo(x + step / 2, y);
          ctx.lineTo(x, y + step / 2);
          ctx.lineTo(x - step / 2, y);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(x, y, step * 0.14, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      break;
    }
    case "zellige": {
      const step = cellBase * 0.72;
      for (let y = -step; y < h + step; y += step) {
        for (let x = -step; x < w + step; x += step) {
          drawStarPolygon(ctx, x, y, 8, step * 0.44, step * 0.22);
          ctx.stroke();
        }
      }
      break;
    }
    case "rosette": {
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) * 0.36;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.035);
      for (let i = 0; i < 16; i++) {
        ctx.rotate((Math.PI * 2) / 16);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.52, r * 0.16, r * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case "kuficGrid": {
      const step = cellBase * 0.55;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      // Accent stepped squares along top & bottom edges
      const b = step * 0.5;
      for (let x = 0; x < w; x += step * 2) {
        ctx.fillRect(x, 0, b, b);
        ctx.fillRect(x + b, h - b, b, b);
      }
      break;
    }
    case "arabesqueWave": {
      for (let row = 0; row < 5; row++) {
        const baseY = h * (0.14 + row * 0.18);
        ctx.beginPath();
        for (let x = 0; x <= w; x += 14) {
          const y = baseY + Math.sin(x * 0.014 + time * 0.4 + row * 1.1) * (h * 0.025);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }
    case "muqarnas": {
      // Tiered honeycomb Islamic vault ceiling cascading from the top
      const tiers = 5;
      const cellW = w / 7;
      for (let r = 0; r < tiers; r++) {
        const count = 8 - (r % 2);
        const startX = (w - count * cellW) / 2;
        const topY = r * (h * 0.068);
        const cellH = h * 0.072;
        for (let c = 0; c < count; c++) {
          const cx = startX + c * cellW + cellW / 2;
          ctx.beginPath();
          ctx.moveTo(cx - cellW / 2, topY + cellH);
          ctx.quadraticCurveTo(cx - cellW / 2, topY + cellH * 0.25, cx, topY);
          ctx.quadraticCurveTo(cx + cellW / 2, topY + cellH * 0.25, cx + cellW / 2, topY + cellH);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(cx, topY);
          ctx.lineTo(cx, topY + cellH * 0.42);
          ctx.stroke();
        }
      }
      break;
    }
    case "octagonStar": {
      const cx = w / 2;
      const cy = h * 0.46;
      const baseR = Math.min(w, h) * 0.42;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.025);
      for (let k = 0; k < 3; k++) {
        const rr = baseR * (1 - k * 0.24);
        ctx.strokeRect(-rr * 0.707, -rr * 0.707, rr * 1.414, rr * 1.414);
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-rr * 0.707, -rr * 0.707, rr * 1.414, rr * 1.414);
        ctx.rotate(Math.PI / 8);
      }
      ctx.beginPath();
      ctx.arc(0, 0, baseR * 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case "islamicArchDouble": {
      const drawOneArch = (cx: number, archW: number, topY: number, baseY: number) => {
        const springY = topY + (baseY - topY) * 0.34;
        ctx.beginPath();
        ctx.moveTo(cx - archW / 2, baseY);
        ctx.lineTo(cx - archW / 2, springY);
        ctx.bezierCurveTo(cx - archW / 2, topY + (baseY - topY) * 0.14, cx - archW * 0.15, topY + 8, cx, topY);
        ctx.bezierCurveTo(cx + archW * 0.15, topY + 8, cx + archW / 2, topY + (baseY - topY) * 0.14, cx + archW / 2, springY);
        ctx.lineTo(cx + archW / 2, baseY);
        ctx.stroke();
      };
      drawOneArch(w * 0.5, w * 0.72, h * 0.11, h * 0.89);
      drawOneArch(w * 0.26, w * 0.36, h * 0.24, h * 0.89);
      drawOneArch(w * 0.74, w * 0.36, h * 0.24, h * 0.89);
      break;
    }
    case "mihrabGlow": {
      const cx = w / 2;
      const topY = h * 0.14;
      const baseY = h * 0.86;
      const archW = w * 0.62;
      ctx.globalAlpha = alpha * 1.15;
      const mg = ctx.createRadialGradient(cx, h * 0.38, w * 0.05, cx, h * 0.44, w * 0.48);
      mg.addColorStop(0, theme.accentColor);
      mg.addColorStop(1, "transparent");
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.moveTo(cx - archW / 2, baseY);
      ctx.lineTo(cx - archW / 2, topY + h * 0.2);
      ctx.quadraticCurveTo(cx - archW / 2, topY + 18, cx, topY);
      ctx.quadraticCurveTo(cx + archW / 2, topY + 18, cx + archW / 2, topY + h * 0.2);
      ctx.lineTo(cx + archW / 2, baseY);
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = alpha * 0.4;
      ctx.fill();
      ctx.restore();
      ctx.stroke();
      // Hanging sanctuary lamp inside mihrab
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx, topY + h * 0.09);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, topY + h * 0.11, w * 0.022, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "floralArabesque": {
      const cx = w / 2;
      const cy = h * 0.46;
      const maxR = Math.min(w, h) * 0.38;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-time * 0.02);
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(maxR * 0.32, -maxR * 0.24, maxR * 0.36, -maxR * 0.72, 0, -maxR);
        ctx.bezierCurveTo(-maxR * 0.36, -maxR * 0.72, -maxR * 0.32, -maxR * 0.24, 0, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -maxR * 0.65, maxR * 0.08, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "crescentHalo": {
      const cx = w / 2;
      const cy = h * 0.25;
      const r = Math.min(w, h) * 0.1;
      ctx.save();
      ctx.globalAlpha = alpha * 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 2.15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = alpha * 1.85;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(cx - r * 0.32, cy - r * 0.18, r * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
    case "geometricMosaic": {
      const step = cellBase * 0.62;
      for (let y = -step; y < h + step; y += step) {
        for (let x = -step; x < w + step; x += step) {
          ctx.beginPath();
          for (let s = 0; s < 6; s++) {
            const ang = (s * Math.PI) / 3;
            const px = x + Math.cos(ang) * step * 0.45;
            const py = y + Math.sin(ang) * step * 0.45;
            if (s === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          drawStarPolygon(ctx, x, y, 6, step * 0.28, step * 0.14);
          ctx.stroke();
        }
      }
      break;
    }
    case "sacredMandala": {
      const cx = w / 2;
      const cy = h * 0.48;
      const r = Math.min(w, h) * 0.4;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.022);
      for (let ring = 0; ring < 3; ring++) {
        const rr = r * (0.42 + ring * 0.28);
        const pts = ring === 0 ? 8 : ring === 1 ? 12 : 16;
        drawStarPolygon(ctx, 0, 0, pts, rr, rr * 0.78);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "waterfallCascade": {
      const cliffY = h * 0.24;
      const poolY = h * 0.84;
      // Side cliff silhouettes
      ctx.save();
      ctx.globalAlpha = alpha * 1.15;
      ctx.beginPath();
      ctx.moveTo(0, cliffY);
      ctx.lineTo(w * 0.3, cliffY);
      ctx.lineTo(w * 0.34, poolY);
      ctx.lineTo(0, poolY);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(w, cliffY - h * 0.03);
      ctx.lineTo(w * 0.7, cliffY + h * 0.02);
      ctx.lineTo(w * 0.66, poolY);
      ctx.lineTo(w, poolY);
      ctx.closePath();
      ctx.fill();
      // Animated cascading water ribbons
      ctx.lineWidth = Math.max(2, w * 0.008);
      for (let i = 0; i < 11; i++) {
        const fx = w * (0.35 + i * 0.029);
        const shift = ((time * (68 + (i % 4) * 22) + i * 47) % (poolY - cliffY));
        ctx.globalAlpha = alpha * (0.9 + (i % 3) * 0.35);
        ctx.beginPath();
        ctx.moveTo(fx, cliffY);
        ctx.lineTo(fx, poolY);
        ctx.stroke();
        // Bright falling streaks
        ctx.globalAlpha = Math.min(0.85, alpha * 2.1);
        ctx.beginPath();
        ctx.moveTo(fx, cliffY + shift);
        ctx.lineTo(fx, Math.min(poolY, cliffY + shift + h * 0.14));
        ctx.stroke();
      }
      // Rising splash mist clouds
      for (let m = 0; m < 6; m++) {
        const mx = w * (0.3 + m * 0.08 + Math.sin(time * 0.7 + m) * 0.02);
        const mr = Math.min(w, h) * (0.09 + (m % 2) * 0.04);
        ctx.globalAlpha = alpha * 0.65;
        ctx.beginPath();
        ctx.arc(mx, poolY + Math.sin(time * 1.3 + m) * 6, mr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Horizontal shimmering pool ripples
      ctx.lineWidth = Math.max(1.2, w * 0.003);
      for (let r = 0; r < 6; r++) {
        const ry = poolY + (h - poolY) * (r / 6) + 8;
        ctx.globalAlpha = alpha * (1.2 - r * 0.14);
        ctx.beginPath();
        ctx.moveTo(w * 0.08, ry);
        ctx.quadraticCurveTo(
          w * 0.5,
          ry + Math.sin(time * 1.8 + r) * 6,
          w * 0.92,
          ry
        );
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "mountainPeaks": {
      ctx.save();
      // 3 layered misty mountain ridges with sunlit rims
      const layers = [
        { y: 0.48, amp: 0.2, peaks: 3, a: 0.48, shift: 0.2 },
        { y: 0.62, amp: 0.16, peaks: 4, a: 0.78, shift: 1.4 },
        { y: 0.76, amp: 0.12, peaks: 5, a: 1.15, shift: 2.8 },
      ];
      layers.forEach((ly, li) => {
        ctx.globalAlpha = Math.min(0.65, alpha * ly.a);
        ctx.beginPath();
        ctx.moveTo(0, h);
        const pts = ly.peaks * 2;
        for (let i = 0; i <= pts; i++) {
          const px = (w / pts) * i;
          const isPeak = i % 2 === 1;
          const ridgeVar = Math.sin(i * 1.9 + ly.shift) * h * 0.04;
          const py = h * ly.y - (isPeak ? h * ly.amp + ridgeVar : -h * 0.03);
          ctx.lineTo(px, py);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = Math.min(0.85, alpha * (1.5 - li * 0.2));
        ctx.lineWidth = Math.max(1.2, w * 0.0028);
        ctx.stroke();
      });
      // Soft valley mist bands drifting gently
      for (let b = 0; b < 3; b++) {
        const my = h * (0.58 + b * 0.12);
        const drift = Math.sin(time * 0.35 + b * 1.8) * w * 0.06;
        ctx.globalAlpha = alpha * 0.42;
        ctx.beginPath();
        ctx.ellipse(w * 0.5 + drift, my, w * 0.65, h * 0.045, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }
    case "flowingRiver": {
      ctx.save();
      // Rolling hills backdrop
      ctx.globalAlpha = alpha * 0.65;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.54);
      ctx.quadraticCurveTo(w * 0.28, h * 0.38, w * 0.56, h * 0.5);
      ctx.quadraticCurveTo(w * 0.82, h * 0.4, w, h * 0.52);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      // Winding S-curve river ribbon widening toward viewer
      ctx.globalAlpha = Math.min(0.75, alpha * 1.45);
      ctx.beginPath();
      ctx.moveTo(w * 0.46, h * 0.48);
      ctx.bezierCurveTo(w * 0.25, h * 0.62, w * 0.72, h * 0.74, w * 0.2, h);
      ctx.lineTo(w * 0.82, h);
      ctx.bezierCurveTo(w * 0.92, h * 0.74, w * 0.45, h * 0.62, w * 0.54, h * 0.48);
      ctx.closePath();
      ctx.fill();
      // Animated shimmering water glints
      ctx.lineWidth = Math.max(1.5, w * 0.0036);
      for (let r = 0; r < 10; r++) {
        const t = (r / 10 + (time * 0.14) % 1) % 1;
        const ry = h * (0.5 + t * 0.48);
        const cx = w * (0.5 + Math.sin(t * Math.PI * 2) * 0.12);
        const rw = w * (0.04 + t * 0.18);
        ctx.globalAlpha = Math.min(0.9, alpha * 2.1 * Math.sin(t * Math.PI));
        ctx.beginPath();
        ctx.moveTo(cx - rw, ry);
        ctx.quadraticCurveTo(cx, ry + Math.sin(time * 2 + r) * 4, cx + rw, ry);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case "bloomingFlowers": {
      ctx.save();
      const spots = [
        [0.14, 0.16, 0.11, 6],
        [0.86, 0.18, 0.12, 8],
        [0.12, 0.82, 0.13, 7],
        [0.88, 0.8, 0.11, 6],
        [0.26, 0.08, 0.07, 5],
        [0.74, 0.9, 0.08, 6],
        [0.06, 0.5, 0.08, 6],
        [0.94, 0.48, 0.09, 5],
      ];
      spots.forEach(([sx, sy, sr, petals], idx) => {
        const cx = w * sx;
        const cy = h * sy + Math.sin(time * 0.8 + idx) * 4;
        const r = Math.min(w, h) * sr;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(time * (idx % 2 === 0 ? 0.08 : -0.08) + idx);
        for (let p = 0; p < petals; p++) {
          ctx.rotate((Math.PI * 2) / petals);
          ctx.globalAlpha = Math.min(0.62, alpha * 1.15);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(r * 0.36, -r * 0.32, r * 0.38, -r * 0.86, 0, -r);
          ctx.bezierCurveTo(-r * 0.38, -r * 0.86, -r * 0.36, -r * 0.32, 0, 0);
          ctx.fill();
          ctx.globalAlpha = Math.min(0.9, alpha * 2.0);
          ctx.stroke();
        }
        ctx.globalAlpha = Math.min(0.95, alpha * 2.3);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
      break;
    }
    case "roseGarden": {
      ctx.save();
      // Sweeping organic vine arcs along top & bottom edges
      ctx.lineWidth = Math.max(1.6, w * 0.0038);
      ctx.globalAlpha = alpha * 1.35;
      ctx.beginPath();
      ctx.moveTo(-20, h * 0.14);
      ctx.bezierCurveTo(w * 0.25, h * 0.02, w * 0.72, h * 0.24, w + 20, h * 0.08);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-20, h * 0.88);
      ctx.bezierCurveTo(w * 0.32, h * 0.76, w * 0.68, h * 0.96, w + 20, h * 0.84);
      ctx.stroke();
      // Layered spiral rose blooms
      const roses = [
        [0.14, 0.12, 0.09],
        [0.84, 0.11, 0.1],
        [0.5, 0.13, 0.07],
        [0.16, 0.85, 0.1],
        [0.85, 0.86, 0.09],
        [0.48, 0.88, 0.07],
      ];
      roses.forEach(([rx, ry, rr], idx) => {
        const cx = w * rx;
        const cy = h * ry + Math.sin(time * 0.6 + idx * 1.3) * 3;
        const r = Math.min(w, h) * rr;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(time * 0.06 + idx);
        for (let ring = 3; ring >= 1; ring--) {
          const rad = r * (ring / 3);
          const count = 5 + ring;
          for (let p = 0; p < count; p++) {
            const ang = (p * Math.PI * 2) / count + ring * 0.4;
            ctx.globalAlpha = Math.min(0.75, alpha * (0.75 + (4 - ring) * 0.38));
            ctx.beginPath();
            ctx.arc(
              Math.cos(ang) * rad * 0.45,
              Math.sin(ang) * rad * 0.45,
              rad * 0.46,
              0,
              Math.PI * 2
            );
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.restore();
      });
      ctx.restore();
      break;
    }
    case "lotusPond": {
      ctx.save();
      const basePool = h * 0.78;
      // Expanding pond water ripples
      ctx.lineWidth = Math.max(1.2, w * 0.0028);
      for (let i = 0; i < 4; i++) {
        const phase = ((time * 0.25 + i * 0.25) % 1);
        const rx = w * (0.1 + phase * 0.38);
        const ry = rx * 0.24;
        ctx.globalAlpha = alpha * (1.2 - phase * 1.1);
        ctx.beginPath();
        ctx.ellipse(w * 0.5, basePool, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Floating lily pads
      const pads = [
        [0.18, 0.84, 0.12],
        [0.82, 0.82, 0.13],
        [0.34, 0.74, 0.075],
        [0.68, 0.75, 0.08],
      ];
      pads.forEach(([px, py, pr]) => {
        const r = Math.min(w, h) * pr;
        ctx.globalAlpha = alpha * 0.85;
        ctx.beginPath();
        ctx.moveTo(w * px, h * py);
        ctx.arc(w * px, h * py, r, 0.25, Math.PI * 2 - 0.15);
        ctx.closePath();
        ctx.fill();
      });
      // Radiant lotus flowers
      const lotuses = [
        [0.2, 0.82, 0.085],
        [0.8, 0.8, 0.095],
        [0.5, 0.14, 0.09],
      ];
      lotuses.forEach(([lx, ly, lr], idx) => {
        const cx = w * lx;
        const cy = h * ly + Math.sin(time * 0.9 + idx) * 3;
        const r = Math.min(w, h) * lr;
        ctx.save();
        ctx.translate(cx, cy);
        for (let p = -3; p <= 3; p++) {
          ctx.save();
          ctx.rotate(p * 0.28);
          ctx.globalAlpha = Math.min(0.82, alpha * (1.6 - Math.abs(p) * 0.18));
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(r * 0.34, -r * 0.45, r * 0.25, -r * 0.9, 0, -r);
          ctx.bezierCurveTo(-r * 0.25, -r * 0.9, -r * 0.34, -r * 0.45, 0, 0);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      });
      ctx.restore();
      break;
    }
    case "cherryBlossom": {
      ctx.save();
      ctx.lineWidth = Math.max(2.2, w * 0.0055);
      // Graceful arching branch from top-left
      ctx.globalAlpha = Math.min(0.85, alpha * 1.55);
      ctx.beginPath();
      ctx.moveTo(-10, h * 0.04);
      ctx.bezierCurveTo(w * 0.22, h * 0.1, w * 0.34, h * 0.18, w * 0.56, h * 0.14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(w + 10, h * 0.08);
      ctx.bezierCurveTo(w * 0.78, h * 0.16, w * 0.68, h * 0.24, w * 0.48, h * 0.22);
      ctx.stroke();
      // Clusters of 5-petal sakura blossoms
      const buds = [
        [0.1, 0.07, 0.05],
        [0.2, 0.11, 0.06],
        [0.32, 0.16, 0.052],
        [0.44, 0.15, 0.048],
        [0.54, 0.14, 0.042],
        [0.88, 0.11, 0.055],
        [0.76, 0.17, 0.06],
        [0.64, 0.22, 0.052],
        [0.52, 0.22, 0.044],
        [0.15, 0.85, 0.045],
        [0.85, 0.86, 0.05],
      ];
      buds.forEach(([bx, by, br], idx) => {
        const cx = w * bx + Math.sin(time * 0.7 + idx) * 3;
        const cy = h * by + Math.cos(time * 0.5 + idx) * 2;
        const r = Math.min(w, h) * br;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(time * 0.1 + idx * 0.8);
        for (let p = 0; p < 5; p++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.globalAlpha = Math.min(0.82, alpha * 1.75);
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.55, r * 0.32, r * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = Math.min(0.95, alpha * 2.2);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();
      break;
    }
    case "valleySunrise": {
      ctx.save();
      const sunX = w * 0.5;
      const sunY = h * 0.34;
      const sunR = Math.min(w, h) * 0.16;
      // Glowing sunrise disc & concentric light rings
      ctx.globalAlpha = Math.min(0.8, alpha * 1.6);
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * (0.96 + Math.sin(time * 0.8) * 0.04), 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, w * 0.0028);
      for (let g = 1; g <= 3; g++) {
        ctx.globalAlpha = alpha * (1.0 - g * 0.25);
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunR * (1.35 + g * 0.48), 0, Math.PI * 2);
        ctx.stroke();
      }
      // Rolling green valley hills flanking central valley gap
      ctx.globalAlpha = alpha * 0.85;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.54);
      ctx.quadraticCurveTo(w * 0.26, h * 0.42, w * 0.5, h * 0.62);
      ctx.quadraticCurveTo(w * 0.74, h * 0.42, w, h * 0.54);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      // Foreground terrace ridge
      ctx.globalAlpha = alpha * 1.25;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.32, h * 0.66, w * 0.64, h * 0.78);
      ctx.quadraticCurveTo(w * 0.86, h * 0.72, w, h * 0.76);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }
    case "minimalFrame":
    default: {
      const pad = Math.min(w, h) * 0.08;
      ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
      const r = Math.min(w, h) * 0.015;
      ctx.beginPath();
      ctx.arc(w / 2, pad, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h - pad, r, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: IslamicTheme,
  time: number,
  intensity: number
) {
  if (theme.particles === "none" || intensity <= 2) return;
  const count = Math.round(((intensity / 100) * 46) + 8);
  ctx.save();
  ctx.fillStyle = theme.accentColor;
  ctx.strokeStyle = theme.accentColor;

  for (let i = 0; i < count; i++) {
    const seed = i * 97.31;
    const xBase = (Math.sin(seed) * 0.5 + 0.5) * w;
    const yBase = (Math.cos(seed * 1.37) * 0.5 + 0.5) * h;

    if (theme.particles === "stars") {
      const twinkle = 0.25 + 0.75 * Math.abs(Math.sin(time * (0.6 + (i % 4) * 0.3) + seed));
      const r = (i % 5 === 0 ? 2.4 : 1.3) * (w / 540);
      ctx.globalAlpha = twinkle * 0.75;
      ctx.beginPath();
      ctx.arc(xBase, yBase, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme.particles === "shootingStars") {
      const cycle = ((time * 0.4 + i * 0.73) % 4);
      if (cycle < 1.2) {
        const p = cycle / 1.2;
        const sx = (xBase + p * w * 0.45) % w;
        const sy = (yBase * 0.65 + p * h * 0.28) % h;
        const len = 36 * (w / 720);
        ctx.globalAlpha = Math.sin(p * Math.PI) * 0.45;
        ctx.lineWidth = Math.max(1, w / 520);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - len, sy - len * 0.55);
        ctx.stroke();
      }
      if (i % 2 === 0) {
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(xBase, yBase, 1.3 * (w / 540), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme.particles === "fireflies") {
      const fx = xBase + Math.sin(time * 0.9 + seed) * 28;
      const fy = yBase + Math.cos(time * 0.65 + seed) * 22;
      const glowPulse = 0.25 + 0.75 * Math.abs(Math.sin(time * 1.4 + seed));
      const r = (3.5 + (i % 3) * 2) * (w / 540);
      ctx.globalAlpha = glowPulse * 0.4;
      ctx.beginPath();
      ctx.arc(fx, fy, r * 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = glowPulse * 0.85;
      ctx.beginPath();
      ctx.arc(fx, fy, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme.particles === "dust" || theme.particles === "lanterns") {
      const speed = 12 + (i % 7) * 5;
      const y = (yBase - time * speed + h * 10) % h;
      const x = xBase + Math.sin(time * 0.7 + seed) * 14;
      const r = (theme.particles === "lanterns" ? 3.5 + (i % 3) * 2.2 : 1.5 + (i % 3)) * (w / 540);
      ctx.globalAlpha = theme.particles === "lanterns" ? 0.32 : 0.28;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme.particles === "bokeh") {
      const x = xBase + Math.sin(time * 0.28 + seed) * 22;
      const y = yBase + Math.cos(time * 0.22 + seed) * 18;
      const r = (14 + (i % 5) * 11) * (w / 540);
      ctx.globalAlpha = 0.05;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    } else if (theme.particles === "rain") {
      const speed = 180 + (i % 5) * 40;
      const y = (yBase + time * speed) % (h + 40) - 20;
      const x = xBase;
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = Math.max(1, w / 680);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 2, y + 18 * (h / 960));
      ctx.stroke();
    } else if (theme.particles === "goldSparks") {
      const speed = 28 + (i % 6) * 10;
      const y = (yBase - time * speed + h * 20) % h;
      const drift = Math.sin(time * 1.6 + seed) * 20 * (w / 720);
      const x = (xBase + drift + w) % w;
      const flicker = 0.35 + 0.65 * Math.abs(Math.sin(time * 3.2 + seed));
      const r = (1.6 + (i % 4) * 1.2) * (w / 540);
      ctx.globalAlpha = flicker * 0.72;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = flicker * 0.95;
      ctx.fillStyle = "#FFF4D2";
      ctx.beginPath();
      ctx.arc(x, y, r * 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = theme.accentColor;
    } else if (theme.particles === "moonDust") {
      const x = (xBase + Math.sin(time * 0.45 + seed) * 18 * (w / 720) + w) % w;
      const y = (yBase + Math.cos(time * 0.38 + seed * 0.7) * 14 * (h / 960) + h) % h;
      const shimmer = 0.2 + 0.8 * Math.pow(Math.abs(Math.sin(time * 1.15 + seed)), 2);
      const r = (1.4 + (i % 3) * 0.9) * (w / 540);
      ctx.globalAlpha = shimmer * 0.68;
      ctx.fillStyle = i % 3 === 0 ? "#EBF2FF" : theme.accentColor;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (i % 6 === 0 && shimmer > 0.55) {
        drawStarPolygon(ctx, x, y, 4, r * 3.4, r * 0.8);
        ctx.globalAlpha = shimmer * 0.52;
        ctx.fill();
      }
      ctx.fillStyle = theme.accentColor;
    } else if (theme.particles === "crescents" || theme.particles === "petals") {
      const speed = 16 + (i % 5) * 6;
      const y = (yBase + time * speed) % h;
      const x = xBase + Math.sin(time * 0.65 + seed) * 18;
      ctx.globalAlpha = 0.26;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time * 0.3 + seed);
      ctx.beginPath();
      ctx.ellipse(0, 0, 4 * (w / 540), 2 * (w / 540), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

function drawFrameBorder(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: IslamicTheme
) {
  if (theme.borderStyle === "none") return;
  ctx.save();
  ctx.strokeStyle = theme.accentColor;
  const pad = Math.min(w, h) * 0.055;
  ctx.lineWidth = Math.max(1, w / 480);

  if (theme.borderStyle === "doubleGold") {
    ctx.globalAlpha = 0.42;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    ctx.globalAlpha = 0.22;
    ctx.strokeRect(pad + 8, pad + 8, w - (pad + 8) * 2, h - (pad + 8) * 2);
  } else if (theme.borderStyle === "minimalLine") {
    ctx.globalAlpha = 0.35;
    const midY1 = h * 0.12;
    const midY2 = h * 0.88;
    ctx.beginPath();
    ctx.moveTo(w * 0.24, midY1);
    ctx.lineTo(w * 0.76, midY1);
    ctx.moveTo(w * 0.24, midY2);
    ctx.lineTo(w * 0.76, midY2);
    ctx.stroke();
  } else if (theme.borderStyle === "cornerOrnament") {
    ctx.globalAlpha = 0.55;
    const L = Math.min(w, h) * 0.09;
    const corners = [
      [pad, pad, 1, 1],
      [w - pad, pad, -1, 1],
      [pad, h - pad, 1, -1],
      [w - pad, h - pad, -1, -1],
    ];
    corners.forEach(([x, y, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(x + dx * L, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * L);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + dx * 10, y + dy * 10, 3, 0, Math.PI * 2);
      ctx.stroke();
    });
  } else if (theme.borderStyle === "starCorners") {
    ctx.globalAlpha = 0.45;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    const sr = Math.min(w, h) * 0.022;
    [
      [pad, pad],
      [w - pad, pad],
      [pad, h - pad],
      [w - pad, h - pad],
    ].forEach(([cx, cy]) => {
      drawStarPolygon(ctx, cx, cy, 8, sr, sr * 0.48);
      ctx.fillStyle = theme.accentColor;
      ctx.fill();
    });
  } else if (theme.borderStyle === "floralBand") {
    ctx.globalAlpha = 0.36;
    [pad, h - pad].forEach((yLine) => {
      ctx.beginPath();
      ctx.moveTo(pad, yLine);
      ctx.lineTo(w - pad, yLine);
      ctx.stroke();
      for (let x = pad + 20; x < w - pad - 10; x += 28) {
        ctx.beginPath();
        ctx.arc(x, yLine, 3, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  } else if (theme.borderStyle === "pointedMihrab" || theme.borderStyle === "doubleArch") {
    ctx.globalAlpha = 0.42;
    const layers = theme.borderStyle === "doubleArch" ? [0, 10] : [0];
    layers.forEach((off, idx) => {
      const p = pad + off;
      const left = p;
      const right = w - p;
      const bottom = h - p;
      const spring = p + h * 0.16;
      ctx.globalAlpha = idx === 0 ? 0.46 : 0.24;
      ctx.beginPath();
      ctx.moveTo(left, bottom);
      ctx.lineTo(left, spring);
      ctx.bezierCurveTo(left, p + h * 0.06, w / 2 - w * 0.14, p + 6, w / 2, p);
      ctx.bezierCurveTo(w / 2 + w * 0.14, p + 6, right, p + h * 0.06, right, spring);
      ctx.lineTo(right, bottom);
      ctx.closePath();
      ctx.stroke();
    });
  } else if (theme.borderStyle === "archTop") {
    ctx.globalAlpha = 0.42;
    const left = pad;
    const right = w - pad;
    const bottom = h - pad;
    const spring = pad + h * 0.14;
    ctx.beginPath();
    ctx.moveTo(left, bottom);
    ctx.lineTo(left, spring);
    ctx.quadraticCurveTo(left, pad, w / 2, pad);
    ctx.quadraticCurveTo(right, pad, right, spring);
    ctx.lineTo(right, bottom);
    ctx.closePath();
    ctx.stroke();
  } else if (theme.borderStyle === "manuscript") {
    ctx.globalAlpha = 0.35;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);
    const d = Math.min(w, h) * 0.018;
    drawStarPolygon(ctx, w / 2, pad, 4, d, d * 0.45);
    ctx.fillStyle = theme.accentColor;
    ctx.fill();
    drawStarPolygon(ctx, w / 2, h - pad, 4, d, d * 0.45);
    ctx.fill();
  }

  ctx.restore();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const cleaned = text.trim();
  if (!cleaned) return [];
  const paragraphs = cleaned.split(/\n+/);
  const allLines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/);
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
      } else {
        if (current) allLines.push(current);
        current = word;
      }
    }
    if (current) allLines.push(current);
  }
  return allLines;
}

interface FooterLayout {
  badgeScale: number;
  isArabicBadge: boolean;
  badgeCy: number;
  badgeH: number;
  badgeTopY: number;
  vizBaseY: number;
  vizMaxH: number;
  vizTopY: number;
  textSafeTop: number;
  textSafeBottom: number;
}

function computeFooterLayout(
  w: number,
  h: number,
  settings: ProjectSettings,
  scale: number
): FooterLayout {
  const aspectCompact = h < w;
  const badgeScale = aspectCompact ? scale * 0.88 : scale;
  const rawLabel =
    settings.creatorHandle.trim() || "۞ قَارِئ مُحَمَّد عِمْرَان رَحِيمِي ۞";
  const isArabicBadge = /[\u0600-\u06FF]/.test(rawLabel);
  const badgeH = Math.round((isArabicBadge ? 46 : 38) * badgeScale);
  const badgeCy = aspectCompact ? h * 0.925 : h * 0.935;
  const badgeTopY = badgeCy - badgeH / 2;

  const anchorBottomY = settings.showHandle
    ? badgeTopY - Math.round(6 * badgeScale)
    : h * 0.94;

  let vizMaxH = Math.min(h * 0.028, 34 * badgeScale);
  let vizBaseY = anchorBottomY - vizMaxH / 2;
  let vizTopY = anchorBottomY;

  if (settings.visualizer === "bars") {
    vizMaxH = Math.min(h * 0.028, 34 * badgeScale);
    vizBaseY = anchorBottomY - vizMaxH / 2;
    vizTopY = vizBaseY - vizMaxH / 2;
  } else if (settings.visualizer === "line") {
    vizMaxH = Math.min(h * 0.018, 22 * badgeScale);
    vizBaseY = anchorBottomY - Math.round(10 * badgeScale);
    vizTopY = vizBaseY - vizMaxH;
  } else if (settings.visualizer === "ring") {
    const maxRingOuter = Math.min(w, h) * 0.03 * 1.4;
    vizMaxH = maxRingOuter * 2;
    vizBaseY = anchorBottomY - maxRingOuter;
    vizTopY = vizBaseY - maxRingOuter;
  }

  const textSafeTop = h * 0.07;
  const textSafeBottom =
    settings.visualizer !== "none" || settings.showHandle
      ? vizTopY - Math.round(14 * scale)
      : h * 0.92;

  return {
    badgeScale,
    isArabicBadge,
    badgeCy,
    badgeH,
    badgeTopY,
    vizBaseY,
    vizMaxH,
    vizTopY,
    textSafeTop,
    textSafeBottom,
  };
}

function drawVisualizer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: IslamicTheme,
  settings: ProjectSettings,
  levels: number[],
  time: number,
  footer: FooterLayout
) {
  if (settings.visualizer === "none") return;
  ctx.save();
  ctx.fillStyle = theme.accentColor;
  ctx.strokeStyle = theme.accentColor;

  const hasEnergy = levels.some((v) => v > 0.09);

  if (settings.visualizer === "bars") {
    const barCount = 26;
    const totalW = Math.min(w * 0.5, 360 * (w / 720));
    const gap = totalW / (barCount * 2.15);
    const barW = Math.max(2, (totalW - gap * (barCount - 1)) / barCount);
    const baseY = footer.vizBaseY;
    const maxH = footer.vizMaxH;
    const startX = (w - totalW) / 2;

    for (let i = 0; i < barCount; i++) {
      const live = levels[i % levels.length] || 0;
      const idle = 0.16 + 0.18 * Math.abs(Math.sin(time * 2.2 + i * 0.42));
      const amp = hasEnergy ? Math.max(0.12, Math.min(1, live * 1.15)) : idle;
      const bh = Math.max(3, amp * maxH);
      ctx.globalAlpha = 0.45 + amp * 0.52;
      const bx = startX + i * (barW + gap);
      const by = baseY - bh / 2;
      ctx.beginPath();
      ctx.roundRect(bx, by, barW, bh, barW);
      ctx.fill();
    }
  } else if (settings.visualizer === "line") {
    const width = w * 0.54;
    const startX = (w - width) / 2;
    const baseY = footer.vizBaseY;
    ctx.lineWidth = Math.max(1.5, w / 340);
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = startX + t * width;
      const envelope = Math.sin(t * Math.PI);
      const live = levels[Math.floor(t * (levels.length - 1))] || 0;
      const wave = hasEnergy
        ? Math.sin(t * 16 + time * 5) * live * footer.vizMaxH
        : Math.sin(t * 10 + time * 2.4) * (footer.vizMaxH * 0.38);
      const y = baseY + wave * envelope;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (settings.visualizer === "ring") {
    const avg = hasEnergy
      ? Math.min(1, levels.reduce((a, b) => a + b, 0) / levels.length)
      : 0.16 + 0.08 * Math.sin(time * 2.0);
    const cx = w / 2;
    const cy = footer.vizBaseY;
    const r = Math.min(w, h) * (0.016 + avg * 0.013);
    ctx.globalAlpha = 0.58;
    ctx.lineWidth = Math.max(1.5, w / 380);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

// 12 completely distinct cinematic animated lighting effects per theme
function drawUniqueLightEffect(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: IslamicTheme,
  time: number,
  effect: LightEffectType
) {
  if (effect === "softVignette") {
    // Pure editorial quiet gallery glow (no harsh rays!)
    ctx.save();
    ctx.globalCompositeOperation = theme.isLight ? "multiply" : "screen";
    const breathe = 0.08 + 0.03 * Math.sin(time * 0.55);
    const rg = ctx.createRadialGradient(w * 0.5, h * 0.44, 0, w * 0.5, h * 0.44, w * 0.72);
    rg.addColorStop(0, `${theme.accentColor}${Math.round(breathe * 255).toString(16).padStart(2, "0")}`);
    rg.addColorStop(1, "transparent");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.globalCompositeOperation = theme.isLight ? "multiply" : "screen";

  switch (effect) {
    case "godRays": {
      const originX = w * 0.22 + Math.sin(time * 0.24) * (w * 0.05);
      const originY = -h * 0.08;
      for (let i = 0; i < 5; i++) {
        const spread = 0.28 + i * 0.14 + Math.sin(time * 0.35 + i * 1.1) * 0.03;
        const len = h * 1.28;
        const halfW = w * (0.035 + (i % 2) * 0.025);
        const ex = originX + Math.cos(spread + 0.75) * len;
        const ey = originY + Math.sin(spread + 0.75) * len;
        const grad = ctx.createLinearGradient(originX, originY, ex, ey);
        grad.addColorStop(0, `${theme.accentColor}2E`);
        grad.addColorStop(0.5, `${theme.accentColor}0F`);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(originX - halfW * 0.3, originY);
        ctx.lineTo(originX + halfW * 0.3, originY);
        ctx.lineTo(ex + halfW * 2.2, ey);
        ctx.lineTo(ex - halfW * 2.2, ey);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case "auroraVeil": {
      for (let band = 0; band < 3; band++) {
        const baseY = h * (0.18 + band * 0.16);
        const amp = h * (0.055 + band * 0.015);
        const freq = 0.0055 + band * 0.0018;
        const phase = time * (0.32 + band * 0.11) + band * 2.1;
        const color = band === 1 ? theme.accentColor : theme.radialGlowColor;
        const grad = ctx.createLinearGradient(0, baseY - amp * 2, 0, baseY + h * 0.22);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(0.45, `${color}${band === 1 ? "2C" : "36"}`);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += Math.max(16, w / 28)) {
          const y = baseY + Math.sin(x * freq + phase) * amp + Math.cos(x * freq * 0.5 - phase * 0.6) * (amp * 0.45);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case "horizonDawn": {
      const pulse = 0.85 + 0.15 * Math.sin(time * 0.45);
      const hy = h * 0.88;
      const g = ctx.createRadialGradient(w * 0.5, hy, 0, w * 0.5, hy, w * 1.15 * pulse);
      g.addColorStop(0, `${theme.accentColor}52`);
      g.addColorStop(0.35, `${theme.radialGlowColor}38`);
      g.addColorStop(0.75, "transparent");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Soft sweeping horizon glow line
      const lineG = ctx.createLinearGradient(0, hy - h * 0.08, 0, hy + h * 0.04);
      lineG.addColorStop(0, "transparent");
      lineG.addColorStop(0.6, `${theme.accentColor}30`);
      lineG.addColorStop(1, "transparent");
      ctx.fillStyle = lineG;
      ctx.fillRect(0, hy - h * 0.08, w, h * 0.12);
      break;
    }

    case "prismCaustics": {
      const jewels = ["#E05A6D", "#3CB3A8", "#5E8BE0", theme.accentColor];
      for (let i = 0; i < 6; i++) {
        const px = ((i * 0.21 + 0.08) + Math.sin(time * 0.35 + i * 1.7) * 0.09) * w;
        const py = ((i * 0.15 + 0.14) + Math.cos(time * 0.28 + i * 1.3) * 0.07) * h;
        const rw = w * (0.14 + (i % 3) * 0.05);
        const rh = rw * 0.55;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-0.55 + Math.sin(time * 0.2 + i) * 0.18);
        const col = jewels[i % jewels.length];
        const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, rw);
        pg.addColorStop(0, `${col}2C`);
        pg.addColorStop(0.6, `${col}10`);
        pg.addColorStop(1, "transparent");
        ctx.fillStyle = pg;
        ctx.beginPath();
        ctx.ellipse(0, 0, rw, rh, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case "lanternGlow": {
      const lanterns = [
        { x: w * 0.18, y: h * 0.28, sway: Math.sin(time * 0.65) * 18 * (w / 720) },
        { x: w * 0.82, y: h * 0.24, sway: Math.sin(time * 0.58 + 1.4) * 16 * (w / 720) },
        { x: w * 0.5, y: h * 0.15, sway: Math.sin(time * 0.45 + 2.8) * 12 * (w / 720) },
      ];
      lanterns.forEach((l, idx) => {
        const flicker = 0.86 + 0.14 * Math.sin(time * 3.1 + idx * 2.2);
        const radius = w * (idx === 2 ? 0.42 : 0.36) * flicker;
        const lg = ctx.createRadialGradient(l.x + l.sway, l.y, 0, l.x + l.sway, l.y, radius);
        lg.addColorStop(0, `${theme.accentColor}4D`);
        lg.addColorStop(0.35, `${theme.accentColor}1E`);
        lg.addColorStop(1, "transparent");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(l.x + l.sway, l.y, radius, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case "crescentBeam": {
      const mx = w * 0.78;
      const my = h * 0.16;
      const halo = ctx.createRadialGradient(mx, my, 0, mx, my, w * 0.55);
      halo.addColorStop(0, "#EBF2FF40");
      halo.addColorStop(0.3, `${theme.accentColor}22`);
      halo.addColorStop(1, "transparent");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // Single poetic diagonal silver-gold moonbeam
      const beamG = ctx.createLinearGradient(mx, my, w * 0.14, h * 0.88);
      beamG.addColorStop(0, "#F0F5FF2A");
      beamG.addColorStop(0.55, `${theme.accentColor}10`);
      beamG.addColorStop(1, "transparent");
      ctx.fillStyle = beamG;
      ctx.beginPath();
      ctx.moveTo(mx - w * 0.04, my - w * 0.04);
      ctx.lineTo(mx + w * 0.05, my + w * 0.05);
      ctx.lineTo(w * 0.34, h);
      ctx.lineTo(-w * 0.08, h);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case "mirroredWater": {
      const startY = h * 0.66;
      const strips = 14;
      for (let i = 0; i < strips; i++) {
        const t = i / strips;
        const y = startY + t * (h - startY);
        const rippleW = w * (0.28 + t * 0.44) * (0.85 + 0.15 * Math.sin(time * 1.4 + i * 0.9));
        const shiftX = Math.sin(time * 0.9 + i * 0.75) * w * 0.06;
        const alphaHex = Math.round((0.18 - t * 0.11) * 255).toString(16).padStart(2, "0");
        ctx.fillStyle = `${theme.accentColor}${alphaHex}`;
        ctx.beginPath();
        ctx.roundRect(w / 2 - rippleW / 2 + shiftX, y, rippleW, Math.max(2, h * 0.008), 99);
        ctx.fill();
      }
      break;
    }

    case "incenseWisps": {
      ctx.lineCap = "round";
      for (let k = 0; k < 4; k++) {
        const startX = w * (0.26 + k * 0.16);
        ctx.beginPath();
        for (let step = 0; step <= 26; step++) {
          const p = step / 26;
          const y = h * (0.98 - p * 0.92);
          const x =
            startX +
            Math.sin(p * 6.5 - time * 0.95 + k * 1.8) * (w * 0.075 * (0.4 + p)) +
            Math.cos(p * 3.2 + time * 0.4 + k) * (w * 0.03);
          if (step === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const wg = ctx.createLinearGradient(0, h, 0, h * 0.06);
        wg.addColorStop(0, "transparent");
        wg.addColorStop(0.3, `${theme.accentColor}28`);
        wg.addColorStop(0.75, `${theme.radialGlowColor}1A`);
        wg.addColorStop(1, "transparent");
        ctx.strokeStyle = wg;
        ctx.lineWidth = w * (0.045 + (k % 2) * 0.025);
        ctx.stroke();
      }
      break;
    }

    case "starBurst": {
      const cx = w * 0.5;
      const cy = h * 0.42;
      const maxR = Math.max(w, h) * 0.72;
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.075);
      const rays = 12;
      for (let i = 0; i < rays; i++) {
        ctx.save();
        ctx.rotate((i / rays) * Math.PI * 2);
        const rg = ctx.createLinearGradient(0, 0, maxR, 0);
        rg.addColorStop(0, `${theme.accentColor}${i % 2 === 0 ? "26" : "16"}`);
        rg.addColorStop(0.55, `${theme.accentColor}0A`);
        rg.addColorStop(1, "transparent");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(0, -w * 0.006);
        ctx.lineTo(maxR, -w * 0.065);
        ctx.lineTo(maxR, w * 0.065);
        ctx.lineTo(0, w * 0.006);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case "sideWindow": {
      // Slanted diagonal mashrabiya window sun-slats sweeping gently across
      const shift = Math.sin(time * 0.25) * w * 0.04;
      for (let i = 0; i < 6; i++) {
        const y0 = h * (0.06 + i * 0.145);
        const slatH = h * 0.062;
        const sg = ctx.createLinearGradient(0, y0, w * 0.92, y0 + h * 0.26);
        sg.addColorStop(0, `${theme.accentColor}2A`);
        sg.addColorStop(0.5, `${theme.accentColor}12`);
        sg.addColorStop(1, "transparent");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(-w * 0.05 + shift, y0);
        ctx.lineTo(w * 1.05 + shift, y0 + h * 0.24);
        ctx.lineTo(w * 1.05 + shift, y0 + h * 0.24 + slatH);
        ctx.lineTo(-w * 0.05 + shift, y0 + slatH);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case "pulseHalo": {
      const cx = w * 0.5;
      const cy = h * 0.44;
      for (let ring = 0; ring < 3; ring++) {
        const cycle = (time * 0.22 + ring / 3) % 1;
        const r = Math.min(w, h) * (0.14 + cycle * 0.65);
        const fade = Math.sin(cycle * Math.PI) * 0.24;
        ctx.strokeStyle = theme.accentColor;
        ctx.globalAlpha = fade;
        ctx.lineWidth = Math.max(1.5, w * 0.012 * (1 - cycle * 0.6));
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case "ramadanGarland": {
      // Draped Ramadan fairy-light & mini fanous canopy along the top arch
      ctx.strokeStyle = theme.accentColor;
      ctx.lineWidth = Math.max(1, w / 520);
      const strands = [
        { y0: h * 0.05, sag: h * 0.09, count: 9 },
        { y0: h * 0.02, sag: h * 0.14, count: 7 },
      ];
      strands.forEach((st, sIdx) => {
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        ctx.moveTo(0, st.y0);
        ctx.quadraticCurveTo(w / 2, st.y0 + st.sag * 1.4, w, st.y0);
        ctx.stroke();
        for (let i = 1; i <= st.count; i++) {
          const t = i / (st.count + 1);
          const bx = t * w;
          const by =
            (1 - t) * (1 - t) * st.y0 +
            2 * (1 - t) * t * (st.y0 + st.sag * 1.4) +
            t * t * st.y0;
          const twinkle = 0.55 + 0.45 * Math.sin(time * (2.6 + sIdx * 0.8) + i * 1.3);
          const glowR = w * (0.048 + (i % 2) * 0.014) * twinkle;
          const lg = ctx.createRadialGradient(bx, by + 10 * (w / 720), 0, bx, by + 10 * (w / 720), glowR);
          lg.addColorStop(0, "#FFF4D266");
          lg.addColorStop(0.35, `${theme.accentColor}38`);
          lg.addColorStop(1, "transparent");
          ctx.globalAlpha = 1;
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(bx, by + 10 * (w / 720), glowR, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#FFF6DC";
          ctx.globalAlpha = 0.72 * twinkle;
          ctx.beginPath();
          ctx.arc(bx, by + 10 * (w / 720), Math.max(2, w * 0.0055), 0, Math.PI * 2);
          ctx.fill();
        }
      });
      break;
    }

    case "qadrBurst": {
      // Descending silver-gold celestial rays for Laylatul Qadr ("Peace until dawn")
      const cols = 7;
      for (let i = 0; i < cols; i++) {
        const bx = w * (0.08 + (i / (cols - 1)) * 0.84) + Math.sin(time * 0.35 + i) * w * 0.025;
        const beamW = w * (0.05 + (i % 2) * 0.035);
        const pulse = 0.6 + 0.4 * Math.sin(time * 0.85 + i * 1.4);
        const g = ctx.createLinearGradient(bx, 0, bx, h * 0.88);
        g.addColorStop(0, i % 2 === 0 ? `rgba(235,242,255,${0.26 * pulse})` : `${theme.accentColor}40`);
        g.addColorStop(0.45, `${theme.accentColor}16`);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(bx - beamW * 0.32, 0);
        ctx.lineTo(bx + beamW * 0.32, 0);
        ctx.lineTo(bx + beamW * 1.45, h * 0.92);
        ctx.lineTo(bx - beamW * 1.45, h * 0.92);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case "iftarEmbers": {
      // Warm sunset amber radiance breathing up from bottom horizon like Maghrib lanterns
      const wave = 0.88 + 0.12 * Math.sin(time * 0.72);
      const rg = ctx.createRadialGradient(w * 0.5, h * 1.02, 0, w * 0.5, h * 0.96, w * 0.95 * wave);
      rg.addColorStop(0, `${theme.accentColor}66`);
      rg.addColorStop(0.32, `#D9793B33`);
      rg.addColorStop(0.7, `${theme.radialGlowColor}1A`);
      rg.addColorStop(1, "transparent");
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, w, h);

      // Gentle glowing side candle shimmer
      [0.2, 0.8].forEach((xr, idx) => {
        const flicker = 0.8 + 0.2 * Math.sin(time * 4.2 + idx * 2.5);
        const cg = ctx.createRadialGradient(w * xr, h * 0.84, 0, w * xr, h * 0.84, w * 0.22 * flicker);
        cg.addColorStop(0, "#FFE4A644");
        cg.addColorStop(1, "transparent");
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(w * xr, h * 0.84, w * 0.22 * flicker, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case "crescentEclipse": {
      // Luminous golden-silver lunar corona halo in upper center sky
      const cx = w * 0.5;
      const cy = h * 0.18;
      const r = Math.min(w, h) * 0.125;
      const breathe = 1 + 0.06 * Math.sin(time * 0.9);
      const cg = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 3.1 * breathe);
      cg.addColorStop(0, `${theme.accentColor}52`);
      cg.addColorStop(0.35, `#FFF3CC26`);
      cg.addColorStop(1, "transparent");
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 3.1 * breathe, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = theme.accentColor;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = Math.max(1.5, w / 360);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.15 * breathe, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.18;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.55, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

// 7 distinct true 3D perspective-projected sacred geometry motifs (+ none3D)
function drawUnique3DMotif(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: IslamicTheme,
  time: number,
  motif: DepthMotifType
) {
  if (motif === "none3D") return;

  ctx.save();
  const cx = w / 2;
  const cy = h * 0.44;
  const radius = Math.min(w, h) * 0.31;
  const fov = Math.min(w, h) * 1.6;
  const rotY = time * 0.32;
  const rotX = 0.4 + Math.sin(time * 0.2) * 0.14;

  const project = (x: number, y: number, z: number, ry = rotY, rx = rotX) => {
    const x1 = x * Math.cos(ry) - z * Math.sin(ry);
    const z1 = x * Math.sin(ry) + z * Math.cos(ry);
    const y2 = y * Math.cos(rx) - z1 * Math.sin(rx);
    const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
    const scale = fov / (fov + z2 + radius);
    return { px: cx + x1 * scale, py: cy + y2 * scale, s: scale };
  };

  ctx.strokeStyle = theme.accentColor;
  ctx.fillStyle = theme.accentColor;
  ctx.lineWidth = Math.max(1, w / 520);

  switch (motif) {
    case "octagram3D": {
      for (let ringIdx = 0; ringIdx < 2; ringIdx++) {
        const tilt = ringIdx === 0 ? 0 : Math.PI / 2;
        ctx.beginPath();
        for (let i = 0; i <= 16; i++) {
          const a = (i / 16) * Math.PI * 2;
          const r = i % 2 === 0 ? radius : radius * 0.68;
          const rx = Math.cos(a) * r;
          const ry = ringIdx === 0 ? Math.sin(a) * r : 0;
          const rz = ringIdx === 0 ? 0 : Math.sin(a) * r;
          const { px, py } = project(
            rx,
            ry * Math.cos(tilt * 0.4) - rz * Math.sin(tilt * 0.4),
            ry * Math.sin(tilt * 0.4) + rz * Math.cos(tilt * 0.4)
          );
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.globalAlpha = theme.isLight ? 0.16 : 0.22;
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const p = project(Math.cos(a) * radius, Math.sin(a) * radius * 0.25, Math.sin(a) * radius);
        ctx.globalAlpha = 0.18 + Math.max(0, (p.s - 0.5) * 0.45);
        ctx.beginPath();
        ctx.arc(p.px, p.py, Math.max(1.5, 3.2 * p.s * (w / 720)), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "astrolabe3D": {
      // Three tilted brass armillary sphere meridian rings
      const tilts = [
        { ry: rotY, rx: 0.35 },
        { ry: rotY * 0.7 + 1.1, rx: -0.78 },
        { ry: -rotY * 0.55, rx: 1.18 },
      ];
      tilts.forEach((t, idx) => {
        const rr = radius * (1.06 - idx * 0.16);
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2;
          const p = project(Math.cos(a) * rr, Math.sin(a) * rr, 0, t.ry, t.rx);
          if (i === 0) ctx.moveTo(p.px, p.py);
          else ctx.lineTo(p.px, p.py);
        }
        ctx.globalAlpha = theme.isLight ? 0.16 : 0.23 - idx * 0.03;
        ctx.stroke();
      });
      // Center north-star point
      ctx.globalAlpha = 0.34;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(2, 4 * (w / 720)), 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "domeWire3D": {
      // Ribbed Ottoman mosque dome lattice slowly spinning above
      const domeR = radius * 1.18;
      const domeTopY = -domeR * 0.55;
      ctx.globalAlpha = theme.isLight ? 0.14 : 0.18;
      for (let m = 0; m < 10; m++) {
        const lon = (m / 10) * Math.PI * 2;
        ctx.beginPath();
        for (let i = 0; i <= 14; i++) {
          const lat = (i / 14) * (Math.PI * 0.55);
          const x = Math.cos(lon) * Math.sin(lat) * domeR;
          const y = domeTopY + (1 - Math.cos(lat)) * domeR * 0.85;
          const z = Math.sin(lon) * Math.sin(lat) * domeR;
          const p = project(x, y, z, time * 0.16, 0.28);
          if (i === 0) ctx.moveTo(p.px, p.py);
          else ctx.lineTo(p.px, p.py);
        }
        ctx.stroke();
      }
      for (let latIdx = 1; latIdx <= 3; latIdx++) {
        const lat = (latIdx / 4) * (Math.PI * 0.55);
        const rr = Math.sin(lat) * domeR;
        const y = domeTopY + (1 - Math.cos(lat)) * domeR * 0.85;
        ctx.beginPath();
        for (let i = 0; i <= 36; i++) {
          const a = (i / 36) * Math.PI * 2;
          const p = project(Math.cos(a) * rr, y, Math.sin(a) * rr, time * 0.16, 0.28);
          if (i === 0) ctx.moveTo(p.px, p.py);
          else ctx.lineTo(p.px, p.py);
        }
        ctx.stroke();
      }
      break;
    }

    case "lanternSwing3D": {
      // Twin delicate 3D geometric fanous lanterns swaying gently near top edges
      const items = [
        { ax: w * 0.18, len: h * 0.22, phase: 0, size: w * 0.055 },
        { ax: w * 0.82, len: h * 0.18, phase: 1.9, size: w * 0.048 },
      ];
      items.forEach((it) => {
        const swing = Math.sin(time * 0.85 + it.phase) * 0.09;
        const lx = it.ax + Math.sin(swing) * it.len;
        const ly = Math.cos(swing) * it.len;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(-swing * 0.7);
        ctx.globalAlpha = theme.isLight ? 0.22 : 0.34;
        ctx.beginPath();
        ctx.moveTo(0, -it.len * 1.15);
        ctx.lineTo(0, 0);
        ctx.stroke();

        // Lantern hexagonal cage
        const s = it.size;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(s * 0.7, s * 0.65);
        ctx.lineTo(s * 0.55, s * 1.65);
        ctx.lineTo(0, s * 2.15);
        ctx.lineTo(-s * 0.55, s * 1.65);
        ctx.lineTo(-s * 0.7, s * 0.65);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, s * 2.15);
        ctx.stroke();
        ctx.globalAlpha *= 0.28;
        ctx.fill();
        ctx.restore();
      });
      break;
    }

    case "crescentOrbit3D": {
      ctx.globalAlpha = theme.isLight ? 0.16 : 0.24;
      for (let k = 0; k < 2; k++) {
        const rx = k === 0 ? 1.1 : -1.05;
        const ry = time * (k === 0 ? 0.25 : -0.19);
        const rr = radius * (k === 0 ? 1.15 : 0.82);
        ctx.beginPath();
        for (let i = 0; i <= 40; i++) {
          const a = (i / 40) * Math.PI * 2;
          const p = project(Math.cos(a) * rr, 0, Math.sin(a) * rr, ry, rx);
          if (i === 0) ctx.moveTo(p.px, p.py);
          else ctx.lineTo(p.px, p.py);
        }
        ctx.stroke();
        // Orbiting bright star bead
        const ba = time * (k === 0 ? 0.7 : -0.55) + k * 2.4;
        const bp = project(Math.cos(ba) * rr, 0, Math.sin(ba) * rr, ry, rx);
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(bp.px, bp.py, Math.max(2, 4.2 * bp.s * (w / 720)), 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = theme.isLight ? 0.16 : 0.24;
      }
      break;
    }

    case "muqarnasTunnel3D": {
      // Receding perspective sacred square-octagon arch portal
      const layers = 6;
      for (let i = 0; i < layers; i++) {
        const phase = ((time * 0.2 + i / layers) % 1);
        const s = Math.pow(phase, 1.35);
        const r = Math.min(w, h) * (0.06 + s * 0.62);
        ctx.globalAlpha = Math.sin(phase * Math.PI) * (theme.isLight ? 0.15 : 0.22);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(s * 0.45 + (i % 2) * (Math.PI / 8));
        ctx.strokeRect(-r, -r, r * 2, r * 2);
        ctx.rotate(Math.PI / 4);
        ctx.strokeRect(-r, -r, r * 2, r * 2);
        ctx.restore();
      }
      break;
    }

    case "petalsSpiral3D": {
      // Floating 3D golden geometric diamond helix rising softly around canvas
      const count = 18;
      for (let i = 0; i < count; i++) {
        const t = ((i / count) + time * 0.08) % 1;
        const y = (t - 0.5) * h * 0.86;
        const angle = t * Math.PI * 4 + i * 0.4;
        const rr = radius * (0.75 + 0.35 * Math.sin(t * Math.PI));
        const p = project(Math.cos(angle) * rr, y, Math.sin(angle) * rr, 0, 0.22);
        const d = Math.max(3, 8 * p.s * (w / 720));
        ctx.globalAlpha = Math.sin(t * Math.PI) * (theme.isLight ? 0.24 : 0.34);
        ctx.beginPath();
        ctx.moveTo(p.px, p.py - d);
        ctx.lineTo(p.px + d * 0.72, p.py);
        ctx.lineTo(p.px, p.py + d);
        ctx.lineTo(p.px - d * 0.72, p.py);
        ctx.closePath();
        ctx.stroke();
      }
      break;
    }

    case "hilalStar3D": {
      // Iconic Ramadan glowing crescent moon floating in upper sky with orbiting 3D Islamic star
      const moonX = w * 0.5;
      const moonY = h * 0.2;
      const mr = Math.min(w, h) * 0.082;
      const bob = Math.sin(time * 0.8) * 6 * (w / 720);
      ctx.save();
      ctx.translate(moonX, moonY + bob);
      ctx.globalAlpha = theme.isLight ? 0.42 : 0.58;
      // Glowing crescent via offscreen-style arc pair
      ctx.beginPath();
      ctx.arc(0, 0, mr, 0.35 * Math.PI, 1.65 * Math.PI, false);
      ctx.quadraticCurveTo(mr * 0.38, 0, Math.cos(0.35 * Math.PI) * mr, Math.sin(0.35 * Math.PI) * mr);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Orbiting 8-point Ramadan star
      const oa = time * 0.65;
      const sx = Math.cos(oa) * mr * 1.45;
      const sy = Math.sin(oa) * mr * 0.52;
      const scaleS = 0.75 + 0.35 * Math.sin(oa);
      ctx.globalAlpha = 0.45 + 0.35 * scaleS;
      drawStarPolygon(ctx, sx, sy, 8, mr * 0.22 * scaleS, mr * 0.1 * scaleS);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "fanousCluster3D": {
      // Cascading triple 3D pierced brass Ramadan lanterns swaying in parallax depth
      const cluster = [
        { ax: w * 0.14, len: h * 0.24, phase: 0.2, size: w * 0.052, alpha: 0.42 },
        { ax: w * 0.86, len: h * 0.2, phase: 1.8, size: w * 0.048, alpha: 0.38 },
        { ax: w * 0.5, len: h * 0.1, phase: 3.1, size: w * 0.036, alpha: 0.3 },
      ];
      cluster.forEach((it) => {
        const swing = Math.sin(time * 0.9 + it.phase) * 0.085;
        const lx = it.ax + Math.sin(swing) * it.len;
        const ly = Math.cos(swing) * it.len;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(-swing * 0.65);
        ctx.globalAlpha = theme.isLight ? it.alpha * 0.65 : it.alpha;
        ctx.beginPath();
        ctx.moveTo(0, -it.len * 1.25);
        ctx.lineTo(0, 0);
        ctx.stroke();

        const s = it.size;
        // Dome top + pierced hexagonal cage + finial
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(s * 0.68, s * 0.52);
        ctx.lineTo(s * 0.58, s * 1.55);
        ctx.lineTo(0, s * 2.15);
        ctx.lineTo(-s * 0.58, s * 1.55);
        ctx.lineTo(-s * 0.68, s * 0.52);
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-s * 0.68, s * 0.52);
        ctx.lineTo(s * 0.68, s * 0.52);
        ctx.moveTo(-s * 0.58, s * 1.55);
        ctx.lineTo(s * 0.58, s * 1.55);
        ctx.stroke();

        const lg = ctx.createRadialGradient(0, s * 1.05, 1, 0, s * 1.05, s * 1.3);
        lg.addColorStop(0, `${theme.accentColor}AA`);
        lg.addColorStop(1, "transparent");
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(0, s * 1.05, s * 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      break;
    }

    case "prayerBeads3D": {
      // Flowing 3D Tasbih prayer bead necklace orbiting calmly around the verse
      const beads = 22;
      const rx = radius * 1.25;
      const ry = radius * 0.62;
      for (let i = 0; i < beads; i++) {
        const a = (i / beads) * Math.PI * 2 + time * 0.24;
        const p = project(Math.cos(a) * rx, Math.sin(a) * ry, Math.sin(a) * rx * 0.65, 0.25, 0.32);
        const br = Math.max(2, (i % 7 === 0 ? 5.6 : 3.2) * p.s * (w / 720));
        ctx.globalAlpha = 0.14 + Math.max(0, (p.s - 0.52) * 0.58);
        ctx.beginPath();
        ctx.arc(p.px, p.py, br, 0, Math.PI * 2);
        if (i % 7 === 0) ctx.fill();
        else ctx.stroke();
      }
      break;
    }

    case "archColonnade3D": {
      // Receding perspective Islamic pointed-arch Ramadan corridor glowing warmly into distance
      const layers = 5;
      for (let i = 0; i < layers; i++) {
        const phase = (time * 0.18 + i / layers) % 1;
        const s = 0.22 + Math.pow(phase, 1.3) * 0.85;
        const aw = w * 0.72 * s;
        const ah = h * 0.78 * s;
        const topY = h * 0.5 - ah * 0.52;
        const baseY = h * 0.5 + ah * 0.5;
        const springY = topY + ah * 0.34;
        ctx.globalAlpha = Math.sin(phase * Math.PI) * (theme.isLight ? 0.18 : 0.28);
        ctx.beginPath();
        ctx.moveTo(cx - aw / 2, baseY);
        ctx.lineTo(cx - aw / 2, springY);
        ctx.bezierCurveTo(cx - aw / 2, topY + ah * 0.14, cx - aw * 0.14, topY + 6, cx, topY);
        ctx.bezierCurveTo(cx + aw * 0.14, topY + 6, cx + aw / 2, topY + ah * 0.14, cx + aw / 2, springY);
        ctx.lineTo(cx + aw / 2, baseY);
        ctx.stroke();
      }
      break;
    }
  }

  ctx.restore();
}

export interface RenderFrameParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  theme: IslamicTheme;
  slide: VideoSlide | null;
  slideProgress: number; // 0..1 within current slide
  globalTime: number; // seconds
  settings: ProjectSettings;
  audioLevels: number[];
}

export function renderVideoFrame({
  ctx,
  width: w,
  height: h,
  theme,
  slide,
  slideProgress,
  globalTime,
  settings,
  audioLevels,
}: RenderFrameParams) {
  const scale = w / 720;

  // 1. Base Gradient
  const rad = (theme.gradientAngle * Math.PI) / 180;
  const x0 = w / 2 - Math.cos(rad) * (w * 0.6);
  const y0 = h / 2 - Math.sin(rad) * (h * 0.6);
  const x1 = w / 2 + Math.cos(rad) * (w * 0.6);
  const y1 = h / 2 + Math.sin(rad) * (h * 0.6);
  const bgGrad = ctx.createLinearGradient(x0, y0, x1, y1);
  bgGrad.addColorStop(0, theme.bgStops[0]);
  bgGrad.addColorStop(0.52, theme.bgStops[1]);
  bgGrad.addColorStop(1, theme.bgStops[2]);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // 1.5 Optional User-Uploaded Photo or Video Background (rendered inside video & export!)
  if (settings.customBgUrl && (settings.customBgOpacity ?? 85) > 0) {
    const bgAlpha = Math.max(0, Math.min(1, (settings.customBgOpacity ?? 85) / 100));
    if (settings.customBgType === "video") {
      const vid = preloadBackdropVideo(settings.customBgUrl);
      if (vid && vid.readyState >= 2 && vid.videoWidth > 0 && vid.videoHeight > 0) {
        ctx.save();
        ctx.globalAlpha = bgAlpha;
        const vidAspect = vid.videoWidth / vid.videoHeight;
        const canvasAspect = w / h;
        let dw = w;
        let dh = h;
        if (vidAspect > canvasAspect) {
          dw = dh * vidAspect;
        } else {
          dh = dw / vidAspect;
        }
        ctx.drawImage(vid, (w - dw) / 2, (h - dh) / 2, dw, dh);
        ctx.restore();
        const vScrim = ctx.createLinearGradient(0, 0, 0, h);
        vScrim.addColorStop(0, theme.isLight ? "rgba(246,242,233,0.22)" : "rgba(4,7,6,0.28)");
        vScrim.addColorStop(0.5, theme.isLight ? "rgba(246,242,233,0.44)" : "rgba(4,7,6,0.48)");
        vScrim.addColorStop(1, theme.isLight ? "rgba(246,242,233,0.52)" : "rgba(4,7,6,0.62)");
        ctx.fillStyle = vScrim;
        ctx.fillRect(0, 0, w, h);
      }
    } else {
      const customImg = preloadBackdrop(settings.customBgUrl);
      if (customImg && customImg.complete && customImg.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = bgAlpha;
        const zoom = settings.kenBurns
          ? 1.03 + 0.06 * (0.5 + 0.5 * Math.sin(globalTime * 0.25))
          : 1.0;
        const imgAspect = customImg.naturalWidth / customImg.naturalHeight;
        const canvasAspect = w / h;
        let dw = w * zoom;
        let dh = h * zoom;
        if (imgAspect > canvasAspect) {
          dw = dh * imgAspect;
        } else {
          dh = dw / imgAspect;
        }
        const driftX = settings.kenBurns ? Math.sin(globalTime * 0.18) * 12 * scale : 0;
        const driftY = settings.kenBurns ? Math.cos(globalTime * 0.14) * 8 * scale : 0;
        ctx.drawImage(customImg, (w - dw) / 2 + driftX, (h - dh) / 2 + driftY, dw, dh);
        ctx.restore();
        const iScrim = ctx.createLinearGradient(0, 0, 0, h);
        iScrim.addColorStop(0, theme.isLight ? "rgba(246,242,233,0.22)" : "rgba(4,7,6,0.26)");
        iScrim.addColorStop(0.5, theme.isLight ? "rgba(246,242,233,0.44)" : "rgba(4,7,6,0.46)");
        iScrim.addColorStop(1, theme.isLight ? "rgba(246,242,233,0.52)" : "rgba(4,7,6,0.62)");
        ctx.fillStyle = iScrim;
        ctx.fillRect(0, 0, w, h);
      }
    }
  }

  // 2. Optional Photographic or 1,000 Luxury Graded Backdrop with slow Ken Burns drift
  if (!settings.customBgUrl && settings.backdropPhoto !== "none" && settings.backdropOpacity > 0) {
    const asset = resolveBackdrop(settings.backdropPhoto);
    if (asset?.src) {
      const img = preloadBackdrop(asset.src);
      if (img && img.complete && img.naturalWidth > 0) {
        const lux = asset.luxury;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, settings.backdropOpacity / 100));
        if (lux?.filter && "filter" in ctx) {
          ctx.filter = lux.filter;
        }
        const zoom = settings.kenBurns
          ? 1.03 + 0.07 * (0.5 + 0.5 * Math.sin(globalTime * 0.25))
          : 1.0;
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const canvasAspect = w / h;
        let dw = w * zoom;
        let dh = h * zoom;
        if (imgAspect > canvasAspect) {
          dw = dh * imgAspect;
        } else {
          dh = dw / imgAspect;
        }
        const driftX = settings.kenBurns ? Math.sin(globalTime * 0.18) * 14 * scale : 0;
        const driftY = settings.kenBurns ? Math.cos(globalTime * 0.14) * 10 * scale : 0;
        ctx.drawImage(img, (w - dw) / 2 + driftX, (h - dh) / 2 + driftY, dw, dh);
        if ("filter" in ctx) {
          ctx.filter = "none";
        }
        ctx.restore();

        // Bespoke 3-stop luxury color grade tint
        if (lux) {
          ctx.save();
          ctx.globalCompositeOperation = lux.tintBlend;
          ctx.globalAlpha = lux.tintOpacity;
          const luxGrad = ctx.createLinearGradient(0, 0, w * 0.4, h);
          luxGrad.addColorStop(0, lux.tintTop);
          luxGrad.addColorStop(0.5, lux.tintMid);
          luxGrad.addColorStop(1, lux.tintBottom);
          ctx.fillStyle = luxGrad;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();

          // Bespoke directional key-light aura
          ctx.save();
          ctx.globalCompositeOperation = lux.tone === "light" ? "soft-light" : "screen";
          const lgx = lux.glowX * w;
          const lgy = lux.glowY * h;
          const lr = Math.max(w, h) * lux.glowRadius;
          const lAura = ctx.createRadialGradient(lgx, lgy, 0, lgx, lgy, lr);
          lAura.addColorStop(0, `${lux.glowColor}44`);
          lAura.addColorStop(1, "transparent");
          ctx.fillStyle = lAura;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();

          // Subtle luxury architectural / luminous overlay finish
          if (lux.accentOverlay !== "none") {
            ctx.save();
            ctx.strokeStyle = lux.accentColor;
            ctx.fillStyle = lux.accentColor;
            if (lux.accentOverlay === "archFrame") {
              ctx.globalAlpha = 0.28;
              ctx.lineWidth = Math.max(1.2, 1.8 * scale);
              const pad = w * 0.08;
              ctx.beginPath();
              ctx.moveTo(pad, h - pad);
              ctx.lineTo(pad, h * 0.3);
              ctx.quadraticCurveTo(pad, h * 0.09, w / 2, pad * 0.72);
              ctx.quadraticCurveTo(w - pad, h * 0.09, w - pad, h * 0.3);
              ctx.lineTo(w - pad, h - pad);
              ctx.stroke();
            } else if (lux.accentOverlay === "cornerFiligree") {
              ctx.globalAlpha = 0.34;
              ctx.lineWidth = Math.max(1.2, 1.6 * scale);
              const p = w * 0.065;
              const L = w * 0.11;
              [
                [p, p, 1, 1],
                [w - p, p, -1, 1],
                [p, h - p, 1, -1],
                [w - p, h - p, -1, -1],
              ].forEach(([cx, cy, dx, dy]) => {
                ctx.beginPath();
                ctx.moveTo(cx + dx * L, cy);
                ctx.lineTo(cx, cy);
                ctx.lineTo(cx, cy + dy * L);
                ctx.stroke();
              });
            } else if (lux.accentOverlay === "starHalo") {
              ctx.globalAlpha = 0.18;
              ctx.lineWidth = Math.max(1, 1.2 * scale);
              ctx.beginPath();
              ctx.arc(w / 2, h * 0.36, Math.min(w, h) * 0.32, 0, Math.PI * 2);
              ctx.stroke();
              ctx.globalAlpha = 0.1;
              ctx.beginPath();
              ctx.arc(w / 2, h * 0.36, Math.min(w, h) * 0.4, 0, Math.PI * 2);
              ctx.stroke();
            } else if (lux.accentOverlay === "goldDust") {
              for (let d = 0; d < 22; d++) {
                const px = ((Math.sin(d * 73.1 + lux.index) * 0.5 + 0.5) * w);
                const py = ((Math.cos(d * 41.7 + lux.index) * 0.5 + 0.5) * h);
                const r = (1.1 + (d % 3) * 1.1) * scale;
                ctx.globalAlpha = 0.16 + 0.16 * Math.abs(Math.sin(globalTime * 1.2 + d));
                ctx.beginPath();
                ctx.arc(px, py, r, 0, Math.PI * 2);
                ctx.fill();
              }
            } else if (lux.accentOverlay === "horizonMist") {
              const mg = ctx.createLinearGradient(0, h * 0.62, 0, h);
              mg.addColorStop(0, "transparent");
              mg.addColorStop(1, `${lux.glowColor}33`);
              ctx.fillStyle = mg;
              ctx.fillRect(0, h * 0.62, w, h * 0.38);
            } else if (lux.accentOverlay === "prismSheen") {
              ctx.globalCompositeOperation = "screen";
              const pg = ctx.createLinearGradient(0, 0, w, h * 0.65);
              pg.addColorStop(0, `${lux.glowColor}1E`);
              pg.addColorStop(0.5, "transparent");
              pg.addColorStop(1, `${lux.accentColor}1E`);
              ctx.fillStyle = pg;
              ctx.fillRect(0, 0, w, h);
            } else if (lux.accentOverlay === "diagonalBeam") {
              ctx.globalCompositeOperation = "screen";
              const bg = ctx.createLinearGradient(w * 0.12, 0, w * 0.78, h * 0.85);
              bg.addColorStop(0, `${lux.accentColor}26`);
              bg.addColorStop(0.6, `${lux.accentColor}0A`);
              bg.addColorStop(1, "transparent");
              ctx.fillStyle = bg;
              ctx.beginPath();
              ctx.moveTo(w * 0.05, 0);
              ctx.lineTo(w * 0.32, 0);
              ctx.lineTo(w * 0.9, h);
              ctx.lineTo(w * 0.35, h);
              ctx.closePath();
              ctx.fill();
            }
            ctx.restore();
          }
        } else {
          // Standard theme color-grade tint for base 32 photos
          ctx.save();
          ctx.globalCompositeOperation = theme.isLight ? "soft-light" : "multiply";
          ctx.globalAlpha = theme.isLight ? 0.25 : 0.34;
          const gradeGrad = ctx.createLinearGradient(x0, y0, x1, y1);
          gradeGrad.addColorStop(0, theme.bgStops[0]);
          gradeGrad.addColorStop(1, theme.radialGlowColor);
          ctx.fillStyle = gradeGrad;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }

        // Crisp center readability contrast scrim while keeping rich edges visible
        const scrim = ctx.createLinearGradient(0, 0, 0, h);
        scrim.addColorStop(0, theme.isLight ? "rgba(246,242,233,0.2)" : "rgba(5,8,8,0.22)");
        scrim.addColorStop(0.5, theme.isLight ? "rgba(246,242,233,0.48)" : "rgba(5,8,8,0.46)");
        scrim.addColorStop(1, theme.isLight ? "rgba(246,242,233,0.56)" : "rgba(5,8,8,0.6)");
        ctx.fillStyle = scrim;
        ctx.fillRect(0, 0, w, h);
      }
    }
  }

  // 3. Soft Celestial Radial Glow
  const gx = theme.radialGlowPos[0] * w;
  const gy = theme.radialGlowPos[1] * h;
  const glowGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.max(w, h) * 0.65);
  glowGrad.addColorStop(0, `${theme.radialGlowColor}66`);
  glowGrad.addColorStop(1, "transparent");
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, w, h);

  // 3.5 Unique Theme-Matched Light & Atmosphere Effect (12 distinct FX)
  if (settings.lightRays !== false) {
    const activeLight: LightEffectType =
      settings.lightEffectOverride && settings.lightEffectOverride !== "theme"
        ? settings.lightEffectOverride
        : theme.lightEffect;
    drawUniqueLightEffect(ctx, w, h, theme, globalTime, activeLight);
  }

  // 4. Procedural Islamic Geometry / Architecture Pattern
  drawIslamicPattern(ctx, w, h, theme, globalTime, settings.patternOpacityOverride / 100);

  // 4.5 Unique Theme-Matched 3D Sacred Geometry Motif (8 distinct FX)
  if (settings.depth3D !== false) {
    const activeMotif: DepthMotifType =
      settings.depthMotifOverride && settings.depthMotifOverride !== "theme"
        ? settings.depthMotifOverride
        : theme.depthMotif;
    drawUnique3DMotif(ctx, w, h, theme, globalTime, activeMotif);
  }

  // 5. Animated Atmospheric Particles
  drawParticles(ctx, w, h, theme, globalTime, settings.particleIntensity);

  // 6. Soft Edge Vignette
  if (settings.vignetteStrength > 0) {
    const vAlpha = (settings.vignetteStrength / 100) * 0.58;
    const vg = ctx.createRadialGradient(
      w / 2,
      h / 2,
      Math.min(w, h) * 0.28,
      w / 2,
      h / 2,
      Math.max(w, h) * 0.72
    );
    vg.addColorStop(0, "transparent");
    vg.addColorStop(1, theme.isLight ? `rgba(60,48,30,${vAlpha * 0.35})` : `rgba(0,0,0,${vAlpha})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  }

  // 7. Ornamental Frame Border
  drawFrameBorder(ctx, w, h, theme);

  // Compute footer geometry first & draw audio tracker + creator nameplate BELOW/BEHIND text layer
  // so no Ayah or Tarjuma letter can ever be hidden under the audio tracker
  const footerLayout = computeFooterLayout(w, h, settings, scale);

  drawVisualizer(ctx, w, h, theme, settings, audioLevels, globalTime, footerLayout);

  if (settings.showHandle) {
    const rawLabel =
      settings.creatorHandle.trim() || "۞ قَارِئ مُحَمَّد عِمْرَان رَحِيمِي ۞";
    drawOrnamentalSignatureBadge(ctx, w, h, theme, rawLabel, globalTime, scale, footerLayout);
  }

  // 8. Captivating Quran Ayat Animations & Text Captions (always drawn ABOVE footer layer)
  if (slide) {
    const anim = settings.ayatAnimation || "celestialReveal";

    // Smooth entry/exit envelope
    let envelope = 1;
    const enterT = Math.min(1, slideProgress / 0.16);
    const enterEase = 1 - Math.pow(1 - enterT, 3);
    const exitT = slideProgress > 0.88 ? Math.max(0, (1 - slideProgress) / 0.12) : 1;
    envelope = enterEase * exitT;

    let textScaleX = 1;
    let textScaleY = 1;
    let floatY = 0;

    if (anim === "celestialReveal") {
      textScaleX = 0.94 + 0.06 * enterEase;
      textScaleY = 0.94 + 0.06 * enterEase;
      floatY = (1 - enterEase) * 20 * scale + Math.sin(globalTime * 1.4) * 3 * scale;
    } else if (anim === "zoomMajesty") {
      const z = 0.9 + slideProgress * 0.14;
      textScaleX = z;
      textScaleY = z;
      floatY = (1 - enterEase) * 14 * scale;
    } else if (anim === "floatingLight") {
      floatY = Math.sin(globalTime * 1.8) * 10 * scale;
    } else if (anim === "perspectiveRise") {
      textScaleX = 0.88 + 0.12 * enterEase;
      textScaleY = 0.45 + 0.55 * enterEase;
      floatY = (1 - enterEase) * 48 * scale;
    } else if (anim === "ramadanGlow") {
      const z = 0.96 + 0.04 * enterEase + Math.sin(globalTime * 1.1) * 0.012;
      textScaleX = z;
      textScaleY = z;
      floatY = (1 - enterEase) * 26 * scale + Math.sin(globalTime * 1.3) * 4 * scale;
    } else if (anim === "hilalReveal") {
      textScaleX = 0.92 + 0.08 * enterEase;
      textScaleY = 0.92 + 0.08 * enterEase;
      floatY = (1 - enterEase) * -18 * scale + Math.sin(globalTime * 1.2) * 3 * scale;
    } else if (anim === "fadeSerene") {
      floatY = (1 - enterEase) * 10 * scale;
    } else {
      floatY = (1 - enterEase) * 14 * scale;
    }

    const rawMainLen = slide.arabic.trim().length;
    const rawSubLen =
      slide.translation.trim().length +
      (slide.urduTranslation?.trim().length || 0) +
      (slide.hindiTranslation?.trim().length || 0);
    const isLongContent = rawMainLen > 120 || rawMainLen + rawSubLen > 240;
    const widthRatio = isLongContent ? 0.9 : 0.84;
    const sidePad = (1 - widthRatio) / 2;
    const contentWidth = w * widthRatio;
    const centerX =
      settings.textAlign === "left"
        ? w * sidePad
        : settings.textAlign === "right"
        ? w * (1 - sidePad)
        : w / 2;

    const arabicPreset = getArabicFontPreset(settings.arabicFont);
    const urduPreset = getUrduFontPreset(settings.urduFont);
    const mainText = slide.arabic.trim();
    const hasArabicScript = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(mainText);
    const hasUrduLetters = /[پچٹڈڑژگےںۂھک]/.test(mainText);
    const hasHindiScript = /[\u0900-\u097F]/.test(mainText);
    const isMainRtl = hasArabicScript;
    const isMainUrdu = hasArabicScript && hasUrduLetters;
    const isMainLatin = !hasArabicScript && !hasHindiScript;

    const baseSizeFactor = isMainLatin
      ? 0.88
      : isMainUrdu
      ? 1.02 * urduPreset.sizeScale
      : hasHindiScript
      ? 0.9
      : arabicPreset.sizeScale * 1.18;
    const baseMainLineMult = isMainUrdu
      ? urduPreset.lineHeightMult
      : isMainLatin
      ? 1.34
      : hasHindiScript
      ? 1.44
      : Math.max(1.52, arabicPreset.lineHeightMult);
    const baseArabicSize = Math.round(
      settings.arabicFontSize * baseSizeFactor * scale * (w < h ? 1.02 : 0.92)
    );
    const baseTransSize = Math.round(settings.translationFontSize * scale * (w < h ? 1.06 : 0.96));

    const mainFontFamily = isMainUrdu
      ? urduPreset.family
      : hasHindiScript
      ? `"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`
      : isMainLatin
      ? theme.fontPair === "modern"
        ? `"Plus Jakarta Sans", system-ui, sans-serif`
        : `"Cormorant Garamond", Georgia, serif`
      : arabicPreset.family;
    const mainWeight = isMainLatin
      ? 800
      : hasHindiScript
      ? 800
      : isMainUrdu
      ? Math.max(700, Number(urduPreset.weight) || 700)
      : Math.max(700, Number(arabicPreset.weight) || 700);

    const transText = slide.translation.trim();
    const transHasArabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(transText);
    const transHasUrdu = /[پچٹڈڑژگےںۂھک]/.test(transText);
    const transHasHindi = /[\u0900-\u097F]/.test(transText);
    const bodyFontFamily = transHasUrdu
      ? `"Noto Nastaliq Urdu", "Amiri", serif`
      : transHasArabic
      ? `"Amiri", "Traditional Arabic", serif`
      : transHasHindi
      ? `"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`
      : theme.fontPair === "editorial"
      ? `"Cormorant Garamond", Georgia, serif`
      : `"Plus Jakarta Sans", system-ui, sans-serif`;

    const urduRaw = (slide.urduTranslation || "").trim();
    const hindiRaw = (slide.hindiTranslation || "").trim();
    const showUrduLine =
      settings.showUrduTranslation !== false && Boolean(urduRaw) && urduRaw !== transText;
    const showHindiLine =
      settings.showHindiTranslation !== false && Boolean(hindiRaw) && hindiRaw !== transText;

    const activeExtraCount = (showUrduLine ? 1 : 0) + (showHindiLine ? 1 : 0);
    const transScaleAdj = activeExtraCount >= 2 ? 0.94 : activeExtraCount === 1 ? 1.04 : 1.15;
    const urduWeight = Math.max(700, Number(urduPreset.weight) || 700);
    const refFont = `700 ${Math.round((isLongContent ? 18 : 20) * scale)}px "JetBrains Mono", monospace`;

    // Iteratively fit & re-wrap strictly inside safeZone above the audio tracker & creator name
    const safeZoneH = Math.max(h * 0.35, footerLayout.textSafeBottom - footerLayout.textSafeTop);
    const targetMaxH = Math.max(h * 0.32, safeZoneH - Math.round(38 * scale));
    let fitFactor = 1;
    let arabicSize = baseArabicSize;
    let arabicFont = `${mainWeight} ${arabicSize}px ${mainFontFamily}`;
    let effTransSize = Math.round(baseTransSize * transScaleAdj);
    let effTransFont = `700 ${effTransSize}px ${bodyFontFamily}`;
    let urduSize = Math.round(baseTransSize * urduPreset.sizeScale * (activeExtraCount >= 2 ? 1.08 : 1.2));
    let urduFont = `${urduWeight} ${urduSize}px ${urduPreset.family}`;
    let hindiSize = Math.round(baseTransSize * (activeExtraCount >= 2 ? 0.95 : 1.06));
    let hindiFont = `700 ${hindiSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
    let arabicLines: string[] = [];
    let transLines: string[] = [];
    let urduLines: string[] = [];
    let hindiLines: string[] = [];
    let arabicLineH = 0;
    let transLineH = 0;
    let urduLineH = 0;
    let hindiLineH = 0;
    let blockGap = 0;
    let urduGap = 0;
    let hindiGap = 0;
    let refGap = 0;
    let totalH = 0;

    for (let attempt = 0; attempt < 16; attempt++) {
      const compactMode = fitFactor < 0.95 || isLongContent;
      arabicSize = Math.max(Math.round(18 * scale), Math.round(baseArabicSize * fitFactor));
      arabicFont = `${mainWeight} ${arabicSize}px ${mainFontFamily}`;
      effTransSize = Math.max(Math.round(13 * scale), Math.round(baseTransSize * transScaleAdj * fitFactor));
      effTransFont = `700 ${effTransSize}px ${bodyFontFamily}`;
      urduSize = Math.max(
        Math.round(15 * scale),
        Math.round(baseTransSize * urduPreset.sizeScale * (activeExtraCount >= 2 ? 1.08 : 1.2) * fitFactor)
      );
      urduFont = `${urduWeight} ${urduSize}px ${urduPreset.family}`;
      hindiSize = Math.max(
        Math.round(14 * scale),
        Math.round(baseTransSize * (activeExtraCount >= 2 ? 0.95 : 1.06) * fitFactor)
      );
      hindiFont = `700 ${hindiSize}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;

      arabicLines = [];
      if (settings.showArabic && mainText) {
        ctx.font = arabicFont;
        arabicLines = wrapTextLines(ctx, slide.arabic, contentWidth);
      }

      transLines = [];
      if (settings.showTranslation && transText) {
        ctx.font = effTransFont;
        transLines = wrapTextLines(ctx, slide.translation, contentWidth);
      }

      urduLines = [];
      if (showUrduLine) {
        ctx.font = urduFont;
        urduLines = wrapTextLines(ctx, urduRaw, contentWidth);
      }

      hindiLines = [];
      if (showHindiLine) {
        ctx.font = hindiFont;
        hindiLines = wrapTextLines(ctx, hindiRaw, contentWidth);
      }

      const mainLineMult = compactMode
        ? Math.max(isMainUrdu ? 1.38 : 1.3, baseMainLineMult - 0.16)
        : baseMainLineMult;
      arabicLineH = arabicSize * mainLineMult;
      transLineH = effTransSize * (transHasUrdu ? (compactMode ? 1.48 : 1.78) : compactMode ? 1.22 : 1.38);
      urduLineH = urduSize * (compactMode ? 1.34 : Math.max(1.52, urduPreset.lineHeightMult));
      hindiLineH = hindiSize * (compactMode ? 1.26 : 1.44);

      const hasAnySub = transLines.length > 0 || urduLines.length > 0 || hindiLines.length > 0;
      blockGap = arabicLines.length && hasAnySub ? (compactMode ? 16 : activeExtraCount >= 2 ? 24 : 28) * scale : 0;
      urduGap = urduLines.length && transLines.length ? (compactMode ? 22 : 26) * scale : 0;
      hindiGap = hindiLines.length && (transLines.length || urduLines.length) ? (compactMode ? 18 : 22) * scale : 0;
      refGap = settings.showReference && slide.reference ? (compactMode ? 20 : 30) * scale : 0;

      totalH =
        arabicLines.length * arabicLineH +
        blockGap +
        transLines.length * transLineH +
        urduGap +
        urduLines.length * urduLineH +
        hindiGap +
        hindiLines.length * hindiLineH +
        refGap;

      if (totalH <= targetMaxH || fitFactor <= 0.42) break;
      fitFactor = Math.max(0.42, Number((fitFactor - 0.06).toFixed(2)));
    }

    const blockFit = Math.min(1, targetMaxH / Math.max(1, totalH));
    const halfRenderedH = (totalH * blockFit) / 2;
    const safeMidY = (footerLayout.textSafeTop + footerLayout.textSafeBottom) / 2;
    const desiredAnchorY =
      (isLongContent ? safeMidY : Math.min(h * 0.44, safeMidY)) +
      settings.textVerticalOffset * scale;
    const minAnchorY = footerLayout.textSafeTop + Math.round(28 * scale) + halfRenderedH;
    const maxAnchorY = footerLayout.textSafeBottom - halfRenderedH;
    const anchorY =
      minAnchorY <= maxAnchorY
        ? Math.max(minAnchorY, Math.min(maxAnchorY, desiredAnchorY))
        : safeMidY;

    // Behind-Ayah luminous halo effect for celestial / Ramadan signature animations
    if (
      anim === "celestialReveal" ||
      anim === "floatingLight" ||
      anim === "zoomMajesty" ||
      anim === "ramadanGlow" ||
      anim === "hilalReveal"
    ) {
      ctx.save();
      const pulse = 1 + Math.sin(globalTime * 2.1) * 0.08;
      const auraR = Math.min(w, h) * (anim === "ramadanGlow" ? 0.4 : 0.34) * pulse;
      const aura = ctx.createRadialGradient(w / 2, anchorY, 0, w / 2, anchorY, auraR);
      aura.addColorStop(0, anim === "ramadanGlow" ? `${theme.accentColor}38` : `${theme.accentColor}26`);
      aura.addColorStop(0.6, `${theme.accentColor}0E`);
      aura.addColorStop(1, "transparent");
      ctx.globalAlpha = envelope;
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(w / 2, anchorY, auraR, 0, Math.PI * 2);
      ctx.fill();

      if (anim === "floatingLight" || anim === "hilalReveal") {
        ctx.strokeStyle = theme.accentColor;
        ctx.lineWidth = Math.max(1, scale * 1.25);
        ctx.globalAlpha = envelope * (anim === "hilalReveal" ? 0.32 : 0.22);
        const startAng = anim === "hilalReveal" ? -Math.PI * 0.8 + slideProgress * 0.4 : 0;
        const endAng = anim === "hilalReveal" ? startAng + Math.PI * 1.25 * enterEase : Math.PI * 2;
        ctx.beginPath();
        ctx.arc(w / 2, anchorY, auraR * 0.78, startAng, endAng);
        ctx.stroke();
        if (anim === "hilalReveal") {
          const sx = w / 2 + Math.cos(endAng) * auraR * 0.78;
          const sy = anchorY + Math.sin(endAng) * auraR * 0.78;
          ctx.fillStyle = theme.accentColor;
          ctx.globalAlpha = envelope * 0.75;
          drawStarPolygon(ctx, sx, sy, 8, 9 * scale, 4 * scale);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    const outlineColor = theme.isLight ? "rgba(255,252,244,0.82)" : "rgba(0,0,0,0.72)";
    const arabicStrokeW = Math.max(2.2, 3.8 * scale);
    const subStrokeW = Math.max(1.8, 3.0 * scale);

    ctx.save();
    ctx.globalAlpha = envelope;
    ctx.translate(w / 2, anchorY + floatY);
    ctx.scale(textScaleX * blockFit, textScaleY * blockFit);
    ctx.translate(-w / 2, -anchorY);

    ctx.textAlign = settings.textAlign;
    ctx.textBaseline = "middle";

    let cursorY = anchorY - totalH / 2;

    // Ornamental illuminated divider above Arabic
    if (arabicLines.length > 0 || transLines.length > 0) {
      ctx.save();
      ctx.strokeStyle = theme.accentColor;
      ctx.globalAlpha = envelope * 0.78;
      ctx.lineWidth = Math.max(1.4, scale * 1.8);
      const divW = (62 + enterEase * 36) * scale;
      const dx =
        settings.textAlign === "left"
          ? centerX
          : settings.textAlign === "right"
          ? centerX - divW
          : centerX - divW / 2;
      ctx.beginPath();
      ctx.moveTo(dx, cursorY - 26 * scale);
      ctx.lineTo(dx + divW, cursorY - 26 * scale);
      ctx.stroke();
      // Center diamond star emblem
      ctx.fillStyle = theme.accentColor;
      drawStarPolygon(ctx, dx + divW / 2, cursorY - 26 * scale, 4, 6.5 * scale, 2.8 * scale);
      ctx.fill();
      ctx.restore();
    }

    if (arabicLines.length > 0) {
      ctx.save();
      ctx.font = arabicFont;
      ctx.direction = isMainRtl ? "rtl" : "ltr";
      const useShimmer = anim === "goldenShimmer";
      const highlightOn = settings.wordHighlightEnabled !== false;
      const highlightPalette = getWordHighlightPalette(settings.wordHighlightPalette);
      const highlightStyle = settings.wordHighlightStyle || "glow";

      const getWordColor = (idx: number): string => {
        if (highlightPalette.id === "themeAccent" || highlightPalette.colors.length === 0) {
          return theme.accentColor;
        }
        return highlightPalette.colors[idx % highlightPalette.colors.length];
      };

      const allArabicWords = arabicLines.flatMap((line) => line.split(/\s+/).filter(Boolean));
      const timings = computeArabicWordTimings(allArabicWords);
      let activeWordIdx = -1;
      for (let ti = 0; ti < timings.length; ti++) {
        if (slideProgress >= timings[ti].start && slideProgress < timings[ti].end) {
          activeWordIdx = ti;
          break;
        }
      }
      if (activeWordIdx === -1 && slideProgress >= 0.9 && timings.length > 0) {
        activeWordIdx = timings.length - 1;
      }

      if (useShimmer) {
        const sweepPos = ((slideProgress * 1.6) % 1.4) - 0.2;
        const grad = ctx.createLinearGradient(w * (sweepPos - 0.3), 0, w * (sweepPos + 0.3), 0);
        grad.addColorStop(0, theme.primaryTextColor);
        grad.addColorStop(0.5, theme.accentColor);
        grad.addColorStop(1, theme.primaryTextColor);
        ctx.fillStyle = grad;
      } else if (isMainUrdu && urduPreset.gradientStops && !theme.isLight) {
        const uGrad = ctx.createLinearGradient(
          centerX - contentWidth * 0.4,
          cursorY,
          centerX + contentWidth * 0.4,
          cursorY + arabicLines.length * arabicLineH
        );
        uGrad.addColorStop(0, urduPreset.gradientStops[0]);
        uGrad.addColorStop(1, urduPreset.gradientStops[1]);
        ctx.fillStyle = uGrad;
      } else if (isMainUrdu && urduPreset.textColor && !theme.isLight) {
        ctx.fillStyle = urduPreset.textColor;
      } else {
        ctx.fillStyle = theme.isLight ? theme.primaryTextColor : "#FFFDF6";
      }

      const defaultShadowColor =
        !theme.isLight
          ? anim === "celestialReveal" || anim === "ramadanGlow" || anim === "hilalReveal"
            ? `${theme.accentColor}AA`
            : "rgba(0,0,0,0.68)"
          : "rgba(0,0,0,0.12)";
      const defaultShadowBlur = !theme.isLight
        ? (anim === "ramadanGlow" ? 30 : anim === "celestialReveal" || anim === "hilalReveal" ? 24 : 16) *
          scale
        : 6 * scale;
      const arabicStrokeStyle =
        isMainUrdu && urduPreset.strokeColor && !theme.isLight
          ? urduPreset.strokeColor
          : outlineColor;

      if (anim === "typewriterNoor") {
        const fullChars = arabicLines.reduce((acc, l) => acc + l.length, 0);
        const visibleChars = Math.max(
          1,
          Math.floor(Math.min(1, slideProgress / 0.72) * fullChars)
        );
        let remaining = visibleChars;
        const cursorColor = highlightOn
          ? getWordColor(Math.max(0, activeWordIdx))
          : theme.accentColor;
        arabicLines.forEach((line) => {
          const show = line.slice(0, Math.max(0, remaining));
          remaining -= line.length;
          if (show) {
            ctx.save();
            ctx.lineJoin = "round";
            ctx.miterLimit = 2;
            ctx.lineWidth = arabicStrokeW;
            ctx.strokeStyle = arabicStrokeStyle;
            ctx.shadowColor = "transparent";
            ctx.shadowBlur = 0;
            ctx.strokeText(show, centerX, cursorY + arabicLineH / 2);
            ctx.restore();

            ctx.shadowColor = defaultShadowColor;
            ctx.shadowBlur = defaultShadowBlur;
            ctx.fillText(show, centerX, cursorY + arabicLineH / 2);
            if (remaining <= 0 && remaining > -line.length && slideProgress < 0.78) {
              const sw = ctx.measureText(show).width;
              const cx =
                settings.textAlign === "right"
                  ? centerX - sw - 6 * scale
                  : settings.textAlign === "left"
                  ? centerX - 6 * scale
                  : centerX - sw / 2 - 6 * scale;
              ctx.save();
              ctx.fillStyle = cursorColor;
              ctx.shadowColor = cursorColor;
              ctx.shadowBlur = 18 * scale;
              ctx.beginPath();
              ctx.arc(cx, cursorY + arabicLineH / 2, 5 * scale, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            }
          }
          cursorY += arabicLineH;
        });
      } else if (highlightOn || anim === "wordByWord") {
        const isWordReveal = anim === "wordByWord";
        const totalWords = Math.max(1, allArabicWords.length);
        const spaceGap = Math.max(arabicSize * 0.27, ctx.measureText(" ").width);
        let wordIndex = 0;

        arabicLines.forEach((line) => {
          const words = line.split(/\s+/).filter(Boolean);
          const widths = words.map((wd) => ctx.measureText(wd).width);
          const lineW =
            widths.reduce((a, b) => a + b, 0) + spaceGap * Math.max(0, words.length - 1);

          let wordEdge = isMainRtl
            ? settings.textAlign === "right"
              ? centerX
              : settings.textAlign === "left"
              ? centerX + lineW
              : centerX + lineW / 2
            : settings.textAlign === "left"
            ? centerX
            : settings.textAlign === "right"
            ? centerX - lineW
            : centerX - lineW / 2;

          ctx.textAlign = isMainRtl ? "right" : "left";
          words.forEach((word, wi) => {
            const wordW = widths[wi];
            const wordMidX = isMainRtl ? wordEdge - wordW / 2 : wordEdge + wordW / 2;
            const wordMidY = cursorY + arabicLineH / 2;

            const isActive = highlightOn && wordIndex === activeWordIdx;
            const isPast = highlightOn && activeWordIdx >= 0 && wordIndex < activeWordIdx;
            const activeColor = getWordColor(wordIndex);

            let revealAlpha = 1;
            let lift = 0;
            if (isWordReveal) {
              const tStart = timings[wordIndex]?.start ?? (wordIndex / totalWords) * 0.72;
              const local = Math.max(0, Math.min(1, (slideProgress - tStart + 0.04) / 0.12));
              const easedW = 1 - Math.pow(1 - local, 3);
              revealAlpha = easedW;
              lift = (1 - easedW) * 14 * scale;
            }

            if (isActive) {
              const slot = timings[wordIndex];
              const slotLen = Math.max(0.01, (slot?.end || 1) - (slot?.start || 0));
              const localP = Math.max(0, Math.min(1, (slideProgress - (slot?.start || 0)) / slotLen));
              const popCurve = Math.sin(Math.min(1, localP) * Math.PI);
              const activeScale = 1 + popCurve * 0.095;
              const activeLift = -popCurve * 4.5 * scale;

              // Draw backdrop highlight pill / soft glow aura / animated underline
              ctx.save();
              ctx.globalAlpha = envelope * revealAlpha;
              const padX = Math.max(10 * scale, arabicSize * 0.22);
              const padY = Math.max(4 * scale, arabicSize * 0.12);
              const boxW = wordW + padX * 2;
              const boxH = arabicSize * 1.18 + padY;
              const boxX = wordMidX - boxW / 2;
              const boxY = wordMidY + activeLift - boxH / 2;

              if (highlightStyle === "pill") {
                ctx.fillStyle = hexToRgba(activeColor, theme.isLight ? 0.28 : 0.26);
                ctx.strokeStyle = hexToRgba(activeColor, 0.85);
                ctx.lineWidth = Math.max(1.4, 2.0 * scale);
                drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, Math.min(16 * scale, boxH * 0.42));
                ctx.shadowColor = activeColor;
                ctx.shadowBlur = 18 * scale;
                ctx.fill();
                ctx.stroke();
              } else if (highlightStyle === "underline") {
                const barH = Math.max(3.5, 5 * scale);
                const barW = Math.max(16 * scale, wordW * (0.6 + 0.4 * Math.min(1, localP * 1.6)));
                ctx.fillStyle = activeColor;
                ctx.shadowColor = activeColor;
                ctx.shadowBlur = 16 * scale;
                drawRoundedRectPath(
                  ctx,
                  wordMidX - barW / 2,
                  wordMidY + arabicSize * 0.56 + activeLift,
                  barW,
                  barH,
                  barH / 2
                );
                ctx.fill();
              } else {
                // Soft luminous radial aura halo ("glow")
                const haloR = Math.max(boxW * 0.68, arabicSize * 0.98);
                const halo = ctx.createRadialGradient(
                  wordMidX,
                  wordMidY + activeLift,
                  0,
                  wordMidX,
                  wordMidY + activeLift,
                  haloR
                );
                halo.addColorStop(0, hexToRgba(activeColor, theme.isLight ? 0.34 : 0.4));
                halo.addColorStop(0.55, hexToRgba(activeColor, 0.14));
                halo.addColorStop(1, "transparent");
                ctx.fillStyle = halo;
                ctx.beginPath();
                ctx.arc(wordMidX, wordMidY + activeLift, haloR, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();

              // Draw highlighted Arabic word scaled smoothly with crisp bold contour
              ctx.save();
              ctx.globalAlpha = envelope * revealAlpha;
              ctx.translate(wordMidX, wordMidY + lift + activeLift);
              ctx.scale(activeScale, activeScale);
              ctx.textAlign = "center";
              ctx.lineJoin = "round";
              ctx.miterLimit = 2;
              ctx.lineWidth = arabicStrokeW;
              ctx.strokeStyle = theme.isLight ? "rgba(18,16,12,0.8)" : "rgba(0,0,0,0.78)";
              ctx.shadowColor = "transparent";
              ctx.shadowBlur = 0;
              ctx.strokeText(word, 0, 0);
              ctx.fillStyle = activeColor;
              ctx.shadowColor = theme.isLight ? hexToRgba(activeColor, 0.55) : activeColor;
              ctx.shadowBlur = (theme.isLight ? 12 : 26) * scale;
              ctx.fillText(word, 0, 0);
              ctx.restore();
            } else {
              ctx.save();
              const stateAlpha =
                !highlightOn || activeWordIdx === -1
                  ? 1
                  : isPast
                  ? 0.98
                  : 0.88;
              ctx.globalAlpha = envelope * revealAlpha * stateAlpha;
              ctx.lineJoin = "round";
              ctx.miterLimit = 2;
              ctx.lineWidth = arabicStrokeW;
              ctx.strokeStyle = arabicStrokeStyle;
              ctx.shadowColor = "transparent";
              ctx.shadowBlur = 0;
              ctx.strokeText(word, wordEdge, wordMidY + lift);

              if (useShimmer || (isMainUrdu && urduPreset.gradientStops && !theme.isLight)) {
                ctx.shadowColor =
                  isMainUrdu && urduPreset.glowColor && !theme.isLight
                    ? urduPreset.glowColor
                    : defaultShadowColor;
                ctx.shadowBlur =
                  isMainUrdu && urduPreset.glowColor && !theme.isLight
                    ? 20 * scale
                    : defaultShadowBlur;
              } else if (isPast && highlightPalette.colors.length > 1) {
                ctx.fillStyle = theme.isLight ? theme.primaryTextColor : "#FFFDF6";
                ctx.shadowColor = hexToRgba(activeColor, 0.36);
                ctx.shadowBlur = 12 * scale;
              } else {
                ctx.fillStyle =
                  isMainUrdu && urduPreset.textColor && !theme.isLight
                    ? urduPreset.textColor
                    : theme.isLight
                    ? theme.primaryTextColor
                    : "#FFFDF6";
                ctx.shadowColor =
                  isMainUrdu && urduPreset.glowColor && !theme.isLight
                    ? urduPreset.glowColor
                    : defaultShadowColor;
                ctx.shadowBlur =
                  isMainUrdu && urduPreset.glowColor && !theme.isLight
                    ? 20 * scale
                    : defaultShadowBlur;
              }
              ctx.fillText(word, wordEdge, wordMidY + lift);
              ctx.restore();
            }

            wordEdge += isMainRtl ? -(wordW + spaceGap) : wordW + spaceGap;
            wordIndex += 1;
          });
          cursorY += arabicLineH;
        });
      } else {
        arabicLines.forEach((line) => {
          ctx.save();
          ctx.lineJoin = "round";
          ctx.miterLimit = 2;
          ctx.lineWidth = arabicStrokeW;
          ctx.strokeStyle = arabicStrokeStyle;
          ctx.shadowColor = "transparent";
          ctx.shadowBlur = 0;
          ctx.strokeText(line, centerX, cursorY + arabicLineH / 2);
          ctx.restore();

          ctx.shadowColor =
            isMainUrdu && urduPreset.glowColor && !theme.isLight
              ? urduPreset.glowColor
              : defaultShadowColor;
          ctx.shadowBlur =
            isMainUrdu && urduPreset.glowColor && !theme.isLight
              ? 20 * scale
              : defaultShadowBlur;
          ctx.fillText(line, centerX, cursorY + arabicLineH / 2);
          cursorY += arabicLineH;
        });
      }
      ctx.restore();
      cursorY += blockGap;
    }

    const transDelay = anim === "wordByWord" || anim === "typewriterNoor" ? 0.25 : 0.08;
    const transAlpha = Math.max(0, Math.min(1, (slideProgress - transDelay) / 0.18));

    if (transLines.length > 0) {
      ctx.save();
      ctx.globalAlpha = envelope * transAlpha;
      ctx.font = effTransFont;
      ctx.direction = transHasArabic ? "rtl" : "ltr";
      ctx.textAlign = settings.textAlign;
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.lineWidth = subStrokeW;
      ctx.strokeStyle = outlineColor;
      ctx.fillStyle = theme.isLight ? theme.primaryTextColor : "#FAF7F0";
      transLines.forEach((line) => {
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.strokeText(line, centerX, cursorY + transLineH / 2);
        ctx.shadowColor = theme.isLight ? "rgba(0,0,0,0.08)" : "rgba(0,0,0,0.68)";
        ctx.shadowBlur = (theme.isLight ? 4 : 12) * scale;
        ctx.fillText(line, centerX, cursorY + transLineH / 2);
        cursorY += transLineH;
      });
      ctx.restore();
    }

    if (urduLines.length > 0) {
      cursorY += urduGap;
      ctx.save();
      ctx.globalAlpha = envelope * transAlpha;
      ctx.font = urduFont;
      ctx.direction = "rtl";
      ctx.textAlign = settings.textAlign;
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.lineWidth = subStrokeW * 1.05;
      ctx.strokeStyle = urduPreset.strokeColor && !theme.isLight ? urduPreset.strokeColor : outlineColor;
      if (urduPreset.gradientStops && !theme.isLight) {
        const ug = ctx.createLinearGradient(
          centerX - contentWidth * 0.35,
          cursorY,
          centerX + contentWidth * 0.35,
          cursorY + urduLines.length * urduLineH
        );
        ug.addColorStop(0, urduPreset.gradientStops[0]);
        ug.addColorStop(1, urduPreset.gradientStops[1]);
        ctx.fillStyle = ug;
      } else {
        ctx.fillStyle = theme.isLight
          ? theme.primaryTextColor
          : urduPreset.textColor || "#FFEEC2";
      }
      urduLines.forEach((line) => {
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.strokeText(line, centerX, cursorY + urduLineH / 2);
        ctx.shadowColor = theme.isLight
          ? "rgba(0,0,0,0.1)"
          : urduPreset.glowColor || "rgba(0,0,0,0.72)";
        ctx.shadowBlur = theme.isLight ? 4 * scale : urduPreset.glowColor ? 18 * scale : 14 * scale;
        ctx.fillText(line, centerX, cursorY + urduLineH / 2);
        cursorY += urduLineH;
      });
      ctx.restore();
    }

    if (hindiLines.length > 0) {
      cursorY += hindiGap;
      ctx.save();
      ctx.globalAlpha = envelope * transAlpha;
      ctx.font = hindiFont;
      ctx.direction = "ltr";
      ctx.textAlign = settings.textAlign;
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.lineWidth = subStrokeW;
      ctx.strokeStyle = outlineColor;
      ctx.fillStyle = theme.isLight ? theme.primaryTextColor : "#EAFFF4";
      hindiLines.forEach((line) => {
        ctx.shadowColor = "transparent";
        ctx.shadowBlur = 0;
        ctx.strokeText(line, centerX, cursorY + hindiLineH / 2);
        ctx.shadowColor = theme.isLight ? "rgba(0,0,0,0.08)" : "rgba(0,0,0,0.68)";
        ctx.shadowBlur = (theme.isLight ? 4 : 12) * scale;
        ctx.fillText(line, centerX, cursorY + hindiLineH / 2);
        cursorY += hindiLineH;
      });
      ctx.restore();
    }

    if (settings.showReference && slide.reference.trim()) {
      ctx.save();
      ctx.font = refFont;
      ctx.textAlign = settings.textAlign;
      ctx.lineJoin = "round";
      ctx.miterLimit = 2;
      ctx.lineWidth = Math.max(1.5, 2.4 * scale);
      ctx.strokeStyle = outlineColor;
      ctx.fillStyle = theme.accentColor;
      ctx.globalAlpha = envelope * 0.96;
      ctx.strokeText(slide.reference.trim(), centerX, cursorY + refGap);
      ctx.fillText(slide.reference.trim(), centerX, cursorY + refGap);
      ctx.restore();
    }

    ctx.restore();
  }

  // 9. Optional Channel Logo Watermark (PNG/JPG/WebP)
  if (settings.logoDataUrl) {
    const logoImg = preloadBackdrop(settings.logoDataUrl);
    if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      const targetSize = Math.round((settings.logoSize ?? 78) * scale);
      const ratio = logoImg.naturalWidth / Math.max(1, logoImg.naturalHeight);
      const lw = ratio >= 1 ? targetSize : Math.round(targetSize * ratio);
      const lh = ratio >= 1 ? Math.round(targetSize / ratio) : targetSize;
      const pad = Math.round(28 * scale);
      const pos = settings.logoPosition || "top-right";
      const lx = pos.endsWith("right") ? w - pad - lw : pad;
      const ly = pos.startsWith("bottom")
        ? Math.max(pad, footerLayout.badgeTopY - lh - Math.round(18 * scale))
        : pad;
      ctx.save();
      ctx.globalAlpha = Math.max(0.1, Math.min(1, (settings.logoOpacity ?? 90) / 100));
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = Math.round(10 * scale);
      ctx.drawImage(logoImg, lx, ly, lw, lh);
      ctx.restore();
    }
  }
}

function drawRubElHizbStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fill: string | CanvasGradient,
  stroke: string,
  pulse: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);

  // Two overlapping squares forming authentic 8-point Islamic star (۞)
  for (let pass = 0; pass < 2; pass++) {
    ctx.save();
    ctx.rotate((pass * Math.PI) / 4);
    ctx.beginPath();
    ctx.rect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1.1, r * 0.14);
    ctx.stroke();
    ctx.restore();
  }

  // Glowing center jewel
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.6, r * 0.28), 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function drawOrnamentalSignatureBadge(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: IslamicTheme,
  rawLabel: string,
  time: number,
  scale: number,
  footer: FooterLayout
) {
  const isArabic = /[\u0600-\u06FF]/.test(rawLabel);
  const cleanText = rawLabel.replace(/۞/g, "").trim() || rawLabel.trim();
  const badgeScale = footer.badgeScale;

  ctx.save();
  const fontSize = Math.round((isArabic ? 24 : 18) * badgeScale);
  const fontFamily = isArabic
    ? `"Amiri", "Scheherazade New", "Noto Naskh Arabic", serif`
    : `"Plus Jakarta Sans", sans-serif`;
  ctx.font = `700 ${fontSize}px ${fontFamily}`;
  if (isArabic) {
    ctx.direction = "rtl";
  }

  const textWidth = ctx.measureText(cleanText).width;
  const maxBadgeW = w * 0.86;
  const starR = Math.max(6, Math.round(9.5 * badgeScale));
  const starGap = Math.round(14 * badgeScale);
  const sidePad = Math.round(24 * badgeScale);
  const innerContentW = textWidth + starR * 4 + starGap * 2;
  const badgeW = Math.min(maxBadgeW, innerContentW + sidePad * 2);
  const badgeH = footer.badgeH;
  const cx = w / 2;
  const cy = footer.badgeCy;
  const bx = cx - badgeW / 2;
  const by = cy - badgeH / 2;
  const rad = badgeH / 2;

  // Gentle breathing shimmer phase
  const shimmer = 0.5 + 0.5 * Math.sin(time * 1.45);
  const starPulse = 0.94 + 0.08 * Math.sin(time * 2.2);

  // Decorative tapered gold wing flourishes left & right (if space allows)
  const wingSpace = (w - badgeW) / 2;
  if (wingSpace > 36 * badgeScale) {
    const wingLen = Math.min(wingSpace * 0.62, 72 * badgeScale);
    ctx.save();
    for (const dir of [-1, 1]) {
      const startX = cx + dir * (badgeW / 2 + 8 * badgeScale);
      const endX = startX + dir * wingLen;
      const wg = ctx.createLinearGradient(startX, cy, endX, cy);
      wg.addColorStop(0, "rgba(244, 198, 92, 0.85)");
      wg.addColorStop(0.65, "rgba(212, 168, 67, 0.35)");
      wg.addColorStop(1, "rgba(212, 168, 67, 0)");
      ctx.strokeStyle = wg;
      ctx.lineWidth = Math.max(1.2, 1.8 * badgeScale);
      ctx.beginPath();
      ctx.moveTo(startX, cy);
      ctx.lineTo(endX, cy);
      ctx.stroke();

      // Tiny gold diamond tip next to pill
      const dx = startX + dir * (5 * badgeScale);
      const dr = 3.2 * badgeScale;
      ctx.fillStyle = "#FBE29B";
      ctx.beginPath();
      ctx.moveTo(dx, cy - dr);
      ctx.lineTo(dx + dr, cy);
      ctx.lineTo(dx, cy + dr);
      ctx.lineTo(dx - dr, cy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Soft ambient golden aura behind the nameplate
  ctx.save();
  ctx.shadowColor = "rgba(244, 196, 78, 0.38)";
  ctx.shadowBlur = Math.round(18 * badgeScale + shimmer * 8 * badgeScale);
  ctx.beginPath();
  ctx.roundRect(bx, by, badgeW, badgeH, rad);
  const bgGrad = ctx.createLinearGradient(bx, by, bx, by + badgeH);
  bgGrad.addColorStop(0, "rgba(11, 24, 19, 0.86)");
  bgGrad.addColorStop(0.5, "rgba(6, 14, 11, 0.90)");
  bgGrad.addColorStop(1, "rgba(14, 28, 22, 0.86)");
  ctx.fillStyle = bgGrad;
  ctx.fill();
  ctx.restore();

  // Subtle animated golden light sweep clipped inside the badge
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx, by, badgeW, badgeH, rad);
  ctx.clip();
  const sweepPos = ((time * 0.22) % 1.8) - 0.4;
  const sx = bx + badgeW * sweepPos;
  const sweepGrad = ctx.createLinearGradient(sx - badgeH, by, sx + badgeH, by + badgeH);
  sweepGrad.addColorStop(0, "rgba(255, 228, 150, 0)");
  sweepGrad.addColorStop(0.5, "rgba(255, 228, 150, 0.14)");
  sweepGrad.addColorStop(1, "rgba(255, 228, 150, 0)");
  ctx.fillStyle = sweepGrad;
  ctx.fillRect(bx, by, badgeW, badgeH);
  ctx.restore();

  // Outer gilded metallic gradient border
  const borderGrad = ctx.createLinearGradient(bx, by, bx + badgeW, by + badgeH);
  borderGrad.addColorStop(0, "#C99632");
  borderGrad.addColorStop(0.28, "#FFF1BA");
  borderGrad.addColorStop(0.52, "#D8A53D");
  borderGrad.addColorStop(0.76, "#FDE49B");
  borderGrad.addColorStop(1, "#B88428");

  ctx.beginPath();
  ctx.roundRect(bx, by, badgeW, badgeH, rad);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = Math.max(1.5, 2.1 * badgeScale);
  ctx.stroke();

  // Delicate inner filigree hairline border
  const inset = Math.max(3, 4.2 * badgeScale);
  ctx.beginPath();
  ctx.roundRect(bx + inset, by + inset, badgeW - inset * 2, badgeH - inset * 2, rad - inset);
  ctx.strokeStyle = "rgba(255, 228, 148, 0.34)";
  ctx.lineWidth = Math.max(0.7, 0.9 * badgeScale);
  ctx.stroke();

  // Left & right glowing 8-point Islamic Rub el Hizb stars (۞)
  const leftStarX = bx + sidePad * 0.72 + starR;
  const rightStarX = bx + badgeW - sidePad * 0.72 - starR;
  drawRubElHizbStar(ctx, leftStarX, cy, starR, "#FFF0B8", "#E9B949", starPulse);
  drawRubElHizbStar(ctx, rightStarX, cy, starR, "#FFF0B8", "#E9B949", starPulse);

  // Metallic gold-to-ivory Arabic calligraphy text centered between the stars
  const maxTextW = Math.max(60, badgeW - (starR * 4 + starGap * 2 + sidePad * 1.1));
  const textGrad = ctx.createLinearGradient(cx, cy - fontSize * 0.65, cx, cy + fontSize * 0.65);
  textGrad.addColorStop(0, "#FFF9E4");
  textGrad.addColorStop(0.48, "#F8CF68");
  textGrad.addColorStop(1, theme.accentColor || "#C9932C");

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0, 0, 0, 0.85)";
  ctx.shadowBlur = Math.round(6 * badgeScale);
  ctx.shadowOffsetY = Math.round(1.5 * badgeScale);
  ctx.fillStyle = textGrad;
  const verticalNudge = isArabic ? Math.round(1.5 * badgeScale) : 0;
  ctx.fillText(cleanText, cx, cy + verticalNudge, maxTextW);
  ctx.restore();

  ctx.restore();
}



import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

export type PictureFrameStyle = "black" | "oak" | "white";

export interface PictureRailItem {
  id: string;
  title: string;
  artist?: string;
  year?: string;
  image: string;
  aspect?: number;
  frame?: PictureFrameStyle;
  mat?: boolean;
  drop?: number;
  tag?: string;
  details?: string[];
}

export interface PictureRailGalleryLabels {
  front: string;
  back: string;
  close: string;
  open: string;
}

export interface PictureRailGalleryProps
  extends React.ComponentProps<"section"> {
  items: PictureRailItem[];
  eyebrow?: string;
  heading?: string;
  caption?: string;
  action?: React.ReactNode;
  autoplay?: boolean;
  interval?: number;
  active?: number | null;
  onActiveChange?: (index: number | null) => void;
  onOpenChange?: (index: number | null) => void;
  labels?: Partial<PictureRailGalleryLabels>;
}

const DEFAULT_LABELS: PictureRailGalleryLabels = {
  front: "Front",
  back: "Back",
  close: "Close",
  open: "Lift to view",
};

const RAIL_Y = 26;
const MAX_SUBSTEP_S = 0.0115;
const MIN_FRAME_GAP = 14;
const DESKTOP_BREATHING_THRESHOLD = 90;
const MIN_DESKTOP_UNIT = 88;
const MAX_DESKTOP_UNIT = 150;
const MIN_CAROUSEL_UNIT = 92;
const MAX_CAROUSEL_UNIT = 128;

interface FrameGeometry {
  w: number;
  h: number;
  moulding: number;
  matPad: number;
  artW: number;
  artH: number;
  dropPx: number;
  aspect: number;
  frameStyle: PictureFrameStyle;
  hasMat: boolean;
}

interface FramePhysicsState {
  x: number;
  vx: number;
  tx: number;
  sw: number;
  vsw: number;
  restTilt: number;
  hoverLift: number;
  tiltX: number;
  tiltY: number;
  pointerXNorm: number;
  w: number;
  h: number;
  dropPx: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

function computeDeterministicTilt(id: string, index: number): number {
  let hash = 2166136261 ^ (index + 1);
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const normalized = ((hash >>> 0) % 3001) / 3000;
  return (normalized * 2 - 1) * 1.45; // ±1.45 deg deterministic resting tilt
}

function getHeightWeight(aspect: number): number {
  if (aspect > 1.28) return 0.84;
  if (aspect < 0.85) return 1.08;
  return 0.96;
}

function getFrameGeometry(item: PictureRailItem, unit: number): FrameGeometry {
  const aspect = clamp(item.aspect ?? 1, 0.55, 1.85);
  const frameStyle: PictureFrameStyle = item.frame ?? "oak";
  const hasMat = item.mat !== false;
  const moulding = Math.max(6, Math.round(unit * 0.075));
  const matPad = hasMat ? Math.max(10, Math.round(unit * 0.145)) : 0;
  const artH = Math.round(unit * getHeightWeight(aspect));
  const artW = Math.round(artH * aspect);
  const w = artW + 2 * (moulding + matPad);
  const h = artH + 2 * (moulding + matPad);
  const dropFactor = clamp(item.drop ?? 0.62, 0.34, 1.15);
  const dropPx = Math.round(clamp(unit * (0.36 + dropFactor * 0.44), 38, 128));

  return {
    w,
    h,
    moulding,
    matPad,
    artW,
    artH,
    dropPx,
    aspect,
    frameStyle,
    hasMat,
  };
}

function computeWidthFactor(item: PictureRailItem): number {
  const aspect = clamp(item.aspect ?? 1, 0.55, 1.85);
  const hasMat = item.mat !== false;
  return getHeightWeight(aspect) * aspect + 2 * 0.075 + 2 * (hasMat ? 0.145 : 0);
}

interface LayoutMetrics {
  mode: "rail" | "carousel";
  unit: number;
  stageHeight: number;
  geometries: FrameGeometry[];
  restingPositions: number[];
}

function computeLayoutMetrics(
  items: PictureRailItem[],
  stageWidth: number
): LayoutMetrics {
  const count = items.length;
  if (count === 0) {
    return {
      mode: "rail",
      unit: 120,
      stageHeight: 360,
      geometries: [],
      restingPositions: [],
    };
  }

  const safeWidth = Math.max(300, stageWidth);
  const totalFactor = items.reduce((acc, item) => acc + computeWidthFactor(item), 0);
  const minRailGap = 16;
  const minWidthNeeded =
    totalFactor * MIN_DESKTOP_UNIT + Math.max(0, count - 1) * minRailGap;
  const availableBreathing = safeWidth - minWidthNeeded;
  const isRailMode = availableBreathing >= DESKTOP_BREATHING_THRESHOLD;

  let unit: number;
  if (isRailMode) {
    const targetGap = clamp(Math.round(safeWidth * 0.017), 16, 28);
    const targetBreathing = Math.max(DESKTOP_BREATHING_THRESHOLD, safeWidth * 0.09);
    const rawUnit =
      (safeWidth - Math.max(0, count - 1) * targetGap - targetBreathing) /
      Math.max(1, totalFactor);
    unit = Math.round(clamp(rawUnit, MIN_DESKTOP_UNIT, MAX_DESKTOP_UNIT));
  } else {
    const rawUnit = Math.round(safeWidth * 0.31);
    unit = Math.round(clamp(rawUnit, MIN_CAROUSEL_UNIT, MAX_CAROUSEL_UNIT));
  }

  const geometries = items.map((item) => getFrameGeometry(item, unit));

  const restingPositions: number[] = [];
  if (isRailMode) {
    const totalFramesW = geometries.reduce((sum, g) => sum + g.w, 0);
    const slack = Math.max(DESKTOP_BREATHING_THRESHOLD, safeWidth - totalFramesW);
    const idealGap = clamp(
      Math.round(slack / (count + 1.2)),
      minRailGap,
      44
    );
    const groupWidth = totalFramesW + Math.max(0, count - 1) * idealGap;
    let cursor = (safeWidth - groupWidth) * 0.5;
    for (let i = 0; i < count; i++) {
      restingPositions.push(cursor + geometries[i].w * 0.5);
      cursor += geometries[i].w + idealGap;
    }
  } else {
    const carouselGap = Math.max(22, Math.round(unit * 0.22));
    let cursor = 0;
    for (let i = 0; i < count; i++) {
      restingPositions.push(cursor + geometries[i].w * 0.5);
      cursor += geometries[i].w + carouselGap;
    }
  }

  const maxDropPlusFrame = geometries.reduce(
    (max, g) => Math.max(max, g.dropPx + g.h),
    240
  );
  const stageHeight = Math.max(330, RAIL_Y + maxDropPlusFrame + 74);

  return {
    mode: isRailMode ? "rail" : "carousel",
    unit,
    stageHeight,
    geometries,
    restingPositions,
  };
}

function getEffectiveHalfWidth(s: FramePhysicsState): number {
  const scaledW = s.w * (1 + s.hoverLift * 0.12);
  const swingArc =
    Math.abs(Math.sin((s.sw * Math.PI) / 180)) * (s.h + s.dropPx) * 0.68;
  return scaledW * 0.5 + swingArc;
}

/**
 * Resolves frame-to-frame collisions and rail boundary contacts without overlaps,
 * transferring linear momentum and pendulum swing impulses between colliding frames.
 */
function resolveContacts(
  states: FramePhysicsState[],
  pinnedIndex: number | null,
  leftBound: number,
  rightBound: number
): void {
  const n = states.length;
  if (n === 0) return;

  const passes = 4;
  for (let pass = 0; pass < passes; pass++) {
    // Left-to-right contact resolution
    for (let i = 0; i < n - 1; i++) {
      const a = states[i];
      const b = states[i + 1];
      const minDist =
        getEffectiveHalfWidth(a) + getEffectiveHalfWidth(b) + MIN_FRAME_GAP;
      const dist = b.x - a.x;
      if (dist < minDist) {
        const overlap = minDist - dist;
        if (pinnedIndex === i && pass < passes - 1) {
          b.x += overlap;
        } else if (pinnedIndex === i + 1 && pass < passes - 1) {
          a.x -= overlap;
        } else {
          a.x -= overlap * 0.5;
          b.x += overlap * 0.5;
        }

        const relVel = a.vx - b.vx;
        if (relVel > 0) {
          const restitution = 0.36;
          const impulse = (1 + restitution) * relVel * 0.5;
          if (pinnedIndex === i) {
            b.vx += impulse * 1.45;
            b.vsw -= clamp(impulse * 0.085, -35, 35);
          } else if (pinnedIndex === i + 1) {
            a.vx -= impulse * 1.45;
            a.vsw += clamp(impulse * 0.085, -35, 35);
          } else {
            a.vx -= impulse;
            b.vx += impulse;
            const swingKick = clamp(impulse * 0.06, 0, 28);
            a.vsw += swingKick;
            b.vsw -= swingKick;
          }
        }
      }
    }

    // Right-to-left boundary clamp and reverse chain propagation
    for (let i = n - 1; i >= 0; i--) {
      const s = states[i];
      const half = getEffectiveHalfWidth(s);
      const minX = leftBound + half;
      const maxX = rightBound - half;
      if (minX <= maxX) {
        if (s.x < minX) {
          s.x = minX;
          if (s.vx < 0) {
            s.vsw += clamp(-s.vx * 0.055, 0, 24);
            s.vx = -s.vx * 0.42;
          }
        } else if (s.x > maxX) {
          s.x = maxX;
          if (s.vx > 0) {
            s.vsw -= clamp(s.vx * 0.055, 0, 24);
            s.vx = -s.vx * 0.42;
          }
        }
      }

      if (i > 0) {
        const prev = states[i - 1];
        const minDist =
          getEffectiveHalfWidth(prev) + getEffectiveHalfWidth(s) + MIN_FRAME_GAP;
        if (s.x - prev.x < minDist) {
          prev.x = s.x - minDist;
        }
      }
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Internal Visual Subcomponents                                              */
/* -------------------------------------------------------------------------- */

interface HookProps {
  dropPx: number;
  frameWidth: number;
  isActive: boolean;
}

function Hook({ dropPx, frameWidth, isActive }: HookProps) {
  const wireSpread = Math.max(26, Math.round(frameWidth * 0.34));
  const svgW = wireSpread * 2 + 28;
  const svgH = dropPx + 14;
  const cxPos = svgW * 0.5;
  const leftAnchor = cxPos - wireSpread;
  const rightAnchor = cxPos + wireSpread;
  const topAnchorY = 12;
  const bottomAnchorY = dropPx + 6;
  const ctrlY = topAnchorY + dropPx * 0.42;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
      style={{ width: `${svgW}px`, height: `${svgH}px` }}
    >
      {/* Hanging steel wires */}
      <svg
        width={svgW}
        height={svgH}
        viewBox={`0 0 ${svgW} ${svgH}`}
        className="overflow-visible block"
      >
        <defs>
          <linearGradient id={`wire-grad-${wireSpread}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9A8A78" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#D7C9B8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#6D5E50" stopOpacity="0.85" />
          </linearGradient>
        </defs>
        {/* Subtle wire shadows on wall */}
        <path
          d={`M ${cxPos - 1.5} ${topAnchorY + 2} Q ${cxPos - wireSpread * 0.45} ${ctrlY + 2} ${leftAnchor} ${bottomAnchorY + 2}`}
          fill="none"
          stroke="rgba(27,16,13,0.12)"
          strokeWidth="1.5"
        />
        <path
          d={`M ${cxPos + 2.5} ${topAnchorY + 2} Q ${cxPos + wireSpread * 0.48} ${ctrlY + 2} ${rightAnchor + 1} ${bottomAnchorY + 2}`}
          fill="none"
          stroke="rgba(27,16,13,0.12)"
          strokeWidth="1.5"
        />
        {/* Braided hanging wires */}
        <path
          d={`M ${cxPos - 2} ${topAnchorY} Q ${cxPos - wireSpread * 0.46} ${ctrlY} ${leftAnchor} ${bottomAnchorY}`}
          fill="none"
          stroke={`url(#wire-grad-${wireSpread})`}
          strokeWidth="1.25"
        />
        <path
          d={`M ${cxPos + 2} ${topAnchorY} Q ${cxPos + wireSpread * 0.46} ${ctrlY} ${rightAnchor} ${bottomAnchorY}`}
          fill="none"
          stroke={`url(#wire-grad-${wireSpread})`}
          strokeWidth="1.25"
        />
      </svg>

      {/* Brass Picture Rail Hook */}
      <div
        className="absolute left-1/2 -top-[14px] -translate-x-1/2 transition-transform duration-200"
        style={{
          width: "14px",
          height: "28px",
          transform: isActive ? "scale(1.04)" : "scale(1)",
        }}
      >
        {/* Hook top saddle over rail */}
        <div
          className="mx-auto rounded-t-sm"
          style={{
            width: "12px",
            height: "10px",
            background:
              "linear-gradient(180deg, #E8C78B 0%, #B88746 48%, #7E5624 100%)",
            boxShadow:
              "0 2px 4px rgba(27,16,13,0.32), inset 0 1px 0 rgba(255,244,232,0.7)",
          }}
        />
        {/* Vertical brass stem */}
        <div
          className="mx-auto -mt-[1px] rounded-b-full"
          style={{
            width: "6px",
            height: "15px",
            background:
              "linear-gradient(90deg, #8B602B 0%, #F0D29A 45%, #A17339 100%)",
            boxShadow: "0 2px 3px rgba(27,16,13,0.28)",
          }}
        />
        {/* Lower brass cradle */}
        <div
          className="mx-auto -mt-[4px] rounded-full"
          style={{
            width: "10px",
            height: "6px",
            background:
              "radial-gradient(circle at 35% 30%, #F4DCA8, #B58442 65%, #6A481E 100%)",
            boxShadow: "0 1px 2px rgba(27,16,13,0.35)",
          }}
        />
      </div>
    </div>
  );
}

interface MouldingProps {
  styleType: PictureFrameStyle;
  thickness: number;
}

function Moulding({ styleType, thickness }: MouldingProps) {
  const m = `${thickness}px`;

  const palettes: Record<
    PictureFrameStyle,
    {
      top: string;
      right: string;
      bottom: string;
      left: string;
      innerBorder: string;
      outerShadow: string;
    }
  > = {
    black: {
      top: "linear-gradient(180deg, #332A26 0%, #1F1917 48%, #120E0D 100%)",
      right:
        "linear-gradient(270deg, #171210 0%, #241D1A 52%, #0E0B0A 100%)",
      bottom:
        "linear-gradient(0deg, #0D0A09 0%, #1B1513 55%, #2D2522 100%)",
      left: "linear-gradient(90deg, #2D2522 0%, #1D1715 55%, #120E0D 100%)",
      innerBorder: "inset 0 0 0 1px rgba(255, 244, 232, 0.08)",
      outerShadow:
        "inset 0 1px 0 rgba(255, 244, 232, 0.14), inset 0 -1px 0 rgba(0,0,0,0.65)",
    },
    oak: {
      top: `repeating-linear-gradient(0deg, rgba(84,48,18,0.12) 0px, rgba(84,48,18,0.12) 1px, transparent 1px, transparent 5px),
            repeating-linear-gradient(0deg, rgba(255,235,205,0.10) 0px, rgba(255,235,205,0.10) 2px, transparent 2px, transparent 11px),
            linear-gradient(180deg, #DFBC8E 0%, #C79B67 52%, #9A6E3E 100%)`,
      right: `repeating-linear-gradient(90deg, rgba(74,40,14,0.13) 0px, rgba(74,40,14,0.13) 1px, transparent 1px, transparent 5px),
              repeating-linear-gradient(90deg, rgba(255,235,205,0.08) 0px, rgba(255,235,205,0.08) 2px, transparent 2px, transparent 12px),
              linear-gradient(270deg, #9C6F3E 0%, #B88B57 52%, #7D542B 100%)`,
      bottom: `repeating-linear-gradient(0deg, rgba(74,40,14,0.14) 0px, rgba(74,40,14,0.14) 1px, transparent 1px, transparent 5px),
               repeating-linear-gradient(0deg, rgba(255,235,205,0.08) 0px, rgba(255,235,205,0.08) 2px, transparent 2px, transparent 11px),
               linear-gradient(0deg, #7C532A 0%, #A97B48 54%, #C59A65 100%)`,
      left: `repeating-linear-gradient(90deg, rgba(84,48,18,0.12) 0px, rgba(84,48,18,0.12) 1px, transparent 1px, transparent 5px),
             repeating-linear-gradient(90deg, rgba(255,235,205,0.10) 0px, rgba(255,235,205,0.10) 2px, transparent 2px, transparent 12px),
             linear-gradient(90deg, #D8B486 0%, #BE905C 52%, #8F6335 100%)`,
      innerBorder: "inset 0 0 0 1px rgba(82, 46, 18, 0.25)",
      outerShadow:
        "inset 0 1px 0 rgba(255, 244, 232, 0.35), inset 0 -1px 0 rgba(59, 33, 26, 0.32)",
    },
    white: {
      top: "linear-gradient(180deg, #FFFFFF 0%, #F7F2EA 55%, #E7DFD3 100%)",
      right: "linear-gradient(270deg, #E8E0D4 0%, #F3EDE3 50%, #D9CFC1 100%)",
      bottom: "linear-gradient(0deg, #DCD2C4 0%, #ECE5DA 55%, #FAF6EF 100%)",
      left: "linear-gradient(90deg, #FCF9F4 0%, #F1EAE0 55%, #E2D9CB 100%)",
      innerBorder: "inset 0 0 0 1px rgba(107, 77, 66, 0.14)",
      outerShadow:
        "inset 0 1px 0 rgba(255, 255, 255, 0.9), inset 0 -1px 0 rgba(59, 33, 26, 0.12)",
    },
  };

  const p = palettes[styleType];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{ boxShadow: p.outerShadow }}
    >
      {/* Top mitered bar */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: p.top,
          clipPath: `polygon(0 0, 100% 0, calc(100% - ${m}) ${m}, ${m} ${m})`,
        }}
      />
      {/* Right mitered bar */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: p.right,
          clipPath: `polygon(100% 0, 100% 100%, calc(100% - ${m}) calc(100% - ${m}), calc(100% - ${m}) ${m})`,
        }}
      />
      {/* Bottom mitered bar */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: p.bottom,
          clipPath: `polygon(0 100%, ${m} calc(100% - ${m}), calc(100% - ${m}) calc(100% - ${m}), 100% 100%)`,
        }}
      />
      {/* Left mitered bar */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: p.left,
          clipPath: `polygon(0 0, ${m} ${m}, ${m} calc(100% - ${m}), 0 100%)`,
        }}
      />
      {/* Subtle miter seam lines & rabbet shadow */}
      <div
        className="absolute"
        style={{
          inset: m,
          boxShadow: `${p.innerBorder}, 0 0 0 1px rgba(27,16,13,0.14)`,
        }}
      />
    </div>
  );
}

interface FrameArtProps {
  item: PictureRailItem;
  width: number;
  height: number;
  moulding: number;
  matPad: number;
  frameStyle: PictureFrameStyle;
  hasMat: boolean;
  isActive: boolean;
  glareX?: number;
  showPictureLight?: boolean;
  eager?: boolean;
}

function FrameArt({
  item,
  width,
  height,
  moulding,
  matPad,
  frameStyle,
  hasMat,
  isActive,
  glareX = 0,
  showPictureLight = false,
  eager = true,
}: FrameArtProps) {
  const innerInset = moulding;
  const artInset = moulding + matPad;
  const glareShift = clamp(glareX, -1, 1) * 18;

  return (
    <div
      className="relative overflow-hidden bg-[#1B100D]"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        boxShadow:
          "0 1px 2px rgba(27,16,13,0.22), inset 0 0 0 1px rgba(27,16,13,0.12)",
      }}
    >
      {/* 2x CSS zoom + scale(0.5) supersampling wrapper for crisp rasterized 3D layers */}
      <div
        className="relative"
        style={{
          width: `${width}px`,
          height: `${height}px`,
          zoom: 2,
          transform: "scale(0.5)",
          transformOrigin: "0 0",
        }}
      >
        {/* Cream Mat Board */}
        {hasMat ? (
          <div
            className="absolute"
            style={{
              inset: `${innerInset}px`,
              background:
                "linear-gradient(145deg, #FBF6ED 0%, #F4EBDC 60%, #ECE0CE 100%)",
              boxShadow:
                "inset 0 2px 5px rgba(27,16,13,0.22), inset 0 0 0 1px rgba(59,33,26,0.08)",
            }}
          />
        ) : null}

        {/* Bevel-cut mat aperture & product photo */}
        <div
          className="absolute overflow-hidden bg-[#261813]"
          style={{
            inset: `${artInset}px`,
            boxShadow: hasMat
              ? "0 0 0 1.5px #EFE5D5, 0 0 0 2.5px rgba(107,77,66,0.22), inset 0 2px 6px rgba(27,16,13,0.34)"
              : "inset 0 2px 6px rgba(27,16,13,0.38)",
          }}
        >
          <img
            src={item.image}
            alt={item.title}
            draggable={false}
            loading={eager ? "eager" : "lazy"}
            className="h-full w-full select-none object-cover object-center transition-transform duration-500"
            style={{
              transform: isActive ? "scale(1.03)" : "scale(1.0)",
            }}
          />

          {/* Warm radial picture-light illumination cone */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: isActive ? 0.92 : 0.14,
              mixBlendMode: "screen",
              background:
                "radial-gradient(ellipse 92% 76% at 50% 6%, rgba(255, 229, 179, 0.56) 0%, rgba(255, 214, 152, 0.22) 44%, rgba(255, 200, 130, 0) 78%)",
            }}
          />
        </div>

        {/* Museum glass glare & tilt-reactive reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute overflow-hidden"
          style={{ inset: `${innerInset}px` }}
        >
          <div
            className="absolute -inset-[25%] transition-opacity duration-300"
            style={{
              opacity: isActive ? 0.42 : 0.26,
              transform: `translate3d(${glareShift}%, 0, 0) rotate(-18deg)`,
              background:
                "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,250,242,0.06) 36%, rgba(255,255,255,0.34) 48%, rgba(255,250,242,0.08) 58%, rgba(255,255,255,0) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,252,247,0.12) 0%, rgba(255,252,247,0) 28%, rgba(27,16,13,0.07) 100%)",
            }}
          />
        </div>

        {/* Four mitered trapezoid frame bars */}
        <Moulding styleType={frameStyle} thickness={moulding} />
      </div>

      {/* Miniature brass gallery picture light mounted above frame */}
      {showPictureLight ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2"
          style={{ zIndex: 5 }}
        >
          <div
            className="mx-auto transition-all duration-300"
            style={{
              width: `${clamp(Math.round(width * 0.34), 38, 66)}px`,
              height: "7px",
              marginTop: "-4px",
              borderRadius: "4px 4px 2px 2px",
              background:
                "linear-gradient(180deg, #F3D9A4 0%, #BD8B49 56%, #744F20 100%)",
              boxShadow: isActive
                ? "0 3px 10px rgba(255, 224, 156, 0.72), 0 1px 3px rgba(27,16,13,0.45)"
                : "0 2px 4px rgba(27,16,13,0.32)",
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

interface FrameBackProps {
  item: PictureRailItem;
  width: number;
  height: number;
  moulding: number;
  frameStyle: PictureFrameStyle;
}

function FrameBack({
  item,
  width,
  height,
  moulding,
  frameStyle,
}: FrameBackProps) {
  const woodBackColors: Record<PictureFrameStyle, string> = {
    black: "#211A18",
    oak: "#A87B49",
    white: "#EAE2D6",
  };
  const tapeWidth = Math.max(8, Math.round(moulding * 0.85));
  const innerInset = moulding + 2;

  return (
    <div
      className="relative overflow-hidden select-none"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor: woodBackColors[frameStyle],
        boxShadow:
          "inset 0 0 0 1px rgba(27,16,13,0.28), 0 2px 6px rgba(27,16,13,0.22)",
      }}
    >
      {/* Mitered outer wooden frame rear */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            frameStyle === "oak"
              ? "repeating-linear-gradient(90deg, rgba(78,44,16,0.09) 0px, rgba(78,44,16,0.09) 2px, transparent 2px, transparent 10px)"
              : undefined,
          boxShadow: "inset 0 0 14px rgba(27,16,13,0.28)",
        }}
      />

      {/* Kraft paper dust cover */}
      <div
        className="absolute overflow-hidden"
        style={{
          inset: `${innerInset}px`,
          background:
            "radial-gradient(circle at 32% 28%, #D5B88E 0%, #C3A071 58%, #B28D5C 100%)",
          boxShadow: "inset 0 1px 4px rgba(27,16,13,0.22)",
        }}
      >
        {/* Subtle kraft fiber lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "repeating-linear-gradient(12deg, rgba(59,33,26,0.12) 0px, rgba(59,33,26,0.12) 1px, transparent 1px, transparent 14px)",
          }}
        />

        {/* Brown gummed sealing tape borders */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0"
          style={{
            height: `${tapeWidth}px`,
            background: "linear-gradient(180deg, #7A522C 0%, #654120 100%)",
            boxShadow: "0 1px 2px rgba(27,16,13,0.22)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0"
          style={{
            height: `${tapeWidth}px`,
            background: "linear-gradient(0deg, #764F2A 0%, #623E1E 100%)",
            boxShadow: "0 -1px 2px rgba(27,16,13,0.22)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0"
          style={{
            width: `${tapeWidth}px`,
            background: "linear-gradient(90deg, #78502B 0%, #64401F 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0"
          style={{
            width: `${tapeWidth}px`,
            background: "linear-gradient(270deg, #764F2A 0%, #623E1E 100%)",
          }}
        />

        {/* Two D-ring hangers + braided hanging wire */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 72"
          className="pointer-events-none absolute left-1/2 top-[7%] w-[78%] -translate-x-1/2 overflow-visible"
        >
          {/* Braided hanging wire arc */}
          <path
            d="M 22 20 Q 110 50 198 20"
            fill="none"
            stroke="rgba(27,16,13,0.22)"
            strokeWidth="2.5"
            transform="translate(0, 2)"
          />
          <path
            d="M 22 20 Q 110 50 198 20"
            fill="none"
            stroke="#C7C1B8"
            strokeWidth="2"
            strokeDasharray="3 1.5"
          />
          {/* Left D-ring plate */}
          <rect
            x="10"
            y="10"
            width="16"
            height="14"
            rx="2"
            fill="#A67C47"
            stroke="#5D401E"
            strokeWidth="1"
          />
          <circle cx="15" cy="17" r="2" fill="#3B211A" />
          <path
            d="M 22 12 C 29 12, 29 22, 22 22"
            fill="none"
            stroke="#D6CFC4"
            strokeWidth="2.4"
          />
          {/* Right D-ring plate */}
          <rect
            x="194"
            y="10"
            width="16"
            height="14"
            rx="2"
            fill="#A67C47"
            stroke="#5D401E"
            strokeWidth="1"
          />
          <circle cx="205" cy="17" r="2" fill="#3B211A" />
          <path
            d="M 198 12 C 191 12, 191 22, 198 22"
            fill="none"
            stroke="#D6CFC4"
            strokeWidth="2.4"
          />
        </svg>

        {/* Printed VRU BAKES Gallery Product Information Card */}
        <div
          className="absolute left-1/2 top-[59%] max-h-[68%] w-[78%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[3px] border border-[#3B211A]/20 bg-[#FAF5ED] p-2.5 text-center text-[#1B100D] shadow-[0_2px_6px_rgba(27,16,13,0.18)] sm:p-3.5"
        >
          <p className="font-sans text-[8px] font-semibold uppercase tracking-[0.26em] text-[#C58A52] sm:text-[9px]">
            VRU BAKES
          </p>
          <h4 className="mt-0.5 font-serif text-xs font-semibold uppercase tracking-[0.08em] text-[#1B100D] sm:text-sm">
            {item.title}
          </h4>

          {(item.artist || item.year) && (
            <p className="mt-0.5 font-sans text-[9.5px] text-[#6B4D42] sm:text-[10.5px]">
              {[item.artist, item.year].filter(Boolean).join(" · ")}
            </p>
          )}

          {item.tag && (
            <div className="mt-1.5 inline-block rounded-full border border-[#C58A52]/40 bg-[#FFF4E8] px-2.5 py-0.5 font-sans text-[8.5px] font-semibold uppercase tracking-[0.14em] text-[#3B211A]">
              {item.tag}
            </div>
          )}

          {item.details && item.details.length > 0 && height >= 260 && (
            <ul className="mt-1.5 space-y-0.5 border-t border-[#E9D7C3] pt-1.5 text-left font-sans text-[9px] leading-snug text-[#3B211A] sm:text-[10px]">
              {item.details.slice(0, 3).map((detail, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="mt-[4px] h-1 w-1 shrink-0 rounded-full bg-[#C58A52]" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Small inline SVG artisan signature flourish */}
          <div className="mt-2 flex items-center justify-between border-t border-[#E9D7C3] pt-1">
            <span className="font-serif text-[8.5px] italic text-[#6B4D42]">
              Freshly Baked. Made With Love.
            </span>
            <svg
              aria-hidden="true"
              width="34"
              height="12"
              viewBox="0 0 44 16"
              className="shrink-0 text-[#3B211A]/75"
            >
              <path
                d="M2 12 C8 2, 12 14, 17 6 C21 1, 24 13, 29 8 C33 4, 37 12, 42 5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Four corner felt wall bumpers */}
      {[
        "left-2.5 top-2.5",
        "right-2.5 top-2.5",
        "left-2.5 bottom-2.5",
        "right-2.5 bottom-2.5",
      ].map((pos, idx) => (
        <div
          key={idx}
          aria-hidden="true"
          className={cx(
            "pointer-events-none absolute h-2.5 w-2.5 rounded-full bg-[#2B1F1B] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]",
            pos
          )}
        />
      ))}
    </div>
  );
}

interface DetailModalProps {
  item: PictureRailItem;
  index: number;
  total: number;
  labels: PictureRailGalleryLabels;
  originRect: DOMRect | null;
  getReturnRect: () => DOMRect | null;
  reducedMotion: boolean;
  onRequestClose: () => void;
}

function Detail({
  item,
  index,
  total,
  labels,
  originRect,
  getReturnRect,
  reducedMotion,
  onRequestClose,
}: DetailModalProps) {
  const titleId = useId();
  const descId = useId();

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const frameCardRef = useRef<HTMLDivElement | null>(null);
  const spinLayerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const [isBackSide, setIsBackSide] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1200,
    h: typeof window !== "undefined" ? window.innerHeight : 800,
  }));

  // Continuous 3D spring state for drag-to-spin + Front/Back flip
  const spinRef = useRef({
    angle: 0,
    target: 0,
    velocity: 0,
    dragging: false,
    lastPointerX: 0,
    lastTime: 0,
  });

  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Compute responsive modal frame size preserving exact item proportions
  const modalUnit = useMemo(() => {
    const maxW = Math.min(430, viewport.w * (viewport.w < 768 ? 0.78 : 0.42));
    const maxH = Math.min(460, viewport.h * (viewport.w < 768 ? 0.44 : 0.62));
    const aspect = clamp(item.aspect ?? 1, 0.55, 1.85);
    const wWeight = computeWidthFactor(item);
    const hWeight = getHeightWeight(aspect) + 2 * 0.075 + 2 * (item.mat !== false ? 0.145 : 0);
    return Math.round(clamp(Math.min(maxW / wWeight, maxH / hWeight), 150, 310));
  }, [item, viewport.w, viewport.h]);

  const geom = useMemo(() => getFrameGeometry(item, modalUnit), [item, modalUnit]);

  // Entrance FLIP animation from exact rail DOMRect
  useLayoutEffect(() => {
    const cardEl = frameCardRef.current;
    const backdropEl = backdropRef.current;
    if (!cardEl) return;

    if (!reducedMotion && backdropEl) {
      backdropEl.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 280,
        easing: "ease-out",
        fill: "both",
      });
    }

    if (!reducedMotion && originRect && originRect.width > 0 && originRect.height > 0) {
      const targetRect = cardEl.getBoundingClientRect();
      const dx =
        originRect.left +
        originRect.width * 0.5 -
        (targetRect.left + targetRect.width * 0.5);
      const dy =
        originRect.top +
        originRect.height * 0.5 -
        (targetRect.top + targetRect.height * 0.5);
      const sx = originRect.width / Math.max(1, targetRect.width);
      const sy = originRect.height / Math.max(1, targetRect.height);

      cardEl.animate(
        [
          {
            transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
            opacity: 0.92,
          },
          {
            transform: "translate3d(0px, 0px, 0) scale(1, 1)",
            opacity: 1,
          },
        ],
        {
          duration: 460,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "both",
        }
      );
    }

    closeBtnRef.current?.focus({ preventScroll: true });
  }, [originRect, reducedMotion]);

  // Damped 3D spin animation loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const rawDt = Math.min((now - last) / 1000, 0.04);
      last = now;
      const s = spinRef.current;

      if (!s.dragging) {
        if (reducedMotion) {
          s.angle = s.target;
          s.velocity = 0;
        } else {
          const steps = Math.max(1, Math.ceil(rawDt / MAX_SUBSTEP_S));
          const dt = rawDt / steps;
          const stiffness = 135;
          const damping = 18;
          for (let step = 0; step < steps; step++) {
            const accel =
              stiffness * (s.target - s.angle) - damping * s.velocity;
            s.velocity += accel * dt;
            s.angle += s.velocity * dt;
          }
        }
      }

      if (spinLayerRef.current) {
        spinLayerRef.current.style.transform = `rotateY(${s.angle.toFixed(2)}deg)`;
      }

      // Update active face boolean only when crossing 90-degree boundary
      const normalized = ((((s.angle % 360) + 360) % 360));
      const facingBack = normalized > 90 && normalized < 270;
      setIsBackSide((prev) => (prev !== facingBack ? facingBack : prev));

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const flipTo = useCallback((showBack: boolean) => {
    const s = spinRef.current;
    const baseTurn = Math.round(s.target / 360) * 360;
    s.target = showBack ? baseTurn + 180 : baseTurn;
  }, []);

  const stepSpinBy = useCallback((deltaDeg: number) => {
    const s = spinRef.current;
    s.target = Math.round((s.target + deltaDeg) / 180) * 180;
  }, []);

  const handleClose = useCallback(() => {
    if (isClosing) return;
    setIsClosing(true);

    const cardEl = frameCardRef.current;
    const backdropEl = backdropRef.current;
    const retRect = getReturnRect() ?? originRect;

    // Settle spin toward front before or during return flight
    spinRef.current.target = Math.round(spinRef.current.angle / 360) * 360;

    if (
      !reducedMotion &&
      cardEl &&
      retRect &&
      retRect.width > 0 &&
      retRect.height > 0
    ) {
      const currentRect = cardEl.getBoundingClientRect();
      const dx =
        retRect.left +
        retRect.width * 0.5 -
        (currentRect.left + currentRect.width * 0.5);
      const dy =
        retRect.top +
        retRect.height * 0.5 -
        (currentRect.top + currentRect.height * 0.5);
      const sx = retRect.width / Math.max(1, currentRect.width);
      const sy = retRect.height / Math.max(1, currentRect.height);

      if (backdropEl) {
        backdropEl.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: 280,
          easing: "ease-in",
          fill: "forwards",
        });
      }

      let completed = false;
      const finishClose = () => {
        if (completed) return;
        completed = true;
        onRequestClose();
      };

      const anim = cardEl.animate(
        [
          {
            transform: "translate3d(0px, 0px, 0) scale(1, 1)",
            opacity: 1,
          },
          {
            transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
            opacity: 0.72,
          },
        ],
        {
          duration: 290,
          easing: "cubic-bezier(0.4, 0, 0.2, 1)",
          fill: "forwards",
        }
      );

      anim.finished.then(finishClose, finishClose);
      window.setTimeout(finishClose, 340);
      return;
    }

    onRequestClose();
  }, [getReturnRect, isClosing, onRequestClose, originRect, reducedMotion]);

  // Modal keyboard controls + focus trapping
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepSpinBy(180);
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepSpinBy(-180);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleClose, stepSpinBy]);

  // Horizontal drag-to-spin pointer handlers
  const onSpinPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = spinRef.current;
    s.dragging = true;
    s.lastPointerX = e.clientX;
    s.lastTime = performance.now();
    s.velocity = 0;
  };

  const onSpinPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = spinRef.current;
    if (!s.dragging) return;
    const now = performance.now();
    const dx = e.clientX - s.lastPointerX;
    const dt = Math.max(0.004, (now - s.lastTime) / 1000);
    const degDelta = dx * 0.65;
    s.angle += degDelta;
    s.target = s.angle;
    s.velocity = clamp(degDelta / dt, -900, 900);
    s.lastPointerX = e.clientX;
    s.lastTime = now;
  };

  const onSpinPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = spinRef.current;
    if (!s.dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    s.dragging = false;
    const projected = s.angle + s.velocity * 0.14;
    s.target = Math.round(projected / 180) * 180;
  };

  const indexLabel = `${String(index + 1).padStart(2, "0")} / ${String(
    total
  ).padStart(2, "0")}`;

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10"
    >
      {/* Dimmed warm chocolate exhibition backdrop */}
      <div
        ref={backdropRef}
        onClick={handleClose}
        className="absolute inset-0 bg-[#1B100D]/75 backdrop-blur-md"
      />

      {/* Modal Layout Container */}
      <div className="relative z-10 mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-6 rounded-2xl border border-border/60 bg-background/95 p-5 shadow-[0_32px_80px_rgba(27,16,13,0.45)] md:grid-cols-[1.15fr_0.85fr] md:gap-10 md:p-9">
        {/* Left: 3D Interactive Frame Inspection Stage */}
        <div className="flex flex-col items-center justify-center">
          <div
            ref={frameCardRef}
            onPointerDown={onSpinPointerDown}
            onPointerMove={onSpinPointerMove}
            onPointerUp={onSpinPointerUp}
            onPointerCancel={onSpinPointerUp}
            title="Drag horizontally to spin frame"
            className="relative flex cursor-grab touch-none items-center justify-center select-none active:cursor-grabbing"
            style={{
              width: `${geom.w}px`,
              height: `${geom.h}px`,
              perspective: "1400px",
            }}
          >
            <div
              ref={spinLayerRef}
              className="relative h-full w-full"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Front Face */}
              <div
                className="absolute inset-0 shadow-[0_24px_48px_rgba(27,16,13,0.38)]"
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                }}
              >
                <FrameArt
                  item={item}
                  width={geom.w}
                  height={geom.h}
                  moulding={geom.moulding}
                  matPad={geom.matPad}
                  frameStyle={geom.frameStyle}
                  hasMat={geom.hasMat}
                  isActive={!isBackSide}
                  glareX={isBackSide ? -0.4 : 0.2}
                />
              </div>

              {/* Back Face */}
              <div
                className="absolute inset-0 shadow-[0_24px_48px_rgba(27,16,13,0.38)]"
                style={{
                  transform: "rotateY(180deg)",
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                }}
              >
                <FrameBack
                  item={item}
                  width={geom.w}
                  height={geom.h}
                  moulding={geom.moulding}
                  frameStyle={geom.frameStyle}
                />
              </div>
            </div>
          </div>

          <p className="mt-4 font-sans text-xs tracking-wide text-muted-foreground">
            Drag frame or press ← / → to inspect front &amp; back
          </p>
        </div>

        {/* Right: Bakery Creation Metadata & Controls */}
        <div className="flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-sans text-xs font-semibold tracking-[0.22em] text-muted-foreground">
                {indexLabel}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={handleClose}
                aria-label={labels.close}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 font-sans text-xs font-medium text-foreground transition-colors hover:bg-[#FFF4E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <svg
                  aria-hidden="true"
                  width="13"
                  height="13"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <path
                    d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
                <span>{labels.close}</span>
              </button>
            </div>

            {item.tag && (
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-chart-2/15 px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3B211A]">
                <span className="h-1.5 w-1.5 rounded-full bg-chart-2" />
                <span>{item.tag}</span>
              </div>
            )}

            <h3
              id={titleId}
              className="mt-3 font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            >
              {item.title}
            </h3>

            {(item.artist || item.year) && (
              <p
                id={descId}
                className="mt-1.5 font-sans text-sm text-muted-foreground"
              >
                {[item.artist, item.year].filter(Boolean).join(" · ")}
              </p>
            )}

            {!item.artist && !item.year && (
              <p id={descId} className="sr-only">
                {item.title} gallery exhibition frame inspection
              </p>
            )}

            {item.details && item.details.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {item.details.map((detail, dIdx) => (
                  <span
                    key={dIdx}
                    className="rounded-full border border-border bg-card px-3 py-1 font-sans text-xs text-foreground shadow-xs"
                  >
                    {detail}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Front / Back Toggle Controls */}
          <div className="border-t border-border pt-5">
            <div
              role="group"
              aria-label="Inspect frame side"
              className="inline-flex rounded-full border border-border bg-card p-1 shadow-xs"
            >
              <button
                type="button"
                onClick={() => flipTo(false)}
                aria-pressed={!isBackSide}
                className={cx(
                  "rounded-full px-4 py-1.5 font-sans text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  !isBackSide
                    ? "bg-[#3B211A] text-[#FFF4E8]"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {labels.front}
              </button>
              <button
                type="button"
                onClick={() => flipTo(true)}
                aria-pressed={isBackSide}
                className={cx(
                  "rounded-full px-4 py-1.5 font-sans text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isBackSide
                    ? "bg-[#3B211A] text-[#FFF4E8]"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {labels.back}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

interface GalleryPaginationProps {
  items: PictureRailItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

function GalleryPagination({
  items,
  activeIndex,
  onSelect,
}: GalleryPaginationProps) {
  return (
    <div
      role="tablist"
      aria-label="Gallery creations"
      className="mt-3 flex flex-wrap items-center justify-center gap-2 px-4"
    >
      {items.map((item, idx) => {
        const selected = idx === activeIndex;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-label={`View ${item.title}`}
            onClick={() => onSelect(idx)}
            className={cx(
              "h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selected
                ? "w-7 bg-chart-2"
                : "w-2.5 bg-border hover:bg-[#C58A52]/60"
            )}
          />
        );
      })}
    </div>
  );
}

interface GalleryStageProps {
  items: PictureRailItem[];
  activeIndex: number | null;
  openIndex: number | null;
  labels: PictureRailGalleryLabels;
  autoplay: boolean;
  interval: number;
  reducedMotion: boolean;
  onSetActive: (index: number | null) => void;
  onOpenFrame: (index: number, originRect: DOMRect | null) => void;
  buttonRefs: React.MutableRefObject<Array<HTMLButtonElement | null>>;
  frameBoxRefs: React.MutableRefObject<Array<HTMLDivElement | null>>;
}

function GalleryStage({
  items,
  activeIndex,
  openIndex,
  labels,
  autoplay,
  interval,
  reducedMotion,
  onSetActive,
  onOpenFrame,
  buttonRefs,
  frameBoxRefs,
}: GalleryStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemNodeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const tiltLayerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const glareValuesRef = useRef<number[]>([]);

  const [stageWidth, setStageWidth] = useState(1200);

  const metrics = useMemo(
    () => computeLayoutMetrics(items, stageWidth),
    [items, stageWidth]
  );

  // Ref snapshot so rAF physics loop never re-binds unnecessarily
  const layoutRef = useRef(metrics);
  layoutRef.current = metrics;

  const activeRef = useRef<number | null>(activeIndex);
  activeRef.current = activeIndex;

  const openRef = useRef<number | null>(openIndex);
  openRef.current = openIndex;

  const physicsRef = useRef<FramePhysicsState[]>([]);
  const interactionRef = useRef({
    dragIndex: null as number | null,
    carouselDragging: false,
    carouselOffset: 0,
    carouselTargetOffset: 0,
    carouselVel: 0,
    dragStartX: 0,
    dragLastX: 0,
    dragLastTime: 0,
    dragMoved: false,
    hoveredIndex: null as number | null,
    isUserInteracting: false,
    lastUserInteractionTime: 0,
    entranceDone: false,
  });

  // Measure stage width cleanly with ResizeObserver
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextW = el.clientWidth;
      if (nextW > 0) setStageWidth(nextW);
    };
    updateWidth();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateWidth);
      return () => window.removeEventListener("resize", updateWidth);
    }

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.round(entry.contentRect.width);
        if (w > 0) setStageWidth(w);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Synchronize physics state length & target geometries when items or metrics change
  useEffect(() => {
    const prev = physicsRef.current;
    const next: FramePhysicsState[] = items.map((item, i) => {
      const g = metrics.geometries[i];
      const tx = metrics.restingPositions[i] ?? 0;
      const existing = prev[i];
      if (existing) {
        return {
          ...existing,
          tx,
          w: g.w,
          h: g.h,
          dropPx: g.dropPx,
        };
      }
      return {
        x: tx,
        vx: 0,
        tx,
        sw: computeDeterministicTilt(item.id, i),
        vsw: 0,
        restTilt: computeDeterministicTilt(item.id, i),
        hoverLift: 0,
        tiltX: 0,
        tiltY: 0,
        pointerXNorm: 0,
        w: g.w,
        h: g.h,
        dropPx: g.dropPx,
      };
    });
    physicsRef.current = next;
  }, [items, metrics]);

  // Entrance brush wave on initial mount
  useEffect(() => {
    if (reducedMotion || interactionRef.current.entranceDone) return;
    interactionRef.current.entranceDone = true;

    const timers: number[] = [];
    items.forEach((_, i) => {
      const t = window.setTimeout(() => {
        const state = physicsRef.current[i];
        if (!state) return;
        const dir = i % 2 === 0 ? 1 : -1;
        state.vsw += dir * 24;
        state.vx += 32;
      }, 90 + i * 75);
      timers.push(t);
    });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [items, reducedMotion]);

  // Trigger subtle neighbor pendulum impulse when active frame changes
  const prevActiveForImpulseRef = useRef<number | null>(null);
  useEffect(() => {
    const prevIdx = prevActiveForImpulseRef.current;
    prevActiveForImpulseRef.current = activeIndex;
    if (reducedMotion || activeIndex === null || prevIdx === activeIndex) return;

    const states = physicsRef.current;
    if (states[activeIndex - 1]) {
      states[activeIndex - 1].vsw -= 13;
      states[activeIndex - 1].vx -= 22;
    }
    if (states[activeIndex + 1]) {
      states[activeIndex + 1].vsw += 13;
      states[activeIndex + 1].vx += 22;
    }
  }, [activeIndex, reducedMotion]);

  // Autoplay loop (pauses during drag, hover, or modal inspection)
  useEffect(() => {
    if (!autoplay || items.length <= 1) return;

    const timer = window.setInterval(() => {
      const inter = interactionRef.current;
      if (
        inter.dragIndex !== null ||
        inter.carouselDragging ||
        inter.hoveredIndex !== null ||
        openRef.current !== null ||
        Date.now() - inter.lastUserInteractionTime < 3500
      ) {
        return;
      }

      const current = activeRef.current;
      const nextIdx =
        current === null ? 0 : (current + 1) % items.length;
      onSetActive(nextIdx);
    }, Math.max(1200, interval));

    return () => window.clearInterval(timer);
  }, [autoplay, interval, items.length, onSetActive]);

  // Main requestAnimationFrame 2D Physics Engine (substeps <= 11.5ms)
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const stepPhysics = (dt: number) => {
      const m = layoutRef.current;
      const states = physicsRef.current;
      const inter = interactionRef.current;
      const actIdx = activeRef.current;
      const n = states.length;
      if (n === 0) return;

      const stageW = stageRef.current?.clientWidth ?? 1200;

      if (reducedMotion) {
        for (let i = 0; i < n; i++) {
          const s = states[i];
          const resting = m.restingPositions[i] ?? s.tx;
          s.x = resting;
          s.tx = resting;
          s.vx = 0;
          s.sw = s.restTilt;
          s.vsw = 0;
          const isAct = actIdx === i;
          s.hoverLift = isAct ? 1 : 0;
          s.tiltX = isAct ? -4 : 0;
          s.tiltY = isAct ? s.pointerXNorm * 3 : 0;
        }
        if (m.mode === "carousel") {
          const focusIdx = actIdx ?? 0;
          const targetCenter = m.restingPositions[focusIdx] ?? 0;
          inter.carouselOffset = stageW * 0.5 - targetCenter;
          inter.carouselTargetOffset = inter.carouselOffset;
        } else {
          inter.carouselOffset = 0;
        }
        return;
      }

      // Compute carousel track motion in mobile/narrow mode
      if (m.mode === "carousel") {
        const focusIdx = actIdx ?? 0;
        const targetCenter = m.restingPositions[focusIdx] ?? 0;
        if (!inter.carouselDragging) {
          inter.carouselTargetOffset = stageW * 0.5 - targetCenter;
          const cK = 52;
          const cD = 12.5;
          const cAccel =
            cK * (inter.carouselTargetOffset - inter.carouselOffset) -
            cD * inter.carouselVel;
          inter.carouselVel += cAccel * dt;
          inter.carouselOffset += inter.carouselVel * dt;

          // Carousel inertia transfers gently into pendulum swing
          for (let i = 0; i < n; i++) {
            states[i].vsw -= cAccel * 0.008 * dt;
          }
        }
      } else {
        inter.carouselOffset = 0;
        inter.carouselVel = 0;
      }

      // Frame horizontal springs & pendulum dynamics
      for (let i = 0; i < n; i++) {
        const s = states[i];
        const baseTx = m.restingPositions[i] ?? s.tx;

        // Breathing gap separating adjacent frames around active/hovered frame
        let breathingShift = 0;
        if (m.mode === "rail" && actIdx !== null && i !== actIdx) {
          const dist = i - actIdx;
          const absDist = Math.abs(dist);
          if (absDist <= 2) {
            breathingShift = Math.sign(dist) * (15 / absDist);
          }
        }
        s.tx = baseTx + breathingShift;

        let ax = 0;
        if (m.mode === "rail") {
          if (inter.dragIndex !== i) {
            const springK = 34;
            const springDamp = 9.2;
            ax = springK * (s.tx - s.x) - springDamp * s.vx;
            s.vx += ax * dt;
            s.x += s.vx * dt;
          }
        } else {
          s.x = baseTx;
          s.vx = 0;
        }

        // Pendulum natural frequency inversely proportional to sqrt(dropPx)
        const omega = Math.sqrt(740 / Math.max(36, s.dropPx));
        const swingDamp = 2.65;
        const torqueFromMotion =
          m.mode === "rail" ? clamp(-ax * 0.045, -180, 180) : 0;
        const angularAccel =
          -omega * omega * (s.sw - s.restTilt) -
          swingDamp * s.vsw +
          torqueFromMotion;
        s.vsw += angularAccel * dt;
        s.sw = clamp(s.sw + s.vsw * dt, -18, 18);

        // Hover / active 3D lift & pointer tilt springs
        const isAct = actIdx === i;
        const targetLift = isAct ? 1 : 0;
        const targetTiltX = isAct ? -6 : 0;
        const targetTiltY = isAct ? clamp(s.pointerXNorm * 4, -4, 4) : 0;

        const liftRate = 14;
        s.hoverLift += (targetLift - s.hoverLift) * Math.min(1, liftRate * dt);
        s.tiltX += (targetTiltX - s.tiltX) * Math.min(1, liftRate * dt);
        s.tiltY += (targetTiltY - s.tiltY) * Math.min(1, liftRate * dt);
      }

      if (m.mode === "rail") {
        resolveContacts(states, inter.dragIndex, 18, Math.max(300, stageW - 18));
      }
    };

    const tick = (now: number) => {
      const rawDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const steps = Math.max(1, Math.ceil(rawDt / MAX_SUBSTEP_S));
      const dt = rawDt / steps;
      for (let s = 0; s < steps; s++) {
        stepPhysics(dt);
      }

      // Apply computed transforms directly to DOM nodes (zero React re-renders!)
      const m = layoutRef.current;
      const states = physicsRef.current;
      const inter = interactionRef.current;

      if (trackRef.current) {
        trackRef.current.style.transform =
          m.mode === "carousel"
            ? `translate3d(${inter.carouselOffset.toFixed(2)}px, 0, 0)`
            : "translate3d(0px, 0, 0)";
      }

      for (let i = 0; i < states.length; i++) {
        const s = states[i];
        const node = itemNodeRefs.current[i];
        if (node) {
          const liftZ = s.hoverLift * 26;
          node.style.transform = `translate3d(${s.x.toFixed(2)}px, 0, ${liftZ.toFixed(1)}px) rotate(${s.sw.toFixed(2)}deg)`;
          node.style.zIndex =
            inter.dragIndex === i
              ? "35"
              : s.hoverLift > 0.25
              ? "25"
              : "10";
        }

        const tiltNode = tiltLayerRefs.current[i];
        if (tiltNode) {
          const scale = 1 + s.hoverLift * 0.12;
          const tz = s.hoverLift * 28;
          tiltNode.style.transform = `perspective(960px) translate3d(0, ${(-s.hoverLift * 4).toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${s.tiltX.toFixed(2)}deg) rotateY(${s.tiltY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        }

        glareValuesRef.current[i] = s.tiltY / 4;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  // Desktop individual frame dragging & hover pointer tilt
  const handleFramePointerDown = (
    index: number,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const inter = interactionRef.current;
    inter.isUserInteracting = true;
    inter.lastUserInteractionTime = Date.now();
    inter.dragMoved = false;
    inter.dragStartX = e.clientX;
    inter.dragLastX = e.clientX;
    inter.dragLastTime = performance.now();

    if (metrics.mode === "rail") {
      inter.dragIndex = index;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const handleFramePointerMove = (
    index: number,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    const inter = interactionRef.current;
    const s = physicsRef.current[index];
    if (!s) return;

    // Update pointer horizontal norm within frame for 3D tilt (±4 deg)
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0) {
      s.pointerXNorm = clamp(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -1,
        1
      );
    }

    if (metrics.mode === "rail" && inter.dragIndex === index) {
      const now = performance.now();
      const dx = e.clientX - inter.dragLastX;
      if (Math.abs(e.clientX - inter.dragStartX) > 6) {
        inter.dragMoved = true;
      }
      const dt = Math.max(0.004, (now - inter.dragLastTime) / 1000);
      const prevVx = s.vx;
      const newVx = clamp(dx / dt, -1400, 1400);
      const accel = (newVx - prevVx) / dt;
      s.x += dx;
      s.vx = newVx;
      s.vsw = clamp(s.vsw - accel * 0.0045, -90, 90);
      const stageW = stageRef.current?.clientWidth ?? 1200;
      resolveContacts(physicsRef.current, index, 18, Math.max(300, stageW - 18));
      inter.dragLastX = e.clientX;
      inter.dragLastTime = now;
    }
  };

  const handleFramePointerUp = (
    index: number,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    const inter = interactionRef.current;
    if (inter.dragIndex === index) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      inter.dragIndex = null;
    }
    inter.isUserInteracting = false;
    inter.lastUserInteractionTime = Date.now();
  };

  // Carousel swipe gestures on narrow viewports
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (metrics.mode !== "carousel") return;
    const inter = interactionRef.current;
    inter.carouselDragging = true;
    inter.dragMoved = false;
    inter.dragStartX = e.clientX;
    inter.dragLastX = e.clientX;
    inter.dragLastTime = performance.now();
    inter.carouselVel = 0;
    inter.lastUserInteractionTime = Date.now();
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (metrics.mode !== "carousel") return;
    const inter = interactionRef.current;
    if (!inter.carouselDragging) return;
    const now = performance.now();
    const dx = e.clientX - inter.dragLastX;
    if (Math.abs(e.clientX - inter.dragStartX) > 6) {
      inter.dragMoved = true;
    }
    const dt = Math.max(0.004, (now - inter.dragLastTime) / 1000);
    inter.carouselOffset += dx;
    inter.carouselVel = clamp(dx / dt, -1600, 1600);
    inter.dragLastX = e.clientX;
    inter.dragLastTime = now;

    // Gentle swing on carousel drag
    for (const s of physicsRef.current) {
      s.vsw = clamp(s.vsw - dx * 0.12, -32, 32);
    }
  };

  const handleStagePointerUp = () => {
    if (metrics.mode !== "carousel") return;
    const inter = interactionRef.current;
    if (!inter.carouselDragging) return;
    inter.carouselDragging = false;
    inter.lastUserInteractionTime = Date.now();

    if (inter.dragMoved) {
      const stageW = stageRef.current?.clientWidth ?? 380;
      const projectedOffset = inter.carouselOffset + inter.carouselVel * 0.16;
      const projectedCenter = stageW * 0.5 - projectedOffset;
      let nearestIdx = 0;
      let bestDist = Infinity;
      metrics.restingPositions.forEach((pos, idx) => {
        const d = Math.abs(pos - projectedCenter);
        if (d < bestDist) {
          bestDist = d;
          nearestIdx = idx;
        }
      });
      onSetActive(nearestIdx);
    }
  };

  const handleFrameClick = (
    index: number,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const inter = interactionRef.current;
    if (inter.dragMoved) {
      inter.dragMoved = false;
      return;
    }
    inter.lastUserInteractionTime = Date.now();

    if (metrics.mode === "carousel" && activeIndex !== index) {
      onSetActive(index);
      return;
    }

    if (activeIndex !== index) {
      onSetActive(index);
    }
    const box = frameBoxRefs.current[index];
    const rect = box
      ? box.getBoundingClientRect()
      : e.currentTarget.getBoundingClientRect();
    onOpenFrame(index, rect);
  };

  const handleFrameKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      const next = (index + 1) % items.length;
      onSetActive(next);
      buttonRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      const prev = (index - 1 + items.length) % items.length;
      onSetActive(prev);
      buttonRefs.current[prev]?.focus();
    }
  };

  const effectiveActive =
    metrics.mode === "carousel" ? activeIndex ?? 0 : activeIndex;

  return (
    <div className="relative w-full">
      {/* Exhibition Gallery Stage */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerCancel={handleStagePointerUp}
        onMouseLeave={() => {
          interactionRef.current.hoveredIndex = null;
          if (metrics.mode === "rail" && openIndex === null) {
            onSetActive(null);
          }
        }}
        className={cx(
          "relative w-full overflow-hidden select-none",
          metrics.mode === "carousel" ? "touch-pan-y cursor-grab active:cursor-grabbing" : ""
        )}
        style={{
          height: `${metrics.stageHeight}px`,
          background:
            "linear-gradient(180deg, rgba(233,215,195,0.22) 0%, rgba(250,245,237,0.75) 14%, rgba(255,244,232,0.92) 72%, rgba(233,215,195,0.28) 100%)",
        }}
      >
        {/* Wall-mounted picture rail moulding & brass rail accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 z-20"
          style={{ top: `${RAIL_Y - 14}px` }}
        >
          {/* Upper architectural cream moulding */}
          <div
            className="h-3 w-full"
            style={{
              background:
                "linear-gradient(180deg, #FDFBF7 0%, #EFE6D8 55%, #DCCBB5 100%)",
              boxShadow: "0 2px 5px rgba(27,16,13,0.12)",
            }}
          />
          {/* Brushed brass rail track */}
          <div
            className="h-[4px] w-full"
            style={{
              background:
                "linear-gradient(90deg, #9A6F3A 0%, #DFBC80 28%, #B28246 54%, #E8C98F 78%, #8B602B 100%)",
              boxShadow:
                "0 2px 6px rgba(27,16,13,0.18), inset 0 1px 0 rgba(255,244,232,0.65)",
            }}
          />
        </div>

        {/* Subtle lower ambient exhibition wall shadow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#E9D7C3]/35 to-transparent"
        />

        {/* Moving Track (frames anchor at railY and swing as pendulums) */}
        <div
          ref={trackRef}
          className="absolute inset-0 will-change-transform"
          style={{ transformStyle: "preserve-3d" }}
        >
          {items.map((item, idx) => {
            const g = metrics.geometries[idx];
            if (!g) return null;
            const isAct = effectiveActive === idx;
            const isOpened = openIndex === idx;

            return (
              <div
                key={item.id}
                ref={(el) => {
                  itemNodeRefs.current[idx] = el;
                }}
                className="absolute will-change-transform"
                style={{
                  top: `${RAIL_Y}px`,
                  left: 0,
                  width: `${g.w}px`,
                  marginLeft: `${-g.w * 0.5}px`,
                  transformOrigin: "50% 0px",
                  transform: `translate3d(${metrics.restingPositions[idx] ?? 0}px, 0, 0)`,
                  opacity: isOpened ? 0 : 1,
                }}
              >
                {/* Brass rail hook & twin angled wires */}
                <Hook dropPx={g.dropPx} frameWidth={g.w} isActive={isAct} />

                {/* Interactive hanging frame button */}
                <button
                  ref={(el) => {
                    buttonRefs.current[idx] = el;
                  }}
                  type="button"
                  aria-label={`${item.title} — ${labels.open}`}
                  aria-pressed={isAct}
                  onMouseEnter={() => {
                    interactionRef.current.hoveredIndex = idx;
                    if (metrics.mode === "rail") {
                      onSetActive(idx);
                    }
                  }}
                  onFocus={() => {
                    onSetActive(idx);
                  }}
                  onPointerDown={(e) => handleFramePointerDown(idx, e)}
                  onPointerMove={(e) => handleFramePointerMove(idx, e)}
                  onPointerUp={(e) => handleFramePointerUp(idx, e)}
                  onPointerCancel={(e) => handleFramePointerUp(idx, e)}
                  onClick={(e) => handleFrameClick(idx, e)}
                  onKeyDown={(e) => handleFrameKeyDown(idx, e)}
                  className={cx(
                    "group relative block w-full cursor-pointer border-0 bg-transparent p-0 text-left focus-visible:outline-none",
                    metrics.mode === "rail" ? "cursor-grab active:cursor-grabbing" : ""
                  )}
                  style={{ marginTop: `${g.dropPx}px` }}
                >
                  {/* 3D Hover Lift & Pointer Tilt Wrapper */}
                  <div
                    ref={(el) => {
                      tiltLayerRefs.current[idx] = el;
                    }}
                    className="relative will-change-transform"
                    style={{ transformOrigin: "50% 45%" }}
                  >
                    {/* Captured DOMRect target + realistic gallery drop shadow hugging ONLY the frame */}
                    <div
                      ref={(el) => {
                        frameBoxRefs.current[idx] = el;
                      }}
                      className="relative rounded-[1px] ring-0 transition-shadow duration-300 group-focus-visible:ring-2 group-focus-visible:ring-ring group-focus-visible:ring-offset-4 group-focus-visible:ring-offset-background"
                      style={{
                        width: `${g.w}px`,
                        height: `${g.h}px`,
                        boxShadow: isAct
                          ? "0 24px 36px -8px rgba(27,16,13,0.44), 0 10px 18px -6px rgba(59,33,26,0.28)"
                          : "0 14px 22px -6px rgba(27,16,13,0.28), 0 4px 10px -4px rgba(59,33,26,0.18)",
                      }}
                    >
                      <FrameArt
                        item={item}
                        width={g.w}
                        height={g.h}
                        moulding={g.moulding}
                        matPad={g.matPad}
                        frameStyle={g.frameStyle}
                        hasMat={g.hasMat}
                        isActive={isAct}
                        glareX={glareValuesRef.current[idx] ?? 0}
                        showPictureLight
                      />
                    </div>

                    {/* Product Tag Badge beneath bottom-right corner */}
                    {item.tag && (
                      <div className="pointer-events-none mt-2.5 flex justify-end">
                        <span
                          className={cx(
                            "inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 font-sans text-[9px] font-semibold uppercase tracking-[0.14em] transition-all duration-200",
                            isAct
                              ? "border-[#C58A52]/65 bg-[#3B211A] text-[#FFF4E8] shadow-sm"
                              : "border-border bg-card/90 text-muted-foreground"
                          )}
                        >
                          {item.tag}
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Carousel Pagination Pills on Mobile / Narrow Screens */}
      {metrics.mode === "carousel" && items.length > 1 && (
        <GalleryPagination
          items={items}
          activeIndex={effectiveActive ?? 0}
          onSelect={(idx) => {
            interactionRef.current.lastUserInteractionTime = Date.now();
            onSetActive(idx);
          }}
        />
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Public PictureRailGallery Component                                        */
/* -------------------------------------------------------------------------- */

export function PictureRailGallery({
  items,
  eyebrow,
  heading,
  caption,
  action,
  autoplay = false,
  interval = 2600,
  active,
  onActiveChange,
  onOpenChange,
  labels: labelsProp,
  className,
  ...sectionProps
}: PictureRailGalleryProps) {
  const isControlled = active !== undefined;
  const [uncontrolledActive, setUncontrolledActive] = useState<number | null>(
    null
  );
  const currentActive = isControlled ? active ?? null : uncontrolledActive;

  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const frameBoxRefs = useRef<Array<HTMLDivElement | null>>([]);

  const mergedLabels: PictureRailGalleryLabels = useMemo(
    () => ({
      ...DEFAULT_LABELS,
      ...labelsProp,
    }),
    [labelsProp]
  );

  // Listen to prefers-reduced-motion dynamically
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const handleSetActive = useCallback(
    (next: number | null) => {
      if (!isControlled) {
        setUncontrolledActive(next);
      }
      onActiveChange?.(next);
    },
    [isControlled, onActiveChange]
  );

  const handleOpenFrame = useCallback(
    (index: number, rect: DOMRect | null) => {
      setOriginRect(rect);
      setOpenIndex(index);
      onOpenChange?.(index);
    },
    [onOpenChange]
  );

  const handleCloseModal = useCallback(() => {
    const closingIdx = openIndex;
    setOpenIndex(null);
    setOriginRect(null);
    onOpenChange?.(null);

    if (closingIdx !== null) {
      window.requestAnimationFrame(() => {
        buttonRefs.current[closingIdx]?.focus({ preventScroll: true });
      });
    }
  }, [onOpenChange, openIndex]);

  const getReturnRect = useCallback(() => {
    if (openIndex === null) return null;
    const el = frameBoxRefs.current[openIndex];
    return el ? el.getBoundingClientRect() : null;
  }, [openIndex]);

  const activeItem =
    currentActive !== null && items[currentActive]
      ? items[currentActive]
      : null;

  const openItem =
    openIndex !== null && items[openIndex] ? items[openIndex] : null;

  return (
    <section
      aria-label={heading ?? "Interactive Bakery Exhibition Gallery"}
      className={cx(
        "relative w-full overflow-hidden bg-background py-16 text-foreground md:py-24",
        className
      )}
      {...sectionProps}
    >
      {/* Editorial Header */}
      {(eyebrow || heading || caption || action) && (
        <div className="mx-auto mb-10 max-w-7xl px-6 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              {eyebrow && (
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.26em] text-[#C58A52]">
                  {eyebrow}
                </p>
              )}
              {heading && (
                <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                  {heading}
                </h2>
              )}
              {caption && (
                <p className="mt-4 font-sans text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {caption}
                </p>
              )}
            </div>
            {action && <div className="shrink-0">{action}</div>}
          </div>
        </div>
      )}

      {/* Interactive Physics Stage */}
      <GalleryStage
        items={items}
        activeIndex={currentActive}
        openIndex={openIndex}
        labels={mergedLabels}
        autoplay={autoplay}
        interval={interval}
        reducedMotion={reducedMotion}
        onSetActive={handleSetActive}
        onOpenFrame={handleOpenFrame}
        buttonRefs={buttonRefs}
        frameBoxRefs={frameBoxRefs}
      />

      {/* Exhibition Caption Bar below rail */}
      <div className="mx-auto mt-6 flex max-w-7xl flex-col items-center justify-between gap-3 px-6 text-center sm:flex-row sm:px-8 sm:text-left lg:px-12">
        <div className="min-h-[28px]">
          {activeItem ? (
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
              <span className="font-serif text-lg font-medium text-foreground">
                {activeItem.title}
              </span>
              {activeItem.artist && (
                <span className="font-sans text-xs text-muted-foreground">
                  — {activeItem.artist}
                </span>
              )}
              <span className="inline-flex items-center rounded-full border border-border bg-card px-2.5 py-0.5 font-sans text-[11px] font-medium text-[#C58A52]">
                {mergedLabels.open}
              </span>
            </div>
          ) : (
            <p className="font-sans text-sm text-muted-foreground">
              Move your pointer, lift a frame, and explore our creations.
            </p>
          )}
        </div>

        <p className="font-sans text-xs tracking-wide text-muted-foreground">
          Drag frames horizontally to slide &amp; swing · Click an illuminated frame to inspect both sides
        </p>
      </div>

      {/* 3D Inspection Modal Portal */}
      {openItem && openIndex !== null && (
        <Detail
          item={openItem}
          index={openIndex}
          total={items.length}
          labels={mergedLabels}
          originRect={originRect}
          getReturnRect={getReturnRect}
          reducedMotion={reducedMotion}
          onRequestClose={handleCloseModal}
        />
      )}
    </section>
  );
}

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type ResizeHandle = "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se";

export const MIN_CROP_PCT = 8;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Computes a centered crop rectangle for a given target width/height aspect ratio inside
 * a stage with aspect ratio `stageAspect` (`stageW / stageH`).
 */
export function fitAspectCropRect(
  stageAspect: number,
  targetRatio: number | null
): CropRect {
  if (!targetRatio || targetRatio <= 0 || !stageAspect || stageAspect <= 0) {
    return { x: 0, y: 0, width: 100, height: 100 };
  }

  let widthPct = 86;
  let heightPct = (widthPct * stageAspect) / targetRatio;
  if (heightPct > 90) {
    heightPct = 90;
    widthPct = (heightPct * targetRatio) / stageAspect;
  }
  if (widthPct > 94) {
    widthPct = 94;
    heightPct = (widthPct * stageAspect) / targetRatio;
  }

  const width = clamp(round2(widthPct), MIN_CROP_PCT, 100);
  const height = clamp(round2(heightPct), MIN_CROP_PCT, 100);
  return {
    x: round2((100 - width) / 2),
    y: round2((100 - height) / 2),
    width,
    height,
  };
}

/**
 * Moves the crop box by percentage deltas, clamping strictly within 0..100
 * without altering crop dimensions. Holding Shift constrains movement to the dominant axis.
 */
export function moveCropRect(
  startRect: CropRect,
  dxPct: number,
  dyPct: number,
  shiftAxisLock = false
): CropRect {
  let effectiveDx = dxPct;
  let effectiveDy = dyPct;
  if (shiftAxisLock) {
    if (Math.abs(dxPct) >= Math.abs(dyPct)) {
      effectiveDy = 0;
    } else {
      effectiveDx = 0;
    }
  }

  const x = clamp(round2(startRect.x + effectiveDx), 0, round2(100 - startRect.width));
  const y = clamp(round2(startRect.y + effectiveDy), 0, round2(100 - startRect.height));
  return {
    x,
    y,
    width: startRect.width,
    height: startRect.height,
  };
}

/**
 * Resizes the crop box from any of the 8 corner or side handles.
 * Respects `targetRatio` unless `targetRatio` is null or `shiftFree` is held.
 */
export function resizeCropRect(
  startRect: CropRect,
  handle: ResizeHandle,
  dxPct: number,
  dyPct: number,
  stageAspect: number,
  targetRatio: number | null,
  shiftFree = false
): CropRect {
  const safeStageAspect = stageAspect > 0 ? stageAspect : 1;
  const startLeft = startRect.x;
  const startTop = startRect.y;
  const startRight = startRect.x + startRect.width;
  const startBottom = startRect.y + startRect.height;

  // Free resize (Free preset or Shift+Drag override)
  if (!targetRatio || targetRatio <= 0 || shiftFree) {
    let left = startLeft;
    let right = startRight;
    let top = startTop;
    let bottom = startBottom;

    if (handle.includes("w")) {
      left = clamp(startLeft + dxPct, 0, startRight - MIN_CROP_PCT);
    }
    if (handle.includes("e")) {
      right = clamp(startRight + dxPct, startLeft + MIN_CROP_PCT, 100);
    }
    if (handle.includes("n")) {
      top = clamp(startTop + dyPct, 0, startBottom - MIN_CROP_PCT);
    }
    if (handle.includes("s")) {
      bottom = clamp(startBottom + dyPct, startTop + MIN_CROP_PCT, 100);
    }

    return {
      x: round2(left),
      y: round2(top),
      width: round2(right - left),
      height: round2(bottom - top),
    };
  }

  // Aspect-locked resize: pctRatio = wPct / hPct
  const pctRatio = targetRatio / safeStageAspect;
  const minW = Math.max(MIN_CROP_PCT, MIN_CROP_PCT * pctRatio);
  const minH = minW / pctRatio;

  const isHorizontalOnly = handle === "e" || handle === "w";
  const isVerticalOnly = handle === "n" || handle === "s";

  if (isHorizontalOnly) {
    const anchorX = handle === "w" ? startRight : startLeft;
    const rawW = handle === "w" ? anchorX - (startLeft + dxPct) : startRight + dxPct - anchorX;
    const midY = (startTop + startBottom) / 2;
    const maxWByX = handle === "w" ? anchorX : 100 - anchorX;
    const maxHByY = 2 * Math.min(midY, 100 - midY);
    const maxW = Math.min(maxWByX, maxHByY * pctRatio);

    const nextW = clamp(rawW, Math.min(minW, maxW), maxW);
    const nextH = nextW / pctRatio;
    const nextX = handle === "w" ? anchorX - nextW : anchorX;
    const nextY = clamp(midY - nextH / 2, 0, 100 - nextH);

    return {
      x: round2(nextX),
      y: round2(nextY),
      width: round2(nextW),
      height: round2(nextH),
    };
  }

  if (isVerticalOnly) {
    const anchorY = handle === "n" ? startBottom : startTop;
    const rawH = handle === "n" ? anchorY - (startTop + dyPct) : startBottom + dyPct - anchorY;
    const midX = (startLeft + startRight) / 2;
    const maxHByY = handle === "n" ? anchorY : 100 - anchorY;
    const maxWByX = 2 * Math.min(midX, 100 - midX);
    const maxH = Math.min(maxHByY, maxWByX / pctRatio);

    const nextH = clamp(rawH, Math.min(minH, maxH), maxH);
    const nextW = nextH * pctRatio;
    const nextY = handle === "n" ? anchorY - nextH : anchorY;
    const nextX = clamp(midX - nextW / 2, 0, 100 - nextW);

    return {
      x: round2(nextX),
      y: round2(nextY),
      width: round2(nextW),
      height: round2(nextH),
    };
  }

  // Corner handle: opposite corner stays anchored
  const anchorX = handle.includes("w") ? startRight : startLeft;
  const anchorY = handle.includes("n") ? startBottom : startTop;

  const candidateWFromX = handle.includes("w")
    ? anchorX - (startLeft + dxPct)
    : startRight + dxPct - anchorX;
  const candidateHFromY = handle.includes("n")
    ? anchorY - (startTop + dyPct)
    : startBottom + dyPct - anchorY;
  const candidateWFromY = candidateHFromY * pctRatio;

  const desiredW =
    Math.abs(candidateWFromX - startRect.width) >= Math.abs(candidateWFromY - startRect.width)
      ? candidateWFromX
      : candidateWFromY;

  const maxAvailW = handle.includes("w") ? anchorX : 100 - anchorX;
  const maxAvailH = handle.includes("n") ? anchorY : 100 - anchorY;
  const maxBoundW = Math.min(maxAvailW, maxAvailH * pctRatio);

  const nextW = clamp(desiredW, Math.min(minW, maxBoundW), maxBoundW);
  const nextH = nextW / pctRatio;
  const nextX = handle.includes("w") ? anchorX - nextW : anchorX;
  const nextY = handle.includes("n") ? anchorY - nextH : anchorY;

  return {
    x: round2(nextX),
    y: round2(nextY),
    width: round2(nextW),
    height: round2(nextH),
  };
}

/**
 * Pans image focal point (`0..100`, centered at 50) directly with pointer deltas.
 */
export function panImagePosition(
  startFocalX: number,
  startFocalY: number,
  dxPct: number,
  dyPct: number,
  shiftAxisLock = false
): { focalX: number; focalY: number } {
  let effDx = dxPct;
  let effDy = dyPct;
  if (shiftAxisLock) {
    if (Math.abs(dxPct) >= Math.abs(dyPct)) {
      effDy = 0;
    } else {
      effDx = 0;
    }
  }
  return {
    focalX: clamp(round2(startFocalX + effDx), 0, 100),
    focalY: clamp(round2(startFocalY + effDy), 0, 100),
  };
}

/**
 * Computes next zoom level from mouse wheel deltaY without jitter.
 */
export function computeWheelZoom(
  currentZoom: number,
  deltaY: number,
  minZoom = 0.5,
  maxZoom = 3
): number {
  const step = deltaY < 0 ? 0.1 : -0.1;
  return clamp(Math.round((currentZoom + step) * 100) / 100, minZoom, maxZoom);
}

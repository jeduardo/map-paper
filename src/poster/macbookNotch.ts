const MACBOOK_NOTCHES: Record<string, { width: number; height: number }> = {
  "macbook-air-13": { width: 0.1311, height: 0.036 },
  "macbook-air-15": { width: 0.12236, height: 0.03375 },
  "macbook-pro-14-retina": { width: 0.12236, height: 0.0315 },
  "macbook-pro-16": { width: 0.10925, height: 0.02925 },
};

export interface NotchBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function macbookNotchBounds(
  sizeId: string,
  width: number,
  height: number,
  enabled = true,
): NotchBounds | null {
  const notch = MACBOOK_NOTCHES[sizeId];
  if (!enabled || !notch) return null;

  const notchWidth = width * notch.width;
  return {
    x: (width - notchWidth) / 2,
    y: 0,
    width: notchWidth,
    height: height * notch.height,
  };
}

export function macbookNotchContourBounds(
  sizeId: string,
  width: number,
  height: number,
  enabled = true,
): NotchBounds | null {
  const notch = macbookNotchBounds(sizeId, width, height, enabled);
  if (!notch) return null;

  const scale = Math.min(width, height);
  const horizontalMargin = scale * 0.00225;
  const verticalMargin = scale * 0.0016;
  return {
    x: notch.x - horizontalMargin,
    y: notch.y,
    width: notch.width + 2 * horizontalMargin,
    height: notch.height + verticalMargin,
  };
}

export function macbookNotchClipPath(sizeId: string, width: number, height: number) {
  const notch = macbookNotchBounds(sizeId, width, height);
  if (!notch) return undefined;

  const left = notch.x;
  const right = notch.x + notch.width;
  const bottom = notch.y + notch.height;
  const radius = notch.height * 0.3;
  const point = (value: number) => Number(value.toFixed(2));
  return `path("M 0 0 H ${point(left)} V ${point(bottom - radius)} Q ${point(left)} ${point(bottom)} ${point(left + radius)} ${point(bottom)} H ${point(right - radius)} Q ${point(right)} ${point(bottom)} ${point(right)} ${point(bottom - radius)} V 0 H ${width} V ${height} H 0 Z")`;
}

function traceNotchContour(
  ctx: CanvasRenderingContext2D,
  notch: NotchBounds,
  startY: number,
) {
  const radius = notch.height * 0.3;
  ctx.beginPath();
  ctx.moveTo(notch.x, startY);
  ctx.lineTo(notch.x, notch.y + notch.height - radius);
  ctx.quadraticCurveTo(
    notch.x,
    notch.y + notch.height,
    notch.x + radius,
    notch.y + notch.height,
  );
  ctx.lineTo(notch.x + notch.width - radius, notch.y + notch.height);
  ctx.quadraticCurveTo(
    notch.x + notch.width,
    notch.y + notch.height,
    notch.x + notch.width,
    notch.y + notch.height - radius,
  );
  ctx.lineTo(notch.x + notch.width, startY);
}

export function clearMacbookNotchArea(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  sizeId: string,
) {
  const notch = macbookNotchBounds(sizeId, width, height);
  if (!notch) return;

  const radius = notch.height * 0.3;
  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.moveTo(notch.x, 0);
  ctx.lineTo(notch.x + notch.width, 0);
  ctx.lineTo(notch.x + notch.width, notch.height - radius);
  ctx.quadraticCurveTo(
    notch.x + notch.width,
    notch.height,
    notch.x + notch.width - radius,
    notch.height,
  );
  ctx.lineTo(notch.x + radius, notch.height);
  ctx.quadraticCurveTo(notch.x, notch.height, notch.x, notch.height - radius);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function clearMacbookNotchTopRule(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  sizeId: string,
  borderInset: number,
  lineWidth: number,
) {
  const contour = macbookNotchContourBounds(sizeId, width, height);
  if (!contour) return;

  ctx.save();
  ctx.globalCompositeOperation = "destination-out";
  ctx.clearRect(contour.x, borderInset - lineWidth / 2, contour.width, lineWidth);
  ctx.restore();
}

export function macbookNotchContourWidth(width: number, height: number) {
  return Math.max(1, Math.min(width, height) * 0.0015);
}

export function drawMacbookNotchContour(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  sizeId: string,
  color: string,
  borderInset: number,
  enabled = true,
) {
  const notch = macbookNotchContourBounds(sizeId, width, height, enabled);
  if (!notch) return;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = macbookNotchContourWidth(width, height);
  ctx.lineJoin = "round";
  traceNotchContour(ctx, notch, borderInset);
  ctx.stroke();
  ctx.restore();
}

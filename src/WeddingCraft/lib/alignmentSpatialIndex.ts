import { CanvasElement } from '../types';

export interface SpatialTarget {
  coord: number;
  minOther: number;
  maxOther: number;
  isCanvasCenter?: boolean;
}

export interface AlignmentSpatialIndex {
  canvasWidth: number;
  canvasHeight: number;
  canvasCenterX: number;
  canvasCenterY: number;
  cellSize: number;
  bucketsX: Map<number, SpatialTarget[]>;
  bucketsY: Map<number, SpatialTarget[]>;
  staticTargetsX: number[];
  staticTargetsY: number[];
}

export interface SnapQueryResult {
  snappedCanvasX: number;
  snappedCanvasY: number;
  guidelines: any[];
  guideKey: string;
}

const DEFAULT_CELL_SIZE = 120;

function addTargetToBuckets(
  buckets: Map<number, SpatialTarget[]>,
  target: SpatialTarget,
  cellSize: number
) {
  const cell = Math.floor(target.coord / cellSize);
  const existing = buckets.get(cell);
  if (existing) {
    existing.push(target);
  } else {
    buckets.set(cell, [target]);
  }
}

/**
 * Builds a spatial bucket index over all non-dragged visible elements so drag snapping
 * only checks nearby alignment targets instead of scanning every element on every mouse move.
 */
export function buildAlignmentIndex(
  elements: CanvasElement[],
  canvasWidth: number,
  canvasHeight: number,
  excludedIds?: Set<string>,
  cellSize = DEFAULT_CELL_SIZE
): AlignmentSpatialIndex {
  const canvasCenterX = canvasWidth / 2;
  const canvasCenterY = canvasHeight / 2;
  const bucketsX = new Map<number, SpatialTarget[]>();
  const bucketsY = new Map<number, SpatialTarget[]>();

  for (let i = 0; i < elements.length; i++) {
    const other = elements[i];
    if (!other || other.visible === false || (excludedIds && excludedIds.has(other.id))) {
      continue;
    }

    const ox = other.transform?.x || 0;
    const oy = other.transform?.y || 0;
    const ow = other.transform?.width || 0;
    const oh = other.transform?.height || 0;

    addTargetToBuckets(bucketsX, { coord: ox, minOther: oy, maxOther: oy + oh }, cellSize);
    addTargetToBuckets(bucketsX, { coord: ox + ow / 2, minOther: oy, maxOther: oy + oh }, cellSize);
    addTargetToBuckets(bucketsX, { coord: ox + ow, minOther: oy, maxOther: oy + oh }, cellSize);

    addTargetToBuckets(bucketsY, { coord: oy, minOther: ox, maxOther: ox + ow }, cellSize);
    addTargetToBuckets(bucketsY, { coord: oy + oh / 2, minOther: ox, maxOther: ox + ow }, cellSize);
    addTargetToBuckets(bucketsY, { coord: oy + oh, minOther: ox, maxOther: ox + ow }, cellSize);
  }

  return {
    canvasWidth,
    canvasHeight,
    canvasCenterX,
    canvasCenterY,
    cellSize,
    bucketsX,
    bucketsY,
    staticTargetsX: [0, canvasCenterX, canvasWidth],
    staticTargetsY: [0, canvasCenterY, canvasHeight]
  };
}

function collectNearbyCoords(
  buckets: Map<number, SpatialTarget[]>,
  staticCoords: number[],
  coordsToProbe: number[],
  snapDistance: number,
  cellSize: number
): number[] {
  const seen = new Set<number>(staticCoords);

  for (let p = 0; p < coordsToProbe.length; p++) {
    const coord = coordsToProbe[p];
    const minCell = Math.floor((coord - snapDistance - 4) / cellSize);
    const maxCell = Math.floor((coord + snapDistance + 4) / cellSize);

    for (let c = minCell; c <= maxCell; c++) {
      const list = buckets.get(c);
      if (!list) continue;
      for (let i = 0; i < list.length; i++) {
        seen.add(list[i].coord);
      }
    }
  }

  return Array.from(seen);
}

/**
 * Evaluates snapping for an element at `(curX, curY)` querying only nearby spatial buckets.
 */
export function queryAlignmentSnap(
  index: AlignmentSpatialIndex,
  curX: number,
  curY: number,
  currentW: number,
  currentH: number,
  snapDistance = 6
): SnapQueryResult {
  const elLeft = curX;
  const elCenterX = curX + currentW / 2;
  const elRight = curX + currentW;

  const elTop = curY;
  const elCenterY = curY + currentH / 2;
  const elBottom = curY + currentH;

  const candidateTargetsX = collectNearbyCoords(
    index.bucketsX,
    index.staticTargetsX,
    [elLeft, elCenterX, elRight],
    snapDistance,
    index.cellSize
  );
  const candidateTargetsY = collectNearbyCoords(
    index.bucketsY,
    index.staticTargetsY,
    [elTop, elCenterY, elBottom],
    snapDistance,
    index.cellSize
  );

  let bestDeltaX = 0;
  let minDiffX = snapDistance + 1;
  let guideLineX: number | null = null;
  let isCanvasCenterVert = false;

  for (let i = 0; i < candidateTargetsX.length; i++) {
    const tx = candidateTargetsX[i];
    const isCanvasCenterCandidate = Math.abs(tx - index.canvasCenterX) < 0.5;
    const currentSnapDist = isCanvasCenterCandidate ? snapDistance + 4 : snapDistance;

    const diffL = tx - elLeft;
    if (Math.abs(diffL) < Math.abs(minDiffX) && Math.abs(diffL) <= currentSnapDist) {
      minDiffX = diffL;
      bestDeltaX = diffL;
      guideLineX = tx;
      isCanvasCenterVert = isCanvasCenterCandidate;
    }

    const diffC = tx - elCenterX;
    if (Math.abs(diffC) < Math.abs(minDiffX) && Math.abs(diffC) <= currentSnapDist) {
      minDiffX = diffC;
      bestDeltaX = diffC;
      guideLineX = tx;
      isCanvasCenterVert = isCanvasCenterCandidate;
    }

    const diffR = tx - elRight;
    if (Math.abs(diffR) < Math.abs(minDiffX) && Math.abs(diffR) <= currentSnapDist) {
      minDiffX = diffR;
      bestDeltaX = diffR;
      guideLineX = tx;
      isCanvasCenterVert = isCanvasCenterCandidate;
    }
  }

  let bestDeltaY = 0;
  let minDiffY = snapDistance + 1;
  let guideLineY: number | null = null;

  for (let i = 0; i < candidateTargetsY.length; i++) {
    const ty = candidateTargetsY[i];

    const diffT = ty - elTop;
    if (Math.abs(diffT) < Math.abs(minDiffY) && Math.abs(diffT) <= snapDistance) {
      minDiffY = diffT;
      bestDeltaY = diffT;
      guideLineY = ty;
    }

    const diffC = ty - elCenterY;
    if (Math.abs(diffC) < Math.abs(minDiffY) && Math.abs(diffC) <= snapDistance) {
      minDiffY = diffC;
      bestDeltaY = diffC;
      guideLineY = ty;
    }

    const diffB = ty - elBottom;
    if (Math.abs(diffB) < Math.abs(minDiffY) && Math.abs(diffB) <= snapDistance) {
      minDiffY = diffB;
      bestDeltaY = diffB;
      guideLineY = ty;
    }
  }

  const snappedCanvasX =
    Math.abs(minDiffX) <= (isCanvasCenterVert ? snapDistance + 6 : snapDistance)
      ? curX + bestDeltaX
      : curX;
  const snappedCanvasY =
    Math.abs(minDiffY) <= snapDistance ? curY + bestDeltaY : curY;

  const newGuides: any[] = [];
  let guideKey = '';

  const isSnappedToCanvasCenter =
    guideLineX !== null && Math.abs(guideLineX - index.canvasCenterX) < 1;

  newGuides.push({
    type: 'vertical',
    isCanvasCenter: true,
    isSnapped: isSnappedToCanvasCenter,
    points: [index.canvasCenterX, -1000, index.canvasCenterX, index.canvasHeight + 1000]
  });
  guideKey += `canvasCenter:${isSnappedToCanvasCenter ? 'snapped' : 'active'};`;

  if (guideLineX !== null && !isSnappedToCanvasCenter && Math.abs(minDiffX) <= snapDistance) {
    newGuides.push({
      type: 'vertical',
      isCanvasCenter: false,
      isSnapped: false,
      points: [guideLineX, -500, guideLineX, index.canvasHeight + 500]
    });
    guideKey += `x:${Math.round(guideLineX)};`;
  }

  if (guideLineY !== null && Math.abs(minDiffY) <= snapDistance) {
    newGuides.push({
      type: 'horizontal',
      points: [-500, guideLineY, index.canvasWidth + 500, guideLineY]
    });
    guideKey += `y:${Math.round(guideLineY)};`;
  }

  return {
    snappedCanvasX,
    snappedCanvasY,
    guidelines: newGuides,
    guideKey
  };
}

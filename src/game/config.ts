export interface Vec2 {
  x: number;
  y: number;
}

export interface PinDef {
  x: number;
  y: number;
  radius: number;
  kind: 'nail' | 'bumper' | 'divider_cap';
  restitution: number;
  color?: number;
}

export interface WallSegment {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  material: 'wood' | 'lane_divider' | 'rubber' | 'one_way';
  restitution: number;
  /** 若為 one_way，法向量指向允許穿過的反面（即阻擋方向） */
  blockNormal?: Vec2;
}

export interface LaneDef {
  index: number;
  label: string;
  xMin: number;
  xMax: number;
  xCenter: number;
}

// 經典 12 洞小時候彈珠堂局部 2D 座標規格
export const BOARD = {
  width: 13.4,
  height: 21.4,
  halfWidth: 6.7,
  halfHeight: 10.7,
  /** 檯面傾斜仰角（弧度） */
  tiltAngle: (15 * Math.PI) / 180,
  /** 鋼珠半徑（搭配 12 洞寬度，淨洞寬約為球徑 1.9 倍，入洞順暢不卡珠） */
  ballRadius: 0.245,
  /** 發射滑道內隔板 X */
  shooterWallX: 5.66,
  /** 發射滑道中心 X */
  shooterCenterX: 6.18,
  /** 發射滑道隔板頂端 Y */
  shooterWallTopY: 4.1,
  /** 頂部大圓弧圓心 Y 與半徑 */
  archCenterY: 4.0,
  archRadius: 6.7,
  /** 拉桿靜止時頂面 Y */
  plungerRestY: -7.9,
  /** 拉桿最大下拉行程 */
  plungerMaxPull: 2.15,
  /** 經典小時候彈珠堂 12 洞球道 */
  laneCount: 12,
  /** 球道隔板頂端 Y */
  laneTopY: -7.0,
  /** 球道底部緩衝板 Y */
  laneBottomY: -10.15,
  /** 判定進洞結算的 Y 閾值 */
  laneSettleY: -9.1,
  /** 機台上方右側實體投珠口位置（依原本順序：[倍率, 投入顆數, 投入洞口]） */
  topFeedX: 4.05,
  topFeedY: 11.48,
  /** 球從上方投珠導槽進入右側發射道的落點 */
  dropSpawnX: 6.18,
  dropSpawnY: 3.1
} as const;

export const PHYSICS = {
  gravity: 27.5,
  damping: 0.9986,
  subSteps: 8,
  maxSpeed: 46.0,
  plungerMaxLaunchSpeed: 42.5,
  plungerMinLaunchSpeed: 23.5
} as const;

/** 建立底部經典 12 條球道資訊 */
export function buildLanes(): LaneDef[] {
  const playLeft = -BOARD.halfWidth;
  const playRight = BOARD.shooterWallX;
  const laneWidth = (playRight - playLeft) / BOARD.laneCount;
  const lanes: LaneDef[] = [];

  for (let i = 0; i < BOARD.laneCount; i++) {
    const xMin = playLeft + i * laneWidth;
    const xMax = xMin + laneWidth;
    lanes.push({
      index: i,
      label: `${i + 1}`,
      xMin,
      xMax,
      xCenter: (xMin + xMax) * 0.5
    });
  }
  return lanes;
}

/** 建立所有鐵釘、橡皮彈力圈與 12 洞球道隔板頂帽 */
export function buildPins(lanes: LaneDef[]): PinDef[] {
  const pins: PinDef[] = [];
  const playLeft = -BOARD.halfWidth;
  const playRight = BOARD.shooterWallX;
  const playCenter = (playLeft + playRight) * 0.5;

  // 1. 頂部圓弧內側分流釘
  const topArcPins: Array<[number, number]> = [
    [-4.3, 7.6],
    [-2.4, 8.7],
    [-0.5, 9.0],
    [1.5, 8.6],
    [3.4, 7.6],
    [4.6, 6.2]
  ];
  for (const [x, y] of topArcPins) {
    pins.push({ x, y, radius: 0.115, kind: 'nail', restitution: 0.62 });
  }

  // 2. 經典 3 顆復古橡皮彈力圈
  const bumpers: Array<{ x: number; y: number; color: number }> = [
    { x: playCenter, y: 4.8, color: 0xe63946 },
    { x: playCenter - 3.05, y: 2.5, color: 0xffb703 },
    { x: playCenter + 3.05, y: 2.5, color: 0xffb703 }
  ];
  for (const b of bumpers) {
    pins.push({
      x: b.x,
      y: b.y,
      radius: 0.42,
      kind: 'bumper',
      restitution: 0.88,
      color: b.color
    });
  }

  // 3. 12 洞專用密集菱形主釘陣（最小淨距 > 0.85，遠大於球徑 0.49，絕不卡珠）
  const rows: Array<{ y: number; count: number; span: number }> = [
    { y: 6.2, count: 7, span: 8.6 },
    { y: 3.65, count: 6, span: 7.4 },
    { y: 1.05, count: 9, span: 10.6 },
    { y: -0.25, count: 8, span: 9.4 },
    { y: -1.55, count: 9, span: 10.6 },
    { y: -2.85, count: 8, span: 9.4 },
    { y: -4.15, count: 9, span: 10.6 },
    { y: -5.45, count: 8, span: 9.5 }
  ];

  for (const row of rows) {
    const startX = playCenter - row.span * 0.5;
    const step = row.count > 1 ? row.span / (row.count - 1) : 0;
    for (let i = 0; i < row.count; i++) {
      const x = startX + i * step;
      const nearBumper = bumpers.some((b) => Math.hypot(x - b.x, row.y - b.y) < 1.12);
      if (nearBumper) continue;
      if (row.y > BOARD.archCenterY) {
        const distArch = Math.hypot(x, row.y - BOARD.archCenterY);
        if (distArch > BOARD.archRadius - 0.85) continue;
      }
      pins.push({
        x,
        y: row.y,
        radius: 0.11,
        kind: 'nail',
        restitution: 0.58
      });
    }
  }

  // 4. 左右內牆貼壁半圓導流凸點（貼壁安裝，幾何上絕不形成夾住鋼珠的 V 字死角！）
  const sideDeflectors: Array<[number, number]> = [
    [playLeft + 0.04, 2.2],
    [playLeft + 0.04, -0.6],
    [playLeft + 0.04, -3.4],
    [playLeft + 0.04, -5.8],
    [playRight - 0.04, 2.2],
    [playRight - 0.04, -0.6],
    [playRight - 0.04, -3.4],
    [playRight - 0.04, -5.8]
  ];
  for (const [x, y] of sideDeflectors) {
    pins.push({ x, y, radius: 0.22, kind: 'nail', restitution: 0.68 });
  }

  // 5. 底部 12 球道隔板頂帽
  for (let i = 1; i < lanes.length; i++) {
    pins.push({
      x: lanes[i].xMin,
      y: BOARD.laneTopY,
      radius: 0.085,
      kind: 'divider_cap',
      restitution: 0.52
    });
  }

  // 發射道內隔板頂帽
  pins.push({
    x: BOARD.shooterWallX,
    y: BOARD.shooterWallTopY,
    radius: 0.11,
    kind: 'divider_cap',
    restitution: 0.55
  });

  return pins;
}

/** 建立檯面所有牆壁線段（含頂部大圓弧、12 洞球道隔板、單向防回流檔片） */
export function buildWalls(lanes: LaneDef[]): WallSegment[] {
  const walls: WallSegment[] = [];

  walls.push({
    ax: -BOARD.halfWidth,
    ay: -BOARD.halfHeight,
    bx: -BOARD.halfWidth,
    by: BOARD.archCenterY,
    material: 'wood',
    restitution: 0.52
  });

  walls.push({
    ax: BOARD.halfWidth,
    ay: -BOARD.halfHeight,
    bx: BOARD.halfWidth,
    by: BOARD.archCenterY,
    material: 'wood',
    restitution: 0.48
  });

  walls.push({
    ax: -BOARD.halfWidth,
    ay: -BOARD.halfHeight,
    bx: BOARD.halfWidth,
    by: -BOARD.halfHeight,
    material: 'wood',
    restitution: 0.3
  });

  walls.push({
    ax: -BOARD.halfWidth,
    ay: BOARD.laneBottomY,
    bx: BOARD.shooterWallX,
    by: BOARD.laneBottomY,
    material: 'rubber',
    restitution: 0.24
  });

  walls.push({
    ax: BOARD.shooterWallX,
    ay: -BOARD.halfHeight,
    bx: BOARD.shooterWallX,
    by: BOARD.shooterWallTopY,
    material: 'wood',
    restitution: 0.48
  });

  // 頂部半圓弧導軌（52 段超順滑）
  const arcSegments = 52;
  for (let i = 0; i < arcSegments; i++) {
    const a0 = (i / arcSegments) * Math.PI;
    const a1 = ((i + 1) / arcSegments) * Math.PI;
    walls.push({
      ax: Math.cos(a0) * BOARD.archRadius,
      ay: BOARD.archCenterY + Math.sin(a0) * BOARD.archRadius,
      bx: Math.cos(a1) * BOARD.archRadius,
      by: BOARD.archCenterY + Math.sin(a1) * BOARD.archRadius,
      material: 'wood',
      restitution: 0.42
    });
  }

  // 發射道出口單向防回流檔片
  const gateAx = BOARD.shooterWallX;
  const gateAy = BOARD.shooterWallTopY + 0.1;
  const gateBx = 6.12;
  const gateBy = 6.72;
  const gx = gateBx - gateAx;
  const gy = gateBy - gateAy;
  const glen = Math.hypot(gx, gy);
  walls.push({
    ax: gateAx,
    ay: gateAy,
    bx: gateBx,
    by: gateBy,
    material: 'one_way',
    restitution: 0.55,
    blockNormal: { x: -gy / glen, y: gx / glen }
  });

  // 底部 12 球道的 11 根隔板
  for (let i = 1; i < lanes.length; i++) {
    const x = lanes[i].xMin;
    walls.push({
      ax: x,
      ay: BOARD.laneBottomY,
      bx: x,
      by: BOARD.laneTopY,
      material: 'lane_divider',
      restitution: 0.44
    });
  }

  return walls;
}

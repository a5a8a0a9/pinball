import * as THREE from 'three';
import { BOARD, LaneDef } from './config';

/** 產生溫暖復古實木紋理 */
export function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#6b3619');
  grad.addColorStop(0.35, '#824421');
  grad.addColorStop(0.7, '#633015');
  grad.addColorStop(1, '#7a3d1c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i++) {
    const x = Math.random() * 512;
    const width = 1 + Math.random() * 3.5;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(38, 16, 5, 0.16)' : 'rgba(180, 110, 55, 0.12)';
    ctx.beginPath();
    ctx.moveTo(x, 0);
    const wave = (Math.random() - 0.5) * 26;
    ctx.bezierCurveTo(x + wave, 170, x - wave, 340, x + wave * 0.4, 512);
    ctx.lineTo(x + width, 512);
    ctx.lineTo(x + width, 0);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 產生高解析「小時候彈珠堂」經典 12 洞彩繪背板貼圖 */
export function createPlayfieldTexture(lanes: LaneDef[]): THREE.CanvasTexture {
  const w = 1340;
  const h = 2140;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const toCanvasX = (bx: number) => ((bx + BOARD.halfWidth) / BOARD.width) * w;
  const toCanvasY = (by: number) => ((BOARD.halfHeight - by) / BOARD.height) * h;

  // 1. 復古暖米黃塗漆木板底
  const bg = ctx.createRadialGradient(w * 0.45, h * 0.35, 60, w * 0.45, h * 0.4, h * 0.72);
  bg.addColorStop(0, '#fff3d1');
  bg.addColorStop(0.55, '#f2d398');
  bg.addColorStop(1, '#d8a45c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 2. 傳統復古放射光芒
  const cx = toCanvasX(-0.52);
  const cy = toCanvasY(2.2);
  ctx.save();
  ctx.translate(cx, cy);
  const rays = 24;
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = ((i + 0.5) / rays) * Math.PI * 2;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(204, 48, 36, 0.13)' : 'rgba(255, 198, 66, 0.14)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 1600, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 3. 復古徽章圓環
  ctx.save();
  ctx.strokeStyle = 'rgba(182, 34, 24, 0.35)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, 370, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(212, 138, 22, 0.45)';
  ctx.lineWidth = 4;
  ctx.setLineDash([16, 12]);
  ctx.beginPath();
  ctx.arc(cx, cy, 398, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 4. 頂部「小時候彈珠堂」彩繪標題
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const titleX = toCanvasX(-0.5);
  const titleY = toCanvasY(7.35);
  ctx.font = '900 72px "Microsoft JhengHei", "Noto Sans TC", sans-serif';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#6c120d';
  ctx.strokeText('★ 小時候彈珠堂 ★', titleX, titleY);
  const titleGrad = ctx.createLinearGradient(0, titleY - 40, 0, titleY + 40);
  titleGrad.addColorStop(0, '#ffe47a');
  titleGrad.addColorStop(0.5, '#ff9f1c');
  titleGrad.addColorStop(1, '#e63946');
  ctx.fillStyle = titleGrad;
  ctx.fillText('★ 小時候彈珠堂 ★', titleX, titleY);
  ctx.restore();

  // 5. 右側發射滑道塗裝與實體力道標尺
  const shooterLeftPx = toCanvasX(BOARD.shooterWallX);
  ctx.fillStyle = '#2d1c14';
  ctx.fillRect(shooterLeftPx, toCanvasY(BOARD.shooterWallTopY), w - shooterLeftPx, h);

  const restY = BOARD.plungerRestY;
  const maxPull = BOARD.plungerMaxPull;
  const marks = [
    { frac: 0.25, label: '輕', color: '#8ecae6' },
    { frac: 0.5, label: '中', color: '#ffd166' },
    { frac: 0.75, label: '強', color: '#f77f00' },
    { frac: 1.0, label: '滿', color: '#ef233c' }
  ];
  ctx.save();
  for (const m of marks) {
    const py = toCanvasY(restY - m.frac * maxPull);
    ctx.strokeStyle = m.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(shooterLeftPx + 10, py);
    ctx.lineTo(w - 14, py);
    ctx.stroke();

    ctx.fillStyle = m.color;
    ctx.font = 'bold 24px "Microsoft JhengHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(m.label, (shooterLeftPx + w) * 0.5, py - 10);
  }

  ctx.fillStyle = 'rgba(255, 214, 102, 0.32)';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  for (let y = -5.2; y <= 2.4; y += 2.4) {
    ctx.fillText('▲', (shooterLeftPx + w) * 0.5, toCanvasY(y));
  }
  ctx.restore();

  // 6. 底部經典 12 條球道編號（1 ~ 12）
  const laneTopPx = toCanvasY(BOARD.laneTopY);
  const laneBotPx = toCanvasY(BOARD.laneBottomY);

  lanes.forEach((lane, idx) => {
    const x0 = toCanvasX(lane.xMin);
    const x1 = toCanvasX(lane.xMax);
    const lw = x1 - x0;

    ctx.fillStyle = idx % 2 === 0 ? 'rgba(138, 28, 20, 0.85)' : 'rgba(42, 24, 18, 0.86)';
    ctx.fillRect(x0 + 2, laneTopPx, lw - 4, laneBotPx - laneTopPx);

    ctx.strokeStyle = 'rgba(255, 208, 102, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x0 + 5, laneTopPx + 5, lw - 10, laneBotPx - laneTopPx - 10);

    ctx.fillStyle = '#ffe599';
    ctx.font = '900 36px "Arial Black", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(lane.label, (x0 + x1) * 0.5, laneTopPx + 58);
  });

  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = 'rgba(92, 48, 18, 0.035)';
    ctx.fillRect(Math.random() * w, 0, 2 + Math.random() * 5, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** 建立單格復古 LED 數位看板（供機台上方左側「倍率」與右側「投入顆數」獨立顯示） */
export interface SingleLedPanel {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

export function createSingleLedPanel(): SingleLedPanel {
  const canvas = document.createElement('canvas');
  canvas.width = 420;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, texture };
}

export function drawSingleLedPanel(
  panel: SingleLedPanel,
  title: string,
  valueText: string,
  glowColor: string,
  textColor: string
): void {
  const { ctx, canvas } = panel;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#120806';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#d4a038';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, w - 12, h - 12);

  ctx.fillStyle = '#1e0b09';
  ctx.fillRect(18, 18, w - 36, h - 36);
  ctx.strokeStyle = 'rgba(255, 196, 86, 0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 30px "Microsoft JhengHei", sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(title, w / 2, 48);

  ctx.save();
  ctx.font = '900 88px "Consolas", "Courier New", monospace';
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = 22;
  ctx.fillStyle = textColor;
  ctx.fillText(valueText, w / 2, 126);
  ctx.restore();

  panel.texture.needsUpdate = true;
}

/** 產生「小時候彈珠堂」經典復古米白單色感熱紙本彩票貼圖（含中央真鏤空感應圓孔、圓角炭黑框、流水號與小男孩打彈珠線條插畫） */
export function createTicketTexture(): THREE.CanvasTexture {
  const w = 360;
  const h = 540;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const ink = '#24221f';
  const inkSoft = '#423f3a';

  // 1. 復古米白感熱紙基底
  ctx.fillStyle = '#f5f2ea';
  ctx.fillRect(0, 0, w, h);

  // 極細微紙質纖維雜點
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(130, 122, 108, 0.06)' : 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }

  // 2. 頂部與底部撕裂虛線
  ctx.save();
  ctx.strokeStyle = 'rgba(60, 56, 50, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.lineTo(w, 3);
  ctx.moveTo(0, h - 3);
  ctx.lineTo(w, h - 3);
  ctx.stroke();
  ctx.restore();

  // 3. 票面圓角外框（上下留出感應圓孔與撕口白邊）
  const fx = 28;
  const fy = 46;
  const fw = w - 56;
  const fh = h - 92;
  const r = 18;

  const drawRoundRect = (x: number, y: number, bw: number, bh: number, rad: number) => {
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + bw - rad, y);
    ctx.quadraticCurveTo(x + bw, y, x + bw, y + rad);
    ctx.lineTo(x + bw, y + bh - rad);
    ctx.quadraticCurveTo(x + bw, y + bh, x + bw - rad, y + bh);
    ctx.lineTo(x + rad, y + bh);
    ctx.quadraticCurveTo(x, y + bh, x, y + bh - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  };

  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  drawRoundRect(fx, fy, fw, fh, r);
  ctx.stroke();

  // 4. 上方流水號分隔欄（對照實體彩票上方 6 碼流水號區）
  const numBandY = fy + 64;
  ctx.beginPath();
  ctx.moveTo(fx, numBandY);
  ctx.lineTo(fx + fw, numBandY);
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = inkSoft;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 32px "Courier New", Consolas, monospace';
  ctx.fillText('232604', w / 2, fy + 34);

  // 5. 中央「小時候 — 彈珠堂 —」懷舊手寫楷體風格字樣
  ctx.save();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 58px "DFKai-SB", "BiauKai", "KaiTi", "Microsoft JhengHei", serif';
  // 稍微俏皮錯落呈現手寫招牌感
  ctx.save();
  ctx.translate(w / 2 - 68, fy + 132);
  ctx.rotate(-0.07);
  ctx.fillText('小', 0, 0);
  ctx.restore();
  ctx.save();
  ctx.translate(w / 2, fy + 125);
  ctx.rotate(0.03);
  ctx.fillText('時', 0, 0);
  ctx.restore();
  ctx.save();
  ctx.translate(w / 2 + 68, fy + 134);
  ctx.rotate(-0.05);
  ctx.fillText('候', 0, 0);
  ctx.restore();

  // 下排「— 彈珠堂 —」
  ctx.font = '800 28px "DFKai-SB", "BiauKai", "Microsoft JhengHei", serif';
  ctx.fillText('— 彈 珠 堂 —', w / 2, fy + 186);
  ctx.restore();

  // 6. 下半部簡筆線條插畫：戴鴨舌帽的小男生伸手拉彈珠檯
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.fillStyle = '#f5f2ea';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 左側斜放的小彈珠檯箱體
  ctx.beginPath();
  ctx.moveTo(74, 344);
  ctx.lineTo(154, 314);
  ctx.lineTo(188, 392);
  ctx.lineTo(106, 424);
  ctx.closePath();
  ctx.stroke();

  // 彈珠檯內框與幾顆點狀小釘子
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(92, 349);
  ctx.lineTo(148, 328);
  ctx.lineTo(172, 384);
  ctx.lineTo(116, 406);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = ink;
  for (const [px, py] of [
    [122, 354],
    [140, 348],
    [134, 370],
    [152, 366],
    [126, 385]
  ]) {
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 右側小男生（圓臉＋反戴鴨舌帽＋伸手拉拉桿）
  const hx = 240;
  const hy = 342;
  ctx.lineWidth = 4.2;
  ctx.fillStyle = '#f5f2ea';

  // 頭部
  ctx.beginPath();
  ctx.arc(hx, hy, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 鴨舌帽帽身線條與向右後伸出的帽沿
  ctx.beginPath();
  ctx.arc(hx + 2, hy - 4, 29, Math.PI * 1.05, Math.PI * 1.98);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hx - 26, hy - 8);
  ctx.quadraticCurveTo(hx + 4, hy - 18, hx + 38, hy - 6);
  ctx.stroke();
  // 帽沿小尾翼
  ctx.beginPath();
  ctx.moveTo(hx + 28, hy - 8);
  ctx.lineTo(hx + 48, hy - 2);
  ctx.stroke();

  // 專注微笑五官
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(hx - 11, hy + 2, 3, 0, Math.PI * 2);
  ctx.arc(hx + 4, hy + 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(hx - 4, hy + 11, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // 身體與伸向彈珠檯拉桿的手臂
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(hx - 12, hy + 29);
  ctx.lineTo(hx - 24, 424);
  ctx.moveTo(hx + 18, hy + 27);
  ctx.lineTo(hx + 28, 424);
  ctx.stroke();

  // 左手伸去拉彈珠檯拉桿
  ctx.beginPath();
  ctx.moveTo(hx - 16, hy + 42);
  ctx.quadraticCurveTo(195, 405, 174, 396);
  ctx.stroke();
  // 小手拳頭
  ctx.fillStyle = '#f5f2ea';
  ctx.beginPath();
  ctx.arc(172, 396, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 7. 真實鏤空打孔：利用 destination-out 挖空兩側半圓撕口與中央圓形光學感應孔！
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  // 左右兩側半圓缺口
  for (const ny of [0, h]) {
    ctx.beginPath();
    ctx.arc(0, ny, 20, 0, Math.PI * 2);
    ctx.arc(w, ny, 20, 0, Math.PI * 2);
    ctx.fill();
  }
  // 兩張交界處正中央經典圓形感應孔（上下各挖半圓，Repeat 拼接即成完美圓洞！）
  for (const ny of [0, h]) {
    ctx.beginPath();
    ctx.arc(w / 2, ny, 24, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

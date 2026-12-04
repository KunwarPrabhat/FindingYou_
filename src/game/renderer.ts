import {
  Berry,
  BlobEnemy,
  BossState,
  Butterfly,
  CageState,
  ChapterId,
  Critter,
  DroppedBerry,
  HealingCrystal,
  NpcState,
  Particle,
  Platform,
  PlayerState,
  Projectile,
  SceneType,
  Spike,
  SwordSlash,
  UfoState,
} from '../types/game';
import { CANVAS_H, CANVAS_W, GROUND_Y } from './levels';

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  time: number;
  scene: SceneType;
  chapter: ChapterId;
  cameraX: number;
  cameraY: number;
  cameraZoom: number;
  shakeX: number;
  shakeY: number;
  sunsetProgress: number;
  portalOpen: boolean;
  portalX: number;
  portalY: number;
  portalColor?: 'pink' | 'void';
  gateOpen: boolean;
  platforms: Platform[];
  spikes: Spike[];
  berries: Berry[];
  droppedBerries: DroppedBerry[];
  butterflies: Butterfly[];
  critters: Critter[];
  blobs: BlobEnemy[];
  particles: Particle[];
  projectiles: Projectile[];
  swordSlashes: SwordSlash[];
    player: PlayerState;
  playerName: string;
  nickkyy: NpcState;
  boss: BossState;
  crystals: HealingCrystal[];
  ufo: UfoState;
  cage: CageState;
  swordPickup: { active: boolean; x: number; y: number };
  diamondSwordPickup: { active: boolean; x: number; y: number };
  keyPickup: { active: boolean; x: number; y: number };
  wallButton: { x: number; y: number; pressed: boolean };
  nickkyyPrompt: string | null;
  portalPrompt: boolean;
  critterPrompt: { x: number; y: number } | null;
  buttonPrompt: boolean;
  cagePrompt: boolean;
  hideLabels: boolean;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function lerpColor(c1: [number, number, number], c2: [number, number, number], t: number): string {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgb(${r}, ${g}, ${b})`;
}

export function renderGame(rc: RenderContext) {
  const { ctx, time, scene, cameraX, cameraY, cameraZoom, shakeX, shakeY, sunsetProgress } = rc;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // 1. Sky / Backdrop
  drawSky(ctx, scene, sunsetProgress, time);

  // Camera transform
  ctx.save();
  if (cameraZoom !== 1) {
    ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
    ctx.scale(cameraZoom, cameraZoom);
    ctx.translate(-CANVAS_W / 2, -CANVAS_H / 2);
  }
  ctx.translate(-cameraX + shakeX, -cameraY + shakeY);

  if (scene === 'meadow') {
    drawMeadowBackground(ctx, cameraX, time, sunsetProgress);
    drawMeadowDecorations(ctx, time, rc.gateOpen, sunsetProgress);
    drawSakuraTree(ctx, 795, GROUND_Y, time, sunsetProgress);
    if (rc.portalOpen) {
      drawPortal(ctx, rc.portalX, rc.portalY, time, rc.portalColor ?? 'pink');
    }
  } else if (scene === 'cherry') {
    drawCherryBackground(ctx, cameraX, time);
    drawSakuraTree(ctx, 210, GROUND_Y, time, 0, 1.05);
    drawSakuraTree(ctx, 780, GROUND_Y, time + 0.8, 0, 0.9);
    drawSakuraTree(ctx, 1380, GROUND_Y, time + 1.5, 0, 1.0);
    drawSakuraTree(ctx, 2020, GROUND_Y, time + 2.2, 0, 0.95);
    if (rc.portalOpen) {
      drawPortal(ctx, rc.portalX, rc.portalY, time, 'pink');
    }
  } else if (scene === 'forgotten') {
    drawForgottenBackground(ctx, time);
    if (rc.portalOpen) {
      drawPortal(ctx, rc.portalX, rc.portalY, time, 'pink');
    }
  } else {
    drawBossBackground(ctx, time);
    if (rc.portalOpen) {
      drawPortal(ctx, rc.portalX, rc.portalY, time, 'pink');
    }
  }

  // 2. Platforms
  for (const p of rc.platforms) {
    if (p.minChapter && rc.chapter < p.minChapter) continue;
    drawPlatform(ctx, p, time);
  }

  // 3. Ground
  drawGround(ctx, scene, cameraX, time, sunsetProgress);

  // 4. Spikes (Cherry Blossom Meadow)
  for (const sp of rc.spikes) {
    if (sp.minChapter && rc.chapter < sp.minChapter) continue;
    drawSpikes(ctx, sp);
  }

  // 5. Forgotten Dimension Interactables (Sword, Key, Wall Button, Cage)
  if (scene === 'forgotten') {
    drawWallButton(ctx, rc.wallButton, time);
    if (rc.buttonPrompt) {
      drawFloatingPrompt(ctx, rc.wallButton.x - 10, rc.wallButton.y - 34, 'Press [E] Push Button', time);
    }
    if (rc.swordPickup.active) {
      drawFloatingSword(ctx, rc.swordPickup.x, rc.swordPickup.y, time);
    }
    if (rc.keyPickup.active) {
      drawFloatingKey(ctx, rc.keyPickup.x, rc.keyPickup.y, time);
    }
    drawPrisonCage(ctx, rc.cage, rc.nickkyy, time);
    if (rc.cagePrompt) {
      drawFloatingPrompt(ctx, rc.cage.x, rc.cage.y - 45, 'Press [E] Unlock Nickkyy', time);
    }
  }

  // 6. Berries
  for (const b of rc.berries) {
    if (b.collected) continue;
    drawStrawberry(ctx, b.x, b.y + Math.sin(time * 3.2 + b.bobOffset) * 5, !!b.golden, time);
  }

  for (const db of rc.droppedBerries) {
    if (db.pickedUp) continue;
    ctx.save();
    ctx.globalAlpha = db.alpha;
    drawStrawberry(ctx, db.x, db.y, !!db.golden, time, 0.85);
    ctx.restore();
  }

  // 7. Butterflies, Critters & Blobs
  if (scene === 'meadow' || scene === 'cherry') {
    for (const bf of rc.butterflies) {
      drawButterfly(ctx, bf, time);
    }
    for (const cr of rc.critters) {
      drawCritter(ctx, cr, time);
    }
    if (rc.critterPrompt && !rc.hideLabels) {
      drawFloatingPrompt(ctx, rc.critterPrompt.x, rc.critterPrompt.y - 34, '[E] Talk', time);
    }
  }
  if (scene === 'cherry' || scene === 'boss') {
    for (const bl of rc.blobs) {
      if (bl.alive) drawBlobEnemy(ctx, bl, time);
    }
  }
  if (scene === 'cherry' && rc.diamondSwordPickup.active) {
    drawFloatingSword(ctx, rc.diamondSwordPickup.x, rc.diamondSwordPickup.y, time, true);
  }
  if (scene === 'boss') {
    for (const cr of rc.crystals) {
      if (cr.active) drawHealingCrystal(ctx, cr, rc.boss, time);
    }
  }

  // 8. Nickkyy (when visible in Meadow, Cherry, or unlocked in Forgotten)
  if (((scene === 'meadow' || scene === 'cherry') && rc.nickkyy.visible) || (scene === 'forgotten' && rc.cage.unlocked)) {
    drawNickkyy(ctx, rc.nickkyy, time, rc.hideLabels);
    if ((scene === 'meadow' || scene === 'cherry') && rc.nickkyyPrompt && !rc.hideLabels) {
      drawFloatingBubble(ctx, rc.nickkyy.x + rc.nickkyy.w / 2, rc.nickkyy.y - 26, rc.nickkyyPrompt, time);
    }
  }

  // 9. UFO Kidnap Cutscene
  if (scene === 'meadow' && rc.ufo.active) {
    drawUfo(ctx, rc.ufo, time);
  }

  // Portal prompt
  if (rc.portalPrompt && !rc.hideLabels) {
    const label =
      scene === 'forgotten'
        ? 'Press [E] Enter Cherry Blossom Meadow'
        : scene === 'boss'
          ? 'Press [E] Return to Meadow'
          : 'Press [E] Enter Portal';
    drawFloatingPrompt(ctx, rc.portalX, rc.portalY - 68, label, time);
  }

  // 10. Bosses
  if ((scene === 'forgotten' || scene === 'boss') && (rc.boss.active || rc.boss.defeatAnimTimer > 0)) {
    drawBoss(ctx, rc.boss, time);
  }

  // 11. Player
  drawPlayer(ctx, rc.player, time, rc.playerName, rc.hideLabels);

  // 12. Sword Slashes & Projectiles
  for (const sl of rc.swordSlashes) {
    drawSwordSlash(ctx, sl);
  }
  for (const proj of rc.projectiles) {
    drawProjectile(ctx, proj, time);
  }

  // 13. Particles
  for (const pt of rc.particles) {
    drawParticle(ctx, pt);
  }

  ctx.restore();
  ctx.restore();
}

function drawSky(ctx: CanvasRenderingContext2D, scene: SceneType, sunset: number, time: number) {
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  if (scene === 'forgotten') {
    grad.addColorStop(0, '#0f0c18');
    grad.addColorStop(0.55, '#1d142b');
    grad.addColorStop(1, '#2f1e3d');
  } else if (scene === 'cherry') {
    grad.addColorStop(0, '#ffc2dc');
    grad.addColorStop(0.55, '#ff9ec7');
    grad.addColorStop(1, '#ffe6f2');
  } else if (scene === 'boss') {
    grad.addColorStop(0, '#1e1333');
    grad.addColorStop(0.55, '#41235b');
    grad.addColorStop(1, '#7a3b6e');
  } else {
    const top = lerpColor([184, 181, 218], [68, 49, 98], sunset);
    const mid = lerpColor([232, 184, 200], [214, 114, 134], sunset);
    const bot = lerpColor([248, 214, 196], [248, 186, 120], sunset);
    grad.addColorStop(0, top);
    grad.addColorStop(0.55, mid);
    grad.addColorStop(1, bot);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  if (scene === 'meadow') {
    const sunX = lerp(805, 620, sunset);
    const sunY = lerp(125, 290, sunset);
    const sunR = lerp(42, 68, sunset);
    ctx.save();
    ctx.fillStyle = sunset > 0.3 ? 'rgba(255, 210, 130, 0.35)' : 'rgba(255, 245, 196, 0.35)';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR + 16 + Math.sin(time * 2) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sunset > 0.3 ? '#ffd089' : '#fff4bd';
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawForgottenBackground(ctx: CanvasRenderingContext2D, time: number) {
  // Gothic cathedral pillars & archways inspired by reference image 3
  const pillars = [40, 290, 770, 1015];
  for (const px of pillars) {
    ctx.fillStyle = '#191423';
    ctx.fillRect(px, 0, 68, GROUND_Y);
    ctx.fillStyle = '#282038';
    ctx.fillRect(px + 10, 0, 12, GROUND_Y);
    ctx.fillRect(px + 42, 0, 8, GROUND_Y);
    // Gold trim
    ctx.fillStyle = '#5c4b3b';
    ctx.fillRect(px + 6, 140, 56, 6);
    ctx.fillRect(px + 6, 360, 56, 6);
  }

  // Central eerie crimson/violet cathedral window
  ctx.fillStyle = 'rgba(130, 40, 95, 0.22)';
  ctx.fillRect(410, 85, 300, 390);
  ctx.strokeStyle = '#382a4a';
  ctx.lineWidth = 8;
  ctx.strokeRect(410, 85, 300, 390);

  // Subtle floating dust motes
  for (let i = 0; i < 24; i++) {
    const mx = ((i * 157 + time * 14) % CANVAS_W);
    const my = (i * 97 + Math.sin(time + i) * 18) % GROUND_Y;
    ctx.fillStyle = 'rgba(196, 160, 255, 0.32)';
    ctx.fillRect(mx, my, 3, 3);
  }
}

function drawMeadowBackground(ctx: CanvasRenderingContext2D, cameraX: number, time: number, sunset: number) {
  const cloudColor = sunset > 0.4 ? 'rgba(255, 210, 200, 0.45)' : 'rgba(255, 238, 242, 0.65)';
  const clouds = [
    { x: 110, y: 85, s: 1.0 },
    { x: 370, y: 120, s: 1.2 },
    { x: 670, y: 75, s: 0.9 },
    { x: 980, y: 110, s: 1.1 },
    { x: 1320, y: 80, s: 1.25 },
    { x: 1680, y: 115, s: 1.0 },
    { x: 2020, y: 85, s: 1.15 },
    { x: 2450, y: 95, s: 1.2 },
    { x: 2880, y: 78, s: 1.0 },
    { x: 3250, y: 112, s: 1.15 },
  ];
  ctx.fillStyle = cloudColor;
  for (const c of clouds) {
    const cx = c.x + cameraX * 0.72 + Math.sin(time * 0.15 + c.x) * 14;
    const cy = c.y;
    const r = 24 * c.s;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.85, cy - r * 0.25, r * 0.9, 0, Math.PI * 2);
    ctx.arc(cx + r * 1.6, cy + r * 0.1, r * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }

  const farColor = lerpColor([168, 162, 198], [108, 82, 128], sunset);
  ctx.fillStyle = farColor;
  const farShift = cameraX * 0.55;
  ctx.beginPath();
  ctx.moveTo(farShift - 100, GROUND_Y);
  const farPeaks = [
    [0, 390], [220, 330], [450, 370], [720, 230], [1000, 340],
    [1250, 270], [1520, 360], [1800, 250], [2100, 350], [2450, 260],
    [2800, 350], [3150, 240], [3500, 370],
  ];
  for (const [px, py] of farPeaks) {
    ctx.lineTo(px + farShift * 0.35, py);
  }
  ctx.lineTo(3800 + farShift, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  const nearColor = lerpColor([154, 184, 158], [102, 128, 108], sunset);
  ctx.fillStyle = nearColor;
  const nearShift = cameraX * 0.28;
  ctx.beginPath();
  ctx.moveTo(-100, GROUND_Y);
  for (let x = -100; x <= 3700; x += 40) {
    const y = 415 + Math.sin((x - nearShift) * 0.0045) * 42 + Math.cos((x - nearShift) * 0.011) * 16;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(3700, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawCherryBackground(ctx: CanvasRenderingContext2D, cameraX: number, time: number) {
  // Soft pink clouds
  ctx.fillStyle = 'rgba(255, 245, 250, 0.72)';
  for (let i = 0; i < 8; i++) {
    const cx = 140 + i * 340 + cameraX * 0.72 + Math.sin(time * 0.2 + i) * 16;
    const cy = 75 + (i % 3) * 28;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 6, 22, 0, Math.PI * 2);
    ctx.arc(cx + 42, cy + 4, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pink-rose distant mountains
  ctx.fillStyle = '#e095b6';
  const farShift = cameraX * 0.52;
  ctx.beginPath();
  ctx.moveTo(farShift - 100, GROUND_Y);
  for (let x = 0; x <= 2900; x += 240) {
    ctx.lineTo(x + farShift * 0.35, 260 + ((x / 240) % 2) * 95);
  }
  ctx.lineTo(3200 + farShift, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Soft blossom hills
  ctx.fillStyle = '#f0a6c7';
  const nearShift = cameraX * 0.25;
  ctx.beginPath();
  ctx.moveTo(-100, GROUND_Y);
  for (let x = -100; x <= 2900; x += 40) {
    const y = 415 + Math.sin((x - nearShift) * 0.005) * 38;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(2900, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawMeadowDecorations(
  ctx: CanvasRenderingContext2D,
  time: number,
  gateOpen: boolean,
  sunset: number
) {
  const stoneColor = sunset > 0.4 ? '#8f8498' : '#b8b2be';
  const stoneShade = sunset > 0.4 ? '#72677c' : '#9b94a3';
  const ruins = [1150, 1780];
  for (const rx of ruins) {
    ctx.fillStyle = stoneColor;
    ctx.fillRect(rx, GROUND_Y - 110, 26, 110);
    ctx.fillRect(rx + 74, GROUND_Y - 95, 26, 95);
    ctx.fillRect(rx - 6, GROUND_Y - 122, 112, 16);
    ctx.fillStyle = stoneShade;
    ctx.fillRect(rx + 4, GROUND_Y - 106, 8, 106);
    ctx.fillRect(rx + 78, GROUND_Y - 90, 8, 90);
    ctx.fillStyle = '#7ba872';
    ctx.fillRect(rx, GROUND_Y - 124, 34, 6);
    ctx.fillRect(rx + 66, GROUND_Y - 124, 24, 6);
  }

  // Gate 1 (x = 995)
  if (!gateOpen) {
    drawGate(ctx, 995, 'LOCKED', time);
  }
}

function drawGate(ctx: CanvasRenderingContext2D, x: number, label: string, time: number) {
  ctx.save();
  ctx.fillStyle = '#7d5a50';
  ctx.fillRect(x, GROUND_Y - 95, 14, 95);
  const pulse = 0.55 + Math.sin(time * 3) * 0.2;
  ctx.fillStyle = `rgba(244, 168, 200, ${pulse})`;
  for (let y = GROUND_Y - 88; y < GROUND_Y; y += 18) {
    ctx.fillRect(x - 5, y, 24, 10);
  }
  ctx.fillStyle = '#f8ecd4';
  ctx.fillRect(x - 53, GROUND_Y - 58, 56, 26);
  ctx.strokeStyle = '#5a3d4e';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 53, GROUND_Y - 58, 56, 26);
  ctx.fillStyle = '#5a3d4e';
  ctx.font = 'bold 13px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, Math.round(x - 25), Math.round(GROUND_Y - 40));
  ctx.restore();
}

function drawSakuraTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  time: number,
  sunset: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);

  ctx.fillStyle = sunset > 0.4 ? '#6e4c56' : '#8a666f';
  ctx.fillRect(-16, -150, 32, 150);
  ctx.fillStyle = sunset > 0.4 ? '#543841' : '#73525b';
  ctx.fillRect(4, -150, 12, 150);
  ctx.fillStyle = sunset > 0.4 ? '#6e4c56' : '#8a666f';
  ctx.fillRect(-52, -165, 44, 14);
  ctx.fillRect(12, -175, 48, 14);

  const sway = Math.sin(time * 1.4) * 2.5;
  const puffs = [
    { dx: -70, dy: -185, r: 44, c: '#d885a3' },
    { dx: 68, dy: -190, r: 42, c: '#d885a3' },
    { dx: -35, dy: -225, r: 52, c: '#e89eb8' },
    { dx: 35, dy: -222, r: 50, c: '#e89eb8' },
    { dx: 0, dy: -255, r: 54, c: '#f4b6cc' },
    { dx: -55, dy: -165, r: 34, c: '#f2adc6' },
    { dx: 55, dy: -168, r: 36, c: '#f7c5d7' },
    { dx: 0, dy: -195, r: 46, c: '#f7c5d7' },
  ];

  for (const p of puffs) {
    ctx.fillStyle = p.c;
    ctx.beginPath();
    ctx.arc(p.dx + sway, p.dy, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBossBackground(ctx: CanvasRenderingContext2D, time: number) {
  for (let i = 0; i < 48; i++) {
    const sx = (i * 197 + 43) % CANVAS_W;
    const sy = (i * 131 + 29) % (GROUND_Y - 40);
    const alpha = 0.35 + Math.sin(time * 2.5 + i) * 0.35;
    ctx.fillStyle = `rgba(255, 240, 250, ${alpha})`;
    const sz = i % 3 === 0 ? 4 : 2;
    ctx.fillRect(sx, sy, sz, sz);
  }
  ctx.save();
  ctx.fillStyle = 'rgba(232, 130, 190, 0.14)';
  ctx.beginPath();
  ctx.moveTo(0, 180);
  for (let x = 0; x <= CANVAS_W; x += 40) {
    ctx.lineTo(x, 180 + Math.sin(x * 0.008 + time * 1.2) * 30);
  }
  ctx.lineTo(CANVAS_W, 250);
  ctx.lineTo(0, 250);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPlatform(ctx: CanvasRenderingContext2D, p: Platform, time: number) {
  if (p.style === 'gothic') {
    ctx.fillStyle = '#322940';
    ctx.fillRect(p.x, p.y + 4, p.w, p.h - 4);
    ctx.fillStyle = '#6c5a82';
    ctx.fillRect(p.x, p.y, p.w, 6);
    ctx.fillStyle = '#9c86b8';
    ctx.fillRect(p.x + 6, p.y + 2, p.w - 12, 2);
    return;
  }

  if (p.style === 'crystal') {
    ctx.fillStyle = '#8b5fbf';
    ctx.fillRect(p.x, p.y + 6, p.w, p.h - 6);
    ctx.fillStyle = '#d6a4f0';
    ctx.fillRect(p.x, p.y, p.w, 8);
    ctx.fillStyle = `rgba(255, 255, 255, ${0.35 + Math.sin(time * 3 + p.x) * 0.2})`;
    ctx.fillRect(p.x + 8, p.y + 2, p.w - 16, 3);
    return;
  }

  if (p.style === 'wood') {
    ctx.fillStyle = '#8c6258';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.fillStyle = '#ad7e72';
    ctx.fillRect(p.x, p.y, p.w, 6);
    ctx.fillStyle = '#6b473f';
    for (let x = p.x + 18; x < p.x + p.w - 6; x += 24) {
      ctx.fillRect(x, p.y + 4, 2, p.h - 6);
    }
    return;
  }

  ctx.fillStyle = '#9e7d75';
  ctx.fillRect(p.x + 6, p.y + 10, p.w - 12, p.h - 10);
  ctx.fillStyle = '#86b877';
  ctx.fillRect(p.x, p.y, p.w, 12);
  ctx.fillStyle = '#a2cf91';
  ctx.fillRect(p.x, p.y, p.w, 4);
}

function drawGround(ctx: CanvasRenderingContext2D, scene: SceneType, cameraX: number, time: number, sunset: number) {
  if (scene === 'forgotten') {
    const startX = Math.max(0, Math.floor(cameraX / 48) * 48 - 48);
    const endX = startX + CANVAS_W + 160;
    ctx.fillStyle = '#181422';
    ctx.fillRect(startX, GROUND_Y, endX - startX, CANVAS_H - GROUND_Y);
    ctx.fillStyle = '#9b8fb0';
    ctx.fillRect(startX, GROUND_Y, endX - startX, 10);
    ctx.fillStyle = '#d4cae6';
    ctx.fillRect(startX, GROUND_Y, endX - startX, 3);
    ctx.fillStyle = '#2d243b';
    for (let x = startX; x < endX; x += 48) {
      ctx.fillRect(x, GROUND_Y + 12, 2, CANVAS_H - GROUND_Y);
    }
    return;
  }

  if (scene === 'cherry') {
    // Align startX to 52 (26 * 2) so flowers NEVER vanish/reappear!
    const startX = Math.max(0, Math.floor(cameraX / 52) * 52 - 52);
    const endX = startX + CANVAS_W + 160;
    ctx.fillStyle = '#874c68';
    ctx.fillRect(startX, GROUND_Y + 12, endX - startX, CANVAS_H - GROUND_Y);
    ctx.fillStyle = '#e879a4';
    ctx.fillRect(startX, GROUND_Y, endX - startX, 14);
    ctx.fillStyle = '#ffa6c9';
    ctx.fillRect(startX, GROUND_Y, endX - startX, 5);

    for (let x = startX; x < endX; x += 26) {
      const sway = Math.round(Math.sin(time * 2.6 + x * 0.05) * 2);
      ctx.fillStyle = '#ffb8d4';
      ctx.fillRect(x + sway, GROUND_Y - 8, 4, 8);
      if ((Math.round(x / 26)) % 2 === 0) {
        ctx.fillStyle = '#fff0f7';
        ctx.fillRect(x + 3 + sway, GROUND_Y - 12, 8, 6);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(x + 6 + sway, GROUND_Y - 10, 3, 3);
      }
    }
    return;
  }

  if (scene === 'boss') {
    const startX = Math.max(0, Math.floor(cameraX / 32) * 32 - 64);
    const endX = startX + CANVAS_W + 160;
    ctx.fillStyle = '#331d47';
    ctx.fillRect(startX, GROUND_Y, endX - startX, CANVAS_H - GROUND_Y);
    ctx.fillStyle = '#794b9e';
    ctx.fillRect(startX, GROUND_Y, endX - startX, 12);
    ctx.fillStyle = '#b482db';
    ctx.fillRect(startX, GROUND_Y, endX - startX, 4);
    return;
  }

  // Align startX to 168 (28 * 6) so flowers NEVER vanish/reappear when walking!
  const startX = Math.max(0, Math.floor(cameraX / 168) * 168 - 168);
  const endX = startX + CANVAS_W + 336;

  ctx.fillStyle = sunset > 0.4 ? '#6e5052' : '#8c6d6c';
  ctx.fillRect(startX, GROUND_Y + 12, endX - startX, CANVAS_H - GROUND_Y);

  ctx.fillStyle = sunset > 0.4 ? '#5a8255' : '#7eb573';
  ctx.fillRect(startX, GROUND_Y, endX - startX, 14);
  ctx.fillStyle = sunset > 0.4 ? '#759e6d' : '#99cc8d';
  ctx.fillRect(startX, GROUND_Y, endX - startX, 5);

  for (let x = startX; x < endX; x += 28) {
    const sway = Math.round(Math.sin(time * 2.4 + x * 0.05) * 2);
    ctx.fillStyle = sunset > 0.4 ? '#759e6d' : '#99cc8d';
    ctx.fillRect(x + sway, GROUND_Y - 8, 4, 8);
    ctx.fillRect(x + 12 - sway, GROUND_Y - 6, 3, 6);

    const idx = Math.round(x / 28);
    if (idx % 3 === 0) {
      ctx.fillStyle = '#5f9457';
      ctx.fillRect(x + 6, GROUND_Y - 10, 3, 10);
      ctx.fillStyle = idx % 6 === 0 ? '#ffd1e3' : '#fff5cf';
      ctx.fillRect(x + 3 + sway, GROUND_Y - 14, 9, 6);
      ctx.fillStyle = '#f7c865';
      ctx.fillRect(x + 6 + sway, GROUND_Y - 12, 3, 3);
    }
  }
}

function drawSpikes(ctx: CanvasRenderingContext2D, sp: Spike) {
  ctx.save();
  const count = Math.max(1, Math.floor(sp.w / 14));
  const step = sp.w / count;
  for (let i = 0; i < count; i++) {
    const sx = sp.x + i * step;
    ctx.fillStyle = '#4f2442';
    ctx.beginPath();
    ctx.moveTo(sx, sp.y + sp.h);
    ctx.lineTo(sx + step / 2, sp.y);
    ctx.lineTo(sx + step, sp.y + sp.h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e06090';
    ctx.beginPath();
    ctx.moveTo(sx + 3, sp.y + sp.h);
    ctx.lineTo(sx + step / 2, sp.y + 4);
    ctx.lineTo(sx + step - 3, sp.y + sp.h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawWallButton(ctx: CanvasRenderingContext2D, btn: { x: number; y: number; pressed: boolean }, time: number) {
  ctx.save();
  ctx.fillStyle = '#4a3d5c';
  ctx.fillRect(btn.x - 10, btn.y - 24, 24, 48);
  ctx.fillStyle = btn.pressed ? '#52c478' : '#ff4d6d';
  const offset = btn.pressed ? 4 : 0;
  ctx.fillRect(btn.x - 16 + offset, btn.y - 12, 10, 24);
  if (!btn.pressed) {
    ctx.fillStyle = `rgba(255, 100, 130, ${0.35 + Math.sin(time * 5) * 0.25})`;
    ctx.beginPath();
    ctx.arc(btn.x - 12, btn.y, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPrisonCage(ctx: CanvasRenderingContext2D, cage: CageState, nickkyy: NpcState, time: number) {
  if (cage.unlocked) return;
  ctx.save();
  const sway = cage.lowered ? 0 : Math.sin(time * 1.8) * 3;
  const cx = cage.x + sway;
  const cy = cage.y;

  // Iron chain up to ceiling
  ctx.fillStyle = '#6c647d';
  for (let y = 0; y < cy - 32; y += 12) {
    ctx.fillRect(cx - 2, y, 4, 8);
  }

  // Draw Nickkyy squarely INSIDE the cage (reset kidnapOffsetY to 0!)
  const tempNick: NpcState = {
    ...nickkyy,
    x: cx - nickkyy.w / 2,
    y: cy - 16,
    kidnapOffsetY: 0,
    emote: 'scared',
  };
  drawNickkyy(ctx, tempNick, time, true);

  // Cage frame & bars
  ctx.strokeStyle = '#8b839c';
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - 32, cy - 34, 64, 68);
  ctx.fillStyle = '#6c647d';
  for (let bx = -20; bx <= 20; bx += 13) {
    ctx.fillRect(cx + bx, cy - 32, 3, 64);
  }
  ctx.fillStyle = '#d4b448';
  ctx.fillRect(cx - 6, cy + 16, 12, 12);
  ctx.restore();
}

function drawFloatingSword(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, diamond = false) {
  const bob = Math.sin(time * 3.5) * 6;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = diamond ? 'rgba(0, 229, 255, 0.35)' : 'rgba(130, 230, 255, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, diamond ? 30 : 26, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(-0.45);
  // Blade
  ctx.fillStyle = diamond ? '#00e5ff' : '#d4f7ff';
  ctx.fillRect(-4, -26, 8, 32);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-1.5, -26, 3, 30);
  // Crossguard
  ctx.fillStyle = diamond ? '#70f8ff' : '#ffd644';
  ctx.fillRect(-11, 4, 22, 5);
  // Hilt
  ctx.fillStyle = diamond ? '#3949ab' : '#8b4d70';
  ctx.fillRect(-3, 9, 6, 9);
  ctx.restore();
}

function drawFloatingKey(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  const bob = Math.sin(time * 4) * 5;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = 'rgba(255, 224, 102, 0.32)';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffd644';
  ctx.fillRect(-10, -10, 12, 12);
  ctx.fillStyle = '#1d142b';
  ctx.fillRect(-6, -6, 4, 4);
  ctx.fillStyle = '#ffd644';
  ctx.fillRect(2, -4, 14, 4);
  ctx.fillRect(10, 0, 3, 5);
  ctx.fillRect(14, 0, 3, 6);
  ctx.restore();
}

function drawUfo(ctx: CanvasRenderingContext2D, ufo: UfoState, time: number) {
  ctx.save();
  ctx.translate(ufo.x, ufo.y);

  // Tractor beam
  if (ufo.beamAlpha > 0) {
    ctx.fillStyle = `rgba(140, 245, 255, ${ufo.beamAlpha * 0.35})`;
    ctx.beginPath();
    ctx.moveTo(-22, 16);
    ctx.lineTo(22, 16);
    ctx.lineTo(54, 280);
    ctx.lineTo(-54, 280);
    ctx.closePath();
    ctx.fill();
  }

  // Dome
  ctx.fillStyle = '#9be8ff';
  ctx.beginPath();
  ctx.arc(0, -6, 24, Math.PI, 0);
  ctx.fill();

  // Saucer body
  ctx.fillStyle = '#7c829e';
  ctx.beginPath();
  ctx.ellipse(0, 4, 48, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#aeb5d4';
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Blinking lights
  for (let i = -2; i <= 2; i++) {
    const on = Math.floor(time * 8 + i) % 2 === 0;
    ctx.fillStyle = on ? '#ff6b9d' : '#ffe58f';
    ctx.fillRect(i * 15 - 3, 2, 6, 4);
  }
  ctx.restore();
}

function drawHealingCrystal(ctx: CanvasRenderingContext2D, cr: HealingCrystal, boss: BossState, time: number) {
  ctx.save();
  // Healing tether beam to boss
  if (boss.active && !boss.defeated) {
    ctx.strokeStyle = `rgba(140, 245, 255, ${0.35 + Math.sin(time * 8) * 0.2})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cr.x, cr.y);
    ctx.lineTo(boss.x + boss.w / 2, boss.y + boss.h / 2);
    ctx.stroke();
  }

  const bob = Math.sin(time * 3.2) * 5;
  ctx.translate(cr.x, cr.y + bob);
  if (cr.hitFlash > 0) ctx.filter = 'brightness(1.9)';

  ctx.fillStyle = 'rgba(130, 235, 255, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();

  // Diamond crystal shape
  ctx.fillStyle = '#5ce1e6';
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(18, 0);
  ctx.lineTo(0, 28);
  ctx.lineTo(-18, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#d4f7ff';
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(8, 0);
  ctx.lineTo(0, 22);
  ctx.lineTo(-8, 0);
  ctx.closePath();
  ctx.fill();

  // Crystal HP mini bar
  ctx.fillStyle = 'rgba(20, 12, 32, 0.8)';
  ctx.fillRect(-20, -40, 40, 6);
  ctx.fillStyle = '#5ce1e6';
  ctx.fillRect(-19, -39, Math.max(0, (cr.hp / cr.maxHp) * 38), 4);
  ctx.restore();
}

function drawBlobEnemy(ctx: CanvasRenderingContext2D, bl: BlobEnemy, time: number) {
  ctx.save();
  const cx = bl.x + bl.w / 2;
  const cy = bl.y + bl.h;
  const squish = Math.sin(time * 8 + bl.x * 0.05) * 2.5;
  ctx.translate(cx, cy);
  if (bl.hitFlash > 0) {
    ctx.filter = 'brightness(1.8)';
  }
  ctx.fillStyle = '#b82962';
  ctx.beginPath();
  ctx.ellipse(0, -bl.h / 2 + squish * 0.5, bl.w / 2 + squish, bl.h / 2 - squish * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ff6b9d';
  ctx.beginPath();
  ctx.ellipse(-4, -bl.h / 2 - 3, bl.w * 0.25, bl.h * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Angry cute eyes
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-8, -bl.h / 2 - 2, 5, 5);
  ctx.fillRect(3, -bl.h / 2 - 2, 5, 5);
  ctx.fillStyle = '#240b18';
  ctx.fillRect(-6, -bl.h / 2, 3, 3);
  ctx.fillRect(5, -bl.h / 2, 3, 3);
  ctx.restore();
}

function drawCritter(ctx: CanvasRenderingContext2D, cr: Critter, time: number) {
  ctx.save();
  const hop = cr.onGround ? Math.abs(Math.sin(cr.animTimer * 10)) * -2 : 0;
  ctx.translate(cr.x, cr.y + hop);
  ctx.scale(cr.facing, 1);

  if (cr.kind === 'fox') {
    // Pixel-art Fox (matching reference image 1!)
    // Bushy tail with white tip
    ctx.fillStyle = '#e87a35';
    ctx.fillRect(-16, 4, 10, 12);
    ctx.fillStyle = '#fff8ee';
    ctx.fillRect(-16, 2, 6, 6);
    // Body
    ctx.fillStyle = '#f28c41';
    ctx.fillRect(-8, 10, 18, 12);
    ctx.fillStyle = '#fff8ee';
    ctx.fillRect(4, 12, 6, 10);
    // Head
    ctx.fillStyle = '#f28c41';
    ctx.fillRect(-4, -2, 16, 14);
    // Ears
    ctx.fillStyle = '#542a22';
    ctx.fillRect(-4, -8, 5, 6);
    ctx.fillRect(7, -8, 5, 6);
    // White cheeks & nose
    ctx.fillStyle = '#fff8ee';
    ctx.fillRect(0, 6, 12, 6);
    ctx.fillStyle = '#241614';
    ctx.fillRect(3, 2, 3, 3);
    ctx.fillRect(9, 2, 3, 3);
    ctx.fillRect(7, 7, 2, 2);
    // Dark paws
    ctx.fillStyle = '#542a22';
    ctx.fillRect(-6, 22, 4, 4);
    ctx.fillRect(6, 22, 4, 4);
  } else {
    // Pixel-art Rabbit with blue bow tie (matching reference image 2!)
    // Fluffy tail
    ctx.fillStyle = '#fff2d6';
    ctx.fillRect(-12, 14, 6, 6);
    // Body
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-7, 10, 15, 14);
    // Blue bow tie
    ctx.fillStyle = '#4a98f0';
    ctx.fillRect(0, 12, 8, 4);
    // Head
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-5, 0, 16, 12);
    ctx.fillStyle = '#fff0cc';
    ctx.fillRect(-5, 0, 7, 6);
    // Tall ears
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-3, -10, 5, 10);
    ctx.fillRect(4, -10, 5, 10);
    ctx.fillStyle = '#e8d8b5';
    ctx.fillRect(-1, -8, 2, 6);
    ctx.fillRect(6, -8, 2, 6);
    // Cute ^ ^ eyes
    ctx.fillStyle = '#241614';
    ctx.fillRect(-1, 4, 4, 2);
    ctx.fillRect(5, 4, 4, 2);
    ctx.fillRect(3, 8, 2, 2);
  }

  ctx.restore();
}

function drawStrawberry(ctx: CanvasRenderingContext2D, x: number, y: number, golden: boolean, time: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (golden) {
    const glow = 0.35 + Math.sin(time * 4) * 0.15;
    ctx.fillStyle = `rgba(255, 224, 102, ${glow})`;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = golden ? '#6ee787' : '#4a9e52';
  ctx.fillRect(-7, -14, 14, 5);
  ctx.fillRect(-3, -17, 6, 4);

  ctx.fillStyle = golden ? '#ffd038' : '#e63e5c';
  ctx.fillRect(-9, -9, 18, 10);
  ctx.fillRect(-7, 1, 14, 6);
  ctx.fillRect(-4, 7, 8, 4);

  ctx.fillStyle = golden ? '#fff4a3' : '#ff8ca0';
  ctx.fillRect(-6, -7, 4, 5);

  ctx.fillStyle = golden ? '#fffbe0' : '#ffe8b8';
  ctx.fillRect(-4, -3, 2, 2);
  ctx.fillRect(3, -4, 2, 2);
  ctx.fillRect(0, 2, 2, 2);
  ctx.fillRect(-3, 4, 2, 2);
  ctx.fillRect(4, 3, 2, 2);

  ctx.restore();
}

function drawButterfly(ctx: CanvasRenderingContext2D, bf: Butterfly, time: number) {
  const bx = bf.baseX + Math.sin(time * bf.speed + bf.phase) * 28;
  const by = bf.baseY + Math.cos(time * bf.speed * 1.4 + bf.phase) * 14;
  const flap = Math.abs(Math.sin(time * 11 + bf.phase));

  ctx.save();
  ctx.translate(bx, by);
  ctx.fillStyle = bf.color;
  const wingW = Math.max(2, Math.round(7 * flap));
  ctx.fillRect(-wingW - 1, -4, wingW, 6);
  ctx.fillRect(2, -4, wingW, 6);
  ctx.fillStyle = '#4a3846';
  ctx.fillRect(-1, -3, 2, 6);
  ctx.restore();
}

function drawPortal(ctx: CanvasRenderingContext2D, x: number, y: number, time: number, color: 'pink' | 'void') {
  ctx.save();
  ctx.translate(x, y);

  const pulse = 1 + Math.sin(time * 4) * 0.08;
  ctx.scale(pulse, pulse);

  ctx.fillStyle = color === 'void' ? 'rgba(130, 50, 220, 0.3)' : 'rgba(186, 130, 255, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color === 'void' ? 'rgba(190, 90, 255, 0.65)' : 'rgba(255, 166, 224, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color === 'void' ? '#e8c2ff' : '#fff0fb';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    const angle = time * 3 + (i * Math.PI) / 2;
    const ox = Math.cos(angle) * 28;
    const oy = Math.sin(angle) * 40;
    ctx.fillStyle = i % 2 === 0 ? '#ffe58f' : '#ffffff';
    ctx.fillRect(ox - 2, oy - 2, 4, 4);
  }
  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, p: PlayerState, time: number, playerName: string, hideLabel: boolean) {
  ctx.save();
  if (p.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  const cx = p.x + p.w / 2;
  const cy = p.y + p.h;
  const moving = Math.abs(p.vx) > 10;
  const bob = p.onGround ? (moving ? Math.abs(Math.sin(p.animTimer * 14)) * -3 : Math.sin(time * 3) * 1.2) : 0;

  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(p.facing * p.squashX, p.squashY);
  ctx.translate(0, -p.h);

  // Long dark hair flowing behind
  ctx.fillStyle = '#3d2a2e';
  const hairSway = moving ? (p.sprinting ? -7 : -4) : 0;
  ctx.fillRect(-12 + hairSway, 4, 10, 24);
  ctx.fillRect(-10, 0, 20, 10);

  // Head
  ctx.fillStyle = '#ffe0c8';
  ctx.fillRect(-8, 4, 16, 14);
  ctx.fillStyle = '#3d2a2e';
  ctx.fillRect(-9, 2, 18, 5);
  ctx.fillRect(-9, 6, 4, 8);

  // Eyes & blush
  ctx.fillStyle = '#2d1e26';
  if (p.emote === 'happy' || p.emote === 'heart') {
    ctx.fillRect(1, 9, 4, 2);
    ctx.fillRect(-4, 9, 3, 2);
  } else {
    ctx.fillRect(2, 9, 3, 4);
    ctx.fillRect(-4, 9, 2, 4);
  }
  ctx.fillStyle = '#ff9bb3';
  ctx.fillRect(3, 14, 4, 2);

  // Pink dress
  ctx.fillStyle = '#d96b94';
  ctx.fillRect(-9, 18, 18, 14);
  ctx.fillRect(-11, 28, 22, 9);
  ctx.fillStyle = '#f29cba';
  ctx.fillRect(-4, 20, 8, 10);

  // Starlight or Diamond Sword held vertically, and animates a swing arc when attacking!
  if (p.hasSword) {
    ctx.save();
    ctx.translate(10, 22);
    if (p.swordSwingTimer > 0) {
      const progress = 1 - p.swordSwingTimer / 0.22;
      ctx.rotate(-0.5 + progress * 2.3);
    } else {
      ctx.rotate(-0.12);
    }
    // Hilt
    ctx.fillStyle = p.hasDiamondSword ? '#3949ab' : '#8b4d70';
    ctx.fillRect(-2, -1, 4, 6);
    // Crossguard
    ctx.fillStyle = p.hasDiamondSword ? '#70f8ff' : '#ffd644';
    ctx.fillRect(-5, -3, 10, 3);
    // Vertical Blade
    ctx.fillStyle = p.hasDiamondSword ? '#00e5ff' : '#b8f2ff';
    ctx.fillRect(-2.5, -25, 5, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, -25, 2, 20);
    ctx.restore();
  }

  // Legs
  ctx.fillStyle = '#3d2a2e';
  if (!p.onGround) {
    ctx.fillRect(-7, 37, 5, 8);
    ctx.fillRect(2, 35, 5, 8);
  } else if (moving) {
    const stride = Math.sin(p.animTimer * (p.sprinting ? 20 : 14)) * 5;
    ctx.fillRect(-6 + stride, 37, 5, 10);
    ctx.fillRect(2 - stride, 37, 5, 10);
  } else {
    ctx.fillRect(-6, 37, 5, 10);
    ctx.fillRect(2, 37, 5, 10);
  }

  ctx.restore();

  if (!hideLabel) {
    drawNameTag(ctx, cx, p.y - 8, playerName || 'You');
  }
  ctx.restore();
}

function drawNickkyy(ctx: CanvasRenderingContext2D, n: NpcState, time: number, hideLabel: boolean) {
  const cx = n.x + n.w / 2;
  const hop = n.happyTimer > 0 ? Math.abs(Math.sin(time * 12)) * -8 : Math.sin(time * 2.5) * 1.2;
  const cy = n.y + n.kidnapOffsetY + hop;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(n.facing, 1);

  ctx.fillStyle = '#2d2938';
  ctx.fillRect(-10, 0, 20, 8);
  ctx.fillRect(-10, 4, 5, 10);

  ctx.fillStyle = '#ffe0c8';
  ctx.fillRect(-8, 5, 16, 13);

  ctx.fillStyle = '#231c2b';
  if (n.emote === 'happy' || n.emote === 'heart') {
    ctx.fillRect(2, 9, 4, 2);
    ctx.fillRect(-4, 9, 3, 2);
  } else if (n.emote === 'scared') {
    ctx.fillRect(2, 8, 4, 5);
    ctx.fillRect(-4, 8, 3, 5);
  } else {
    ctx.fillRect(2, 9, 3, 4);
    ctx.fillRect(-4, 9, 2, 4);
  }

  if (n.emote === 'blush' || n.emote === 'heart') {
    ctx.fillStyle = '#ff8fa8';
    ctx.fillRect(3, 13, 4, 2);
    ctx.fillRect(-6, 13, 3, 2);
  }

  ctx.fillStyle = '#5a7ea6';
  ctx.fillRect(-9, 18, 18, 17);
  ctx.fillStyle = '#7ba2cc';
  ctx.fillRect(-5, 20, 10, 12);

  ctx.fillStyle = '#383445';
  ctx.fillRect(-7, 35, 6, 12);
  ctx.fillRect(1, 35, 6, 12);

  ctx.restore();

  if (!hideLabel) {
    drawNameTag(ctx, cx, cy - 8, 'Nickkyy');
  }
}

function drawBoss(ctx: CanvasRenderingContext2D, b: BossState, time: number) {
  ctx.save();
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  ctx.translate(cx, cy);

  if (b.defeated) {
    const progress = Math.min(1, b.defeatAnimTimer / 1.4);
    ctx.rotate(progress * Math.PI * 6);
    const scale = Math.max(0.05, 1 - progress * 0.9);
    ctx.scale(scale, scale);
    ctx.globalAlpha = 1 - progress * 0.8;
  } else if (b.hitFlash > 0) {
    ctx.filter = 'brightness(1.85)';
  }

  if (!b.defeated && b.telegraphTimer > 0) {
    ctx.fillStyle = 'rgba(255, 90, 160, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, b.w * 0.85 + Math.sin(time * 24) * 6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (b.kind === 'dreadwing') {
    // Detailed Dreadwing Gargoyle / Bat-Demon Sprite (inspired by Image 3!)
    const wingFlap = Math.sin(time * 9) * 14;
    // Left & Right Veined Bat Wings
    ctx.fillStyle = '#58256b';
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.lineTo(-86, -44 + wingFlap);
    ctx.lineTo(-70, 18 + wingFlap * 0.5);
    ctx.lineTo(-22, 16);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(14, -8);
    ctx.lineTo(86, -44 + wingFlap);
    ctx.lineTo(70, 18 + wingFlap * 0.5);
    ctx.lineTo(22, 16);
    ctx.closePath();
    ctx.fill();

    // Wing veins
    ctx.strokeStyle = '#d44890';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, -4);
    ctx.lineTo(-76, -34 + wingFlap);
    ctx.moveTo(18, -4);
    ctx.lineTo(76, -34 + wingFlap);
    ctx.stroke();

    // Tail
    ctx.strokeStyle = '#6f2e85';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.quadraticCurveTo(Math.sin(time * 6) * 24, 48, Math.sin(time * 6) * 18, 60);
    ctx.stroke();

    // Armored Torso & Head
    ctx.fillStyle = '#3b1c4a';
    ctx.fillRect(-26, -24, 52, 52);
    ctx.fillStyle = '#6b327d';
    ctx.fillRect(-20, -18, 40, 40);

    // Tall Bat Ears & Curved Horns
    ctx.fillStyle = '#4a2159';
    ctx.fillRect(-22, -46, 12, 22);
    ctx.fillRect(10, -46, 12, 22);
    ctx.fillStyle = '#d4b898';
    ctx.fillRect(-34, -28, 14, 10);
    ctx.fillRect(20, -28, 14, 10);

    // 4 Glowing Yellow Eyes + Fanged Mouth
    ctx.fillStyle = '#ffdf4d';
    ctx.fillRect(-14, -10, 6, 5);
    ctx.fillRect(8, -10, 6, 5);
    ctx.fillRect(-8, -3, 5, 4);
    ctx.fillRect(3, -3, 5, 4);
    ctx.fillStyle = '#1c0b24';
    ctx.fillRect(-12, 8, 24, 12);
    ctx.fillStyle = '#fff3e0';
    ctx.fillRect(-10, 8, 4, 5);
    ctx.fillRect(6, 8, 4, 5);
  } else {
    // Pixel-Art Stone Golem (matching the uploaded sprite!) with breathing & arm-throw animations
    const phase2 = b.hp <= b.maxHp / 2;
    const breath = Math.sin(time * 3.6) * 2.2;
    const casting = b.pattern === 'barrage' || b.pattern === 'omnibeam' || b.pattern === 'sonicboom';
    const slamming = b.pattern === 'slam';
    const armRaise = casting ? -24 + Math.sin(time * 18) * 6 : slamming ? -34 : Math.sin(time * 3.6) * 2;
    const armFwd = casting ? b.facing * 12 : 0;
    const legStride = Math.abs(b.vx) > 20 ? Math.sin(time * 12) * 5 : 0;

    // Legs & Knee Plates
    ctx.fillStyle = '#141013';
    ctx.fillRect(-28 + legStride, 18, 22, 30);
    ctx.fillRect(6 - legStride, 18, 22, 30);
    ctx.fillStyle = '#5c544d';
    ctx.fillRect(-25 + legStride, 20, 16, 25);
    ctx.fillRect(9 - legStride, 20, 16, 25);
    ctx.fillStyle = '#a3988a';
    ctx.fillRect(-23 + legStride, 24, 12, 8);
    ctx.fillRect(11 - legStride, 24, 12, 8);

    // Muscular Stone Torso (with breathing bob)
    ctx.save();
    ctx.translate(0, breath);
    ctx.fillStyle = '#141013';
    ctx.fillRect(-30, -24, 60, 46);
    ctx.fillStyle = '#5c544d';
    ctx.fillRect(-26, -20, 52, 38);
    ctx.fillStyle = '#7a7066';
    ctx.fillRect(-22, -16, 20, 14);
    ctx.fillRect(2, -16, 20, 14);
    // Mossy / rust patches
    ctx.fillStyle = '#6b4f3e';
    ctx.fillRect(-18, -8, 12, 10);
    ctx.fillRect(8, 2, 14, 10);
    ctx.fillStyle = '#a3988a';
    ctx.fillRect(-24, -20, 48, 5);

    // Head (with glowing eyes & teeth)
    ctx.fillStyle = '#141013';
    ctx.fillRect(-16, -48, 32, 30);
    ctx.fillStyle = '#6b635b';
    ctx.fillRect(-13, -45, 26, 24);
    ctx.fillStyle = '#a3988a';
    ctx.fillRect(-11, -43, 22, 6);
    // Brow & Glowing Eyes
    ctx.fillStyle = '#141013';
    ctx.fillRect(-11, -35, 22, 6);
    ctx.fillStyle = phase2 ? '#ff5470' : '#ffb899';
    ctx.fillRect(-9, -34, 6, 4);
    ctx.fillRect(3, -34, 6, 4);
    // Mouth & Teeth
    ctx.fillStyle = '#141013';
    ctx.fillRect(-10, -26, 20, 5);
    ctx.fillStyle = '#c4bab0';
    ctx.fillRect(-8, -25, 3, 3);
    ctx.fillRect(-2, -25, 3, 3);
    ctx.fillRect(4, -25, 3, 3);
    ctx.restore();

    // Left & Right Heavy Stone Arms (animated when throwing magic or slamming!)
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(side * 34 + armFwd, -10 + breath * 0.7 + armRaise);
      // Shoulder Pauldron
      ctx.fillStyle = '#141013';
      ctx.fillRect(-14, -14, 28, 26);
      ctx.fillStyle = '#8c8277';
      ctx.fillRect(-11, -11, 22, 20);
      ctx.fillStyle = '#a3988a';
      ctx.fillRect(-9, -9, 14, 8);
      // Forearm & Fist
      ctx.fillStyle = '#141013';
      ctx.fillRect(-12, 10, 24, 28);
      ctx.fillStyle = '#6b635b';
      ctx.fillRect(-9, 12, 18, 22);
      ctx.fillStyle = '#6b4f3e';
      ctx.fillRect(-7, 22, 14, 10);
      // Glowing magic orb in fist while casting!
      if (casting) {
        ctx.fillStyle = phase2 ? 'rgba(255, 80, 120, 0.75)' : 'rgba(255, 224, 102, 0.75)';
        ctx.beginPath();
        ctx.arc(0, 38, 9 + Math.sin(time * 24) * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  ctx.restore();

  // Ground Seismic Energy Arcs (replacing blocky rectangles!)
  for (const sw of b.shockwaves) {
    ctx.save();
    const dir = sw.vx >= 0 ? 1 : -1;
    ctx.translate(sw.x, GROUND_Y);
    ctx.scale(dir, 1);
    ctx.strokeStyle = '#ffe58f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 24, -Math.PI * 0.55, 0);
    ctx.stroke();
    ctx.strokeStyle = '#ff6b9d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-14, 0, 16, -Math.PI * 0.5, 0);
    ctx.stroke();
    ctx.restore();
  }
}

function drawSwordSlash(ctx: CanvasRenderingContext2D, sl: SwordSlash) {
  ctx.save();
  const alpha = Math.max(0, sl.timer / sl.duration);
  ctx.globalAlpha = alpha;
  ctx.translate(sl.x, sl.y);
  ctx.scale(sl.facing, 1);
  ctx.strokeStyle = '#b8f7ff';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, 42, -1.1, 1.1);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(4, 0, 38, -0.9, 0.9);
  ctx.stroke();
  ctx.restore();
}

function drawProjectile(ctx: CanvasRenderingContext2D, proj: Projectile, time: number) {
  ctx.save();
  ctx.translate(proj.x, proj.y);
  if (proj.fromPlayer) {
    // Cyan-blue plasma energy beam matching reference image 2!
    const dir = proj.vx >= 0 ? 1 : -1;
    ctx.scale(dir, 1);

    // Outer cyan glow trail
    ctx.fillStyle = 'rgba(0, 229, 255, 0.55)';
    ctx.fillRect(-38, -6, 38, 12);
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    // Inner bright cyan-blue core
    ctx.fillStyle = '#6cf4ff';
    ctx.fillRect(-34, -4, 34, 8);
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();

    // White-hot center & head
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-30, -2, 30, 4);
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();

    // Side energy streaks
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(-28, -9, 14, 2);
    ctx.fillRect(-22, 7, 12, 2);
  } else {
    ctx.rotate(time * 8);
    ctx.fillStyle = proj.color;
    ctx.beginPath();
    ctx.arc(0, 0, proj.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -2, 4, 4);
  }
  ctx.restore();
}

function drawParticle(ctx: CanvasRenderingContext2D, pt: Particle) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, pt.alpha);
  ctx.translate(pt.x, pt.y);
  if (pt.rotation) ctx.rotate(pt.rotation);

  if (pt.type === 'heart') {
    ctx.fillStyle = pt.color;
    const s = pt.size;
    ctx.fillRect(-s, -s / 2, s, s);
    ctx.fillRect(0, -s / 2, s, s);
    ctx.fillRect(-s * 0.75, 0, s * 1.5, s * 0.9);
    ctx.fillRect(-s * 0.35, s * 0.7, s * 0.7, s * 0.6);
  } else if (pt.type === 'firefly') {
    ctx.fillStyle = 'rgba(255, 244, 140, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, pt.size * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
    ctx.fill();
  } else if (pt.type === 'ring') {
    ctx.strokeStyle = pt.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = pt.color;
    ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size * (pt.type === 'petal' ? 0.65 : 1));
  }

  ctx.restore();
}

function drawSpeedLines(ctx: CanvasRenderingContext2D, time: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 245, 252, 0.22)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const y = ((i * 57 + Math.floor(time * 240)) % CANVAS_H);
    const len = 45 + (i % 4) * 22;
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.lineTo(10 + len, y);
    ctx.moveTo(CANVAS_W - 10, y);
    ctx.lineTo(CANVAS_W - 10 - len, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawNameTag(ctx: CanvasRenderingContext2D, x: number, y: number, name: string) {
  ctx.save();
  ctx.font = '700 15px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(36, 20, 38, 0.85)';
  const rx = Math.round(x);
  const ry = Math.round(y);
  ctx.strokeText(name, rx, ry);
  ctx.fillStyle = '#fff9fc';
  ctx.fillText(name, rx, ry);
  ctx.restore();
}

function drawFloatingBubble(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, time: number) {
  const bob = Math.round(Math.sin(time * 4) * 3);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y) + bob);
  ctx.fillStyle = '#fff5dc';
  ctx.strokeStyle = '#5a3d4e';
  ctx.lineWidth = 2;
  ctx.fillRect(-28, -24, 56, 22);
  ctx.strokeRect(-28, -24, 56, 22);
  ctx.fillStyle = '#d9577e';
  ctx.font = '700 14px Fredoka, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 0, -8);
  ctx.restore();
}

function drawFloatingPrompt(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, time: number) {
  const bob = Math.round(Math.sin(time * 3.5) * 3);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y) + bob);
  ctx.font = '600 14px Fredoka, sans-serif';
  const w = Math.ceil(ctx.measureText(text).width) + 20;
  ctx.fillStyle = 'rgba(42, 24, 48, 0.88)';
  ctx.fillRect(-w / 2, -20, w, 24);
  ctx.strokeStyle = '#ffd1e3';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-w / 2, -20, w, 24);
  ctx.fillStyle = '#fff5dc';
  ctx.textAlign = 'center';
  ctx.fillText(text, 0, -3);
  ctx.restore();
}

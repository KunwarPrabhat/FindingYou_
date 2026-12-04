import { Berry, BlobEnemy, Butterfly, Critter, Platform, Spike } from '../types/game';

export const CANVAS_W = 1120;
export const CANVAS_H = 630;
export const GROUND_Y = 520;
export const MEADOW_WIDTH = 2280;
export const CHERRY_WIDTH = 2650;
export const FORGOTTEN_WIDTH = 1120;
export const BOSS_ARENA_WIDTH = 1120;

export const MEADOW_PLATFORMS: Platform[] = [
  // Starter Meadow (Chapter I: 5 strawberries)
  { id: 'm1', x: 95, y: 425, w: 165, h: 24, style: 'grass' },
  { id: 'm2', x: 325, y: 345, w: 170, h: 24, style: 'grass' },
  { id: 'm3', x: 545, y: 420, w: 120, h: 24, style: 'wood' },

  // Blossom Ridge (Chapter III: 10 strawberries)
  { id: 'r1', x: 1040, y: 430, w: 150, h: 24, style: 'grass', minChapter: 3 },
  { id: 'r2', x: 1240, y: 350, w: 145, h: 24, style: 'grass', minChapter: 3 },
  {
    id: 'r3_move',
    x: 1445,
    y: 280,
    w: 130,
    h: 22,
    style: 'wood',
    moveRangeX: 65,
    moveSpeed: 1.4,
    baseX: 1445,
    baseY: 280,
    minChapter: 3,
  },
  { id: 'r4_high', x: 1245, y: 195, w: 140, h: 24, style: 'grass', minChapter: 3 },
  { id: 'r5', x: 1675, y: 365, w: 155, h: 24, style: 'grass', minChapter: 3 },
  {
    id: 'r6_moveY',
    x: 1885,
    y: 310,
    w: 120,
    h: 22,
    style: 'wood',
    moveRangeY: 65,
    moveSpeed: 1.6,
    baseX: 1885,
    baseY: 310,
    minChapter: 3,
  },
  { id: 'r7_peak', x: 2045, y: 235, w: 175, h: 24, style: 'grass', minChapter: 3 },
  { id: 'r8_low', x: 1925, y: 435, w: 150, h: 24, style: 'grass', minChapter: 3 },
];

// Separate Cherry Blossom Biome (Chapter V: 20 strawberries, moving platforms, spikes, blobs!)
export const CHERRY_PLATFORMS: Platform[] = [
  { id: 'cb1', x: 430, y: 430, w: 140, h: 22, style: 'wood' },
  {
    id: 'cb2_move',
    x: 635,
    y: 350,
    w: 125,
    h: 20,
    style: 'wood',
    moveRangeX: 65,
    moveSpeed: 1.9,
    baseX: 635,
    baseY: 350,
  },
  { id: 'cb3', x: 845, y: 270, w: 145, h: 22, style: 'grass' },
  { id: 'cb4_high', x: 640, y: 185, w: 130, h: 22, style: 'grass' },
  { id: 'cb5', x: 1065, y: 375, w: 155, h: 22, style: 'grass' },
  {
    id: 'cb6_moveY',
    x: 1295,
    y: 315,
    w: 115,
    h: 20,
    style: 'wood',
    moveRangeY: 75,
    moveSpeed: 2.0,
    baseX: 1295,
    baseY: 315,
  },
  { id: 'cb7', x: 1475, y: 225, w: 145, h: 22, style: 'grass' },
  { id: 'cb8', x: 1690, y: 340, w: 165, h: 22, style: 'grass' },
  {
    id: 'cb9_moveX',
    x: 1925,
    y: 265,
    w: 120,
    h: 20,
    style: 'wood',
    moveRangeX: 70,
    moveSpeed: 2.1,
    baseX: 1925,
    baseY: 265,
  },
  { id: 'cb10', x: 2140, y: 195, w: 155, h: 22, style: 'grass' },
  { id: 'cb11_low', x: 2150, y: 410, w: 185, h: 22, style: 'wood' },
  { id: 'cb12_end', x: 2400, y: 320, w: 170, h: 22, style: 'grass' },
];

export const CHERRY_SPIKES: Spike[] = [
  { x: 585, y: GROUND_Y - 18, w: 72, h: 18 },
  { x: 855, y: GROUND_Y - 18, w: 80, h: 18 },
  { x: 1235, y: GROUND_Y - 18, w: 85, h: 18 },
  { x: 1540, y: GROUND_Y - 18, w: 90, h: 18 },
  { x: 1875, y: GROUND_Y - 18, w: 95, h: 18 },
  { x: 2350, y: GROUND_Y - 18, w: 80, h: 18 },
  { x: 1755, y: 340 - 16, w: 32, h: 16 },
];

export const FORGOTTEN_PLATFORMS: Platform[] = [
  { id: 'f_left', x: 110, y: 400, w: 170, h: 22, style: 'gothic' },
  { id: 'f_mid', x: 465, y: 315, w: 190, h: 22, style: 'gothic' },
  { id: 'f_right', x: 830, y: 400, w: 180, h: 22, style: 'gothic' },
];

export const BOSS_PLATFORMS: Platform[] = [
  { id: 'b_left', x: 115, y: 395, w: 185, h: 22, style: 'crystal' },
  { id: 'b_mid', x: 465, y: 295, w: 190, h: 22, style: 'crystal' },
  { id: 'b_right', x: 820, y: 395, w: 185, h: 22, style: 'crystal' },
  { id: 'b_crystal_l', x: 60, y: 235, w: 180, h: 20, style: 'crystal' },
  { id: 'b_crystal_r', x: 880, y: 235, w: 180, h: 20, style: 'crystal' },
];

export function createInitialBerries(): Berry[] {
  return [
    // Chapter I: 5 strawberries in Starter Meadow
    { id: 'c1_1', x: 140, y: 382, collected: false, chapter: 1, bobOffset: 0 },
    { id: 'c1_2', x: 210, y: 382, collected: false, chapter: 1, bobOffset: 1.2 },
    { id: 'c1_3', x: 405, y: 302, collected: false, chapter: 1, bobOffset: 2.1 },
    { id: 'c1_4', x: 595, y: 377, collected: false, chapter: 1, bobOffset: 0.7 },
    { id: 'c1_5', x: 660, y: 476, collected: false, chapter: 1, bobOffset: 1.8 },

    // Chapter III: 10 strawberries in Blossom Ridge
    { id: 'c3_1', x: 1110, y: 386, collected: false, chapter: 3, bobOffset: 0.3 },
    { id: 'c3_2', x: 1305, y: 306, collected: false, chapter: 3, bobOffset: 1.1 },
    { id: 'c3_3', x: 1505, y: 236, collected: false, chapter: 3, bobOffset: 2.4 },
    { id: 'c3_4', x: 1290, y: 150, collected: false, chapter: 3, bobOffset: 0.8, hidden: true },
    { id: 'c3_5', x: 1350, y: 150, collected: false, chapter: 3, bobOffset: 1.5, hidden: true },
    { id: 'c3_6', x: 1745, y: 320, collected: false, chapter: 3, bobOffset: 2.0 },
    { id: 'c3_7', x: 1940, y: 245, collected: false, chapter: 3, bobOffset: 0.5 },
    { id: 'c3_8', x: 2105, y: 190, collected: false, chapter: 3, bobOffset: 1.9, hidden: true },
    { id: 'c3_9', x: 2170, y: 190, collected: false, chapter: 3, bobOffset: 2.6, hidden: true },
    { id: 'c3_10', x: 1995, y: 390, collected: false, chapter: 3, bobOffset: 1.0 },

    // Chapter V: 20 strawberries in Cherry Blossom Biome!
    { id: 'c5_1', x: 470, y: 385, collected: false, chapter: 5, bobOffset: 0.2 },
    { id: 'c5_2', x: 530, y: 385, collected: false, chapter: 5, bobOffset: 0.9 },
    { id: 'c5_3', x: 695, y: 305, collected: false, chapter: 5, bobOffset: 1.4 },
    { id: 'c5_4', x: 890, y: 225, collected: false, chapter: 5, bobOffset: 2.1 },
    { id: 'c5_5', x: 945, y: 225, collected: false, chapter: 5, bobOffset: 0.4 },
    { id: 'c5_6', x: 685, y: 142, collected: false, chapter: 5, bobOffset: 1.3 },
    { id: 'c5_7', x: 735, y: 142, collected: false, chapter: 5, bobOffset: 2.2 },
    { id: 'c5_8', x: 1110, y: 332, collected: false, chapter: 5, bobOffset: 0.7 },
    { id: 'c5_9', x: 1175, y: 332, collected: false, chapter: 5, bobOffset: 1.6 },
    { id: 'c5_10', x: 1350, y: 245, collected: false, chapter: 5, bobOffset: 2.5 },
    { id: 'c5_11', x: 1515, y: 182, collected: false, chapter: 5, bobOffset: 0.1 },
    { id: 'c5_12', x: 1580, y: 182, collected: false, chapter: 5, bobOffset: 1.9 },
    { id: 'c5_13', x: 1720, y: 295, collected: false, chapter: 5, bobOffset: 2.8 },
    { id: 'c5_14', x: 1815, y: 295, collected: false, chapter: 5, bobOffset: 0.6 },
    { id: 'c5_15', x: 1985, y: 220, collected: false, chapter: 5, bobOffset: 1.1 },
    { id: 'c5_16', x: 2185, y: 150, collected: false, chapter: 5, bobOffset: 2.0 },
    { id: 'c5_17', x: 2250, y: 150, collected: false, chapter: 5, bobOffset: 0.5 },
    { id: 'c5_18', x: 2245, y: 365, collected: false, chapter: 5, bobOffset: 1.7 },
    { id: 'c5_19', x: 2460, y: 275, collected: false, chapter: 5, bobOffset: 2.4 },
    { id: 'c5_20', x: 2525, y: 275, collected: false, chapter: 5, bobOffset: 0.9 },
  ];
}

export function createCherryBlobs(): BlobEnemy[] {
  return [
    { id: 'blob_1', x: 480, y: GROUND_Y - 26, vx: 65, minX: 400, maxX: 560, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
    { id: 'blob_2', x: 700, y: GROUND_Y - 26, vx: 70, minX: 670, maxX: 830, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
    { id: 'blob_3', x: 880, y: 270 - 26, vx: 55, minX: 850, maxX: 960, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
    { id: 'blob_4', x: 1090, y: 375 - 26, vx: 60, minX: 1070, maxX: 1190, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
    { id: 'blob_5', x: 1110, y: GROUND_Y - 26, vx: -68, minX: 960, maxX: 1210, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
    { id: 'blob_6', x: 1390, y: GROUND_Y - 26, vx: -75, minX: 1335, maxX: 1515, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
    { id: 'blob_7', x: 1710, y: GROUND_Y - 26, vx: 75, minX: 1650, maxX: 1850, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
    { id: 'blob_8', x: 2040, y: GROUND_Y - 26, vx: 82, minX: 1990, maxX: 2320, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
    { id: 'blob_9', x: 2180, y: 410 - 26, vx: 62, minX: 2155, maxX: 2305, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
    { id: 'blob_10', x: 2470, y: GROUND_Y - 26, vx: 85, minX: 2445, maxX: 2600, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
  ];
}

export function createButterflies(): Butterfly[] {
  const colors = ['#ffe58f', '#ffd6e7', '#bae7ff', '#e2c2ff'];
  return [
    { x: 240, y: 320, baseX: 240, baseY: 320, color: colors[0], phase: 0.2, speed: 1.4 },
    { x: 480, y: 260, baseX: 480, baseY: 260, color: colors[1], phase: 1.8, speed: 1.7 },
    { x: 700, y: 350, baseX: 700, baseY: 350, color: colors[2], phase: 3.1, speed: 1.2 },
    { x: 1180, y: 290, baseX: 1180, baseY: 290, color: colors[3], phase: 0.9, speed: 1.5 },
    { x: 1590, y: 240, baseX: 1590, baseY: 240, color: colors[0], phase: 2.4, speed: 1.8 },
    { x: 2080, y: 160, baseX: 2080, baseY: 160, color: colors[2], phase: 1.1, speed: 1.6 },
  ];
}

export function createCritters(): Critter[] {
  const foxQuotes = [
    "You and Nickkyy are my favorite couple in the meadow!",
    "Your pink dress matches the sakura blossoms so nicely!",
    "Hop, hop, sparkle! You've got this, {{PLAYER_NAME}}!",
    "Nickkyy is so lucky to have someone as sweet as you!",
  ];
  const rabbitQuotes = [
    "Eee! You're so cute when you're collecting berries!",
    "My little blue bow tie approves of your adventure!",
    "Nickkyy talks about you all day under that tree!",
    "Sending you lucky bunny hops! ♥",
  ];
  return [
    {
      id: 'fox_1',
      kind: 'fox',
      x: 280,
      y: GROUND_Y - 26,
      vx: 58,
      vy: 0,
      minX: 140,
      maxX: 520,
      facing: 1,
      onGround: true,
      hopTimer: 1.4,
      animTimer: 0,
      quoteIndex: 0,
      quotes: foxQuotes,
    },
    {
      id: 'rabbit_1',
      kind: 'rabbit',
      x: 560,
      y: GROUND_Y - 26,
      vx: -65,
      vy: 0,
      minX: 430,
      maxX: 710,
      facing: -1,
      onGround: true,
      hopTimer: 0.8,
      animTimer: 0,
      quoteIndex: 0,
      quotes: rabbitQuotes,
    },
    {
      id: 'fox_2',
      kind: 'fox',
      x: 1320,
      y: GROUND_Y - 26,
      vx: 72,
      vy: 0,
      minX: 1120,
      maxX: 1740,
      facing: 1,
      onGround: true,
      hopTimer: 1.1,
      animTimer: 0,
      quoteIndex: 1,
      quotes: foxQuotes,
    },
    {
      id: 'rabbit_2',
      kind: 'rabbit',
      x: 2050,
      y: GROUND_Y - 26,
      vx: -70,
      vy: 0,
      minX: 1850,
      maxX: 2210,
      facing: -1,
      onGround: true,
      hopTimer: 0.6,
      animTimer: 0,
      quoteIndex: 2,
      quotes: rabbitQuotes,
    },
  ];
}

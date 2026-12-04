export type ChapterId = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type SceneType = 'meadow' | 'forgotten' | 'cherry' | 'boss';

export type GamePhase =
  | 'title'
  | 'playing'
  | 'dialogue'
  | 'dropoff'
  | 'kidnap_cutscene'
  | 'portal_transition'
  | 'rescue_cutscene'
  | 'gameover'
  | 'proposal_choice'
  | 'celebration';

export interface Platform {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  style?: 'grass' | 'wood' | 'crystal' | 'gothic';
  moveRangeX?: number;
  moveRangeY?: number;
  moveSpeed?: number;
  baseX?: number;
  baseY?: number;
  minChapter?: ChapterId;
}

export interface Spike {
  x: number;
  y: number;
  w: number;
  h: number;
  minChapter?: ChapterId;
}

export interface Berry {
  id: string;
  x: number;
  y: number;
  collected: boolean;
  golden?: boolean;
  chapter: ChapterId;
  bobOffset: number;
  hidden?: boolean;
}

export interface DroppedBerry {
  x: number;
  y: number;
  vx: number;
  vy: number;
  golden?: boolean;
  pickedUp: boolean;
  alpha: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  type: 'petal' | 'sparkle' | 'heart' | 'dust' | 'confetti' | 'firefly' | 'ring' | 'ash';
  rotation?: number;
  rotSpeed?: number;
}

export interface Butterfly {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  color: string;
  phase: number;
  speed: number;
}

export interface Critter {
  id: string;
  kind: 'fox' | 'rabbit';
  x: number;
  y: number;
  vx: number;
  vy: number;
  minX: number;
  maxX: number;
  facing: 1 | -1;
  onGround: boolean;
  hopTimer: number;
  animTimer: number;
  quoteIndex: number;
  quotes: string[];
}

export interface BlobEnemy {
  id: string;
  x: number;
  y: number;
  vx: number;
  minX: number;
  maxX: number;
  w: number;
  h: number;
  hp: number;
  alive: boolean;
  hitFlash: number;
  animTimer: number;
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  fromPlayer: boolean;
  color: string;
  life: number;
}

export interface SwordSlash {
  x: number;
  y: number;
  facing: 1 | -1;
  timer: number;
  duration: number;
}

export type BossKind = 'dreadwing' | 'thornfiend';
export type BossAttackPattern = 'idle' | 'barrage' | 'dash' | 'slam' | 'omnibeam' | 'swoop' | 'sonicboom';

export interface HealingCrystal {
  active: boolean;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
  healTimer: number;
}

export interface BossState {
  kind: BossKind;
  name: string;
  active: boolean;
  defeated: boolean;
  defeatAnimTimer: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  pattern: BossAttackPattern;
  patternTimer: number;
  telegraphTimer: number;
  hitFlash: number;
  onGround: boolean;
  shockwaves: { x: number; vx: number; life: number }[];
}

export interface UfoState {
  active: boolean;
  x: number;
  y: number;
  beamAlpha: number;
  timer: number;
}

export interface CageState {
  x: number;
  y: number;
  targetY: number;
  lowered: boolean;
  unlocked: boolean;
}

export interface DialogueLine {
  speaker: 'Nickkyy' | 'Player' | 'Narrator' | 'Fox' | 'Rabbit';
  text: string;
  partLabel?: string;
  emote?: 'happy' | 'blush' | 'thinking' | 'heart' | 'excited' | 'scared';
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  facing: 1 | -1;
  onGround: boolean;
  coyoteTimer: number;
  jumpBufferTimer: number;
  jumpsRemaining: number;
  sprinting: boolean;
  squashX: number;
  squashY: number;
  animTimer: number;
  invulnTimer: number;
  hearts: number;
  maxHearts: number;
  shootCooldown: number;
  swordSwingTimer: number;
  hasSword: boolean;
  hasDiamondSword: boolean;
  hasGoldenKey: boolean;
  emoteTimer: number;
  emote: 'none' | 'heart' | 'happy' | 'ouch';
}

export interface NpcState {
  x: number;
  y: number;
  w: number;
  h: number;
  facing: 1 | -1;
  animTimer: number;
  happyTimer: number;
  visible: boolean;
  kidnapOffsetY: number;
  emote: 'none' | 'talk' | 'heart' | 'happy' | 'blush' | 'scared';
}

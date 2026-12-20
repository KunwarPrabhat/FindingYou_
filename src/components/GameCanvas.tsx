import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import {
  CHAPTERS,
  FINAL_BOSS_INTRO_DIALOGUE,
  FORGOTTEN_INTRO_DIALOGUE,
  GOLDEN_PORTAL_DIALOGUE,
  INTRO_DIALOGUE,
  KIDNAP_DIALOGUE,
  PAGE_1_DIALOGUE,
  PAGE_2_DIALOGUE,
  PORTAL_OPEN_DIALOGUE,
  PROPOSAL_DIALOGUE,
  RESCUE_DIALOGUE,
} from '../data/story';
import {
  BOSS_ARENA_WIDTH,
  BOSS_PLATFORMS,
  CANVAS_H,
  CANVAS_W,
  CHERRY_PLATFORMS,
  CHERRY_SPIKES,
  CHERRY_WIDTH,
  createButterflies,
  createCherryBlobs,
  createCritters,
  createInitialBerries,
  FORGOTTEN_PLATFORMS,
  FORGOTTEN_WIDTH,
  GROUND_Y,
  MEADOW_PLATFORMS,
  MEADOW_WIDTH,
} from '../game/levels';
import { renderGame } from '../game/renderer';
import {
  Berry,
  BlobEnemy,
  BossKind,
  BossState,
  Butterfly,
  CageState,
  ChapterId,
  Critter,
  DialogueLine,
  DroppedBerry,
  GamePhase,
  HealingCrystal,
  NpcState,
  Particle,
  Platform,
  PlayerState,
  Projectile,
  SceneType,
  SwordSlash,
  UfoState,
} from '../types/game';
import { DialogueBox } from './DialogueBox';
import { HudOverlay } from './HudOverlay';
import { MobileControls } from './MobileControls';

interface GameCanvasProps {
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  onOpenLetterModal: () => void;
}

const GRAVITY = 1480;
const JUMP_VEL = -605;
const WALK_SPEED = 280;
const SPRINT_SPEED = 415;

function createBoss(kind: BossKind): BossState {
  if (kind === 'dreadwing') {
    return {
      kind: 'dreadwing',
      name: 'MALAKOR — Dreadwing Fiend',
      active: true,
      defeated: false,
      defeatAnimTimer: 0,
      x: 780,
      y: 230,
      vx: 0,
      vy: 0,
      w: 96,
      h: 88,
      hp: 18,
      maxHp: 18,
      facing: -1,
      pattern: 'idle',
      patternTimer: 1.2,
      telegraphTimer: 0,
      hitFlash: 0,
      onGround: false,
      shockwaves: [],
    };
  }
  return {
    kind: 'thornfiend',
    name: 'ELDER THORN-FIEND — Guardian of the Golden Berry',
    active: true,
    defeated: false,
    defeatAnimTimer: 0,
    x: 820,
    y: GROUND_Y - 94,
    vx: 0,
    vy: 0,
    w: 92,
    h: 94,
    hp: 45,
    maxHp: 45,
    facing: -1,
    pattern: 'idle',
    patternTimer: 0.9,
    telegraphTimer: 0,
    hitFlash: 0,
    onGround: true,
    shockwaves: [],
  };
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  playerName,
  onPlayerNameChange,
  onOpenLetterModal,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const [nameError, setNameError] = useState(false);

  const [phase, setPhase] = useState<GamePhase>('title');
  const [chapter, setChapter] = useState<ChapterId>(1);
  const [scene, setScene] = useState<SceneType>('meadow');
  const [berriesCollected, setBerriesCollected] = useState(0);
  const [hasGoldenBerry, setHasGoldenBerry] = useState(false);
  const [hasSword, setHasSword] = useState(false);
  const [hasDiamondSword, setHasDiamondSword] = useState(false);
  const [hasGoldenKey, setHasGoldenKey] = useState(false);
  const [hearts, setHearts] = useState(6);
  const [maxHearts, setMaxHearts] = useState(6);
  const [bossHud, setBossHud] = useState<BossState>(() => createBoss('dreadwing'));
  const [activeCrystalsHud, setActiveCrystalsHud] = useState(0);
  const [checkpointScene, setCheckpointScene] = useState<'forgotten' | 'boss' | null>(null);
  const [dialogueLines, setDialogueLines] = useState<DialogueLine[]>([]);
  const [muted, setMuted] = useState(false);
  const [hudVisible, setHudVisible] = useState(true);
  const [fadeOpacity, setFadeOpacity] = useState(0);
  const [isTouchDevice, setIsTouchDevice] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(pointer: coarse)').matches ||
      ('ontouchstart' in window && window.innerWidth <= 1024)
    );
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewportSize, setViewportSize] = useState(() => {
    if (typeof window === 'undefined') return { w: 1120, h: 630 };
    const vv = window.visualViewport;
    return {
      w: Math.round(vv?.width ?? window.innerWidth),
      h: Math.round(vv?.height ?? window.innerHeight),
    };
  });
  const rootContainerRef = useRef<HTMLDivElement | null>(null);
  const isTouchRef = useRef(isTouchDevice);
  isTouchRef.current = isTouchDevice;

  const stateRef = useRef({
    phase: 'title' as GamePhase,
    chapter: 1 as ChapterId,
    scene: 'meadow' as SceneType,
    time: 0,
    cameraX: 160,
    cameraY: 0,
    cameraZoom: 1,
    targetZoom: 1,
    cameraFocusOverride: null as null | { x: number; y: number; zoom: number },
    sunsetProgress: 0,
    targetSunset: 0,
    shakeTimer: 0,
    portalOpen: false,
    portalX: 905,
    portalY: GROUND_Y - 48,
    portalColor: 'pink' as 'pink' | 'void',
    gateOpen: false,
    berriesCollected: 0,
    hasGoldenBerry: false,
    berries: createInitialBerries() as Berry[],
    droppedBerries: [] as DroppedBerry[],
    butterflies: createButterflies() as Butterfly[],
    critters: createCritters() as Critter[],
    blobs: createCherryBlobs() as BlobEnemy[],
    particles: [] as Particle[],
    projectiles: [] as Projectile[],
    swordSlashes: [] as SwordSlash[],
    meadowPlatforms: MEADOW_PLATFORMS.map((p) => ({ ...p })) as Platform[],
    cherryPlatforms: CHERRY_PLATFORMS.map((p) => ({ ...p })) as Platform[],
    forgottenPlatforms: FORGOTTEN_PLATFORMS.map((p) => ({ ...p })) as Platform[],
    bossPlatforms: BOSS_PLATFORMS.map((p) => ({ ...p })) as Platform[],
    ufo: { active: false, x: 788, y: -60, beamAlpha: 0, timer: 0 } as UfoState,
    ufoVanished: false,
    cage: { x: 560, y: 115, targetY: 115, lowered: false, unlocked: false } as CageState,
    swordPickup: { active: false, x: 225, y: GROUND_Y - 26 },
    diamondSwordPickup: { active: false, x: 175, y: GROUND_Y - 26 },
    keyPickup: { active: false, x: 560, y: GROUND_Y - 26 },
    wallButton: { x: 1060, y: GROUND_Y - 68, pressed: false },
    player: {
      x: 420,
      y: GROUND_Y - 47,
      vx: 0,
      vy: 0,
      w: 26,
      h: 47,
      facing: 1,
      onGround: true,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      jumpsRemaining: 2,
      sprinting: false,
      squashX: 1,
      squashY: 1,
      animTimer: 0,
      invulnTimer: 0,
      hearts: 6,
      maxHearts: 6,
      shootCooldown: 0,
      swordSwingTimer: 0,
      hasSword: false,
      hasDiamondSword: false,
      hasGoldenKey: false,
      emoteTimer: 0,
      emote: 'none',
    } as PlayerState,
    nickkyy: {
      x: 775,
      y: GROUND_Y - 47,
      w: 26,
      h: 47,
      facing: -1,
      animTimer: 0,
      happyTimer: 0,
      visible: true,
      kidnapOffsetY: 0,
      emote: 'none',
    } as NpcState,
    boss: { ...createBoss('dreadwing'), active: false } as BossState,
    crystals: [] as HealingCrystal[],
    bossBlobsSpawned: false,
    dropoffCallback: null as null | (() => void),
    dialogueCallback: null as null | (() => void),
  });

  const keysRef = useRef<Record<string, boolean>>({});
  const lastHorizontalRef = useRef<'left' | 'right' | null>(null);

  const clearHeldInputs = useCallback(() => {
    keysRef.current['ArrowLeft'] = false;
    keysRef.current['ArrowRight'] = false;
    keysRef.current['KeyA'] = false;
    keysRef.current['KeyD'] = false;
    keysRef.current['ShiftLeft'] = false;
    keysRef.current['ShiftRight'] = false;
    lastHorizontalRef.current = null;
    stateRef.current.player.vx = 0;
    stateRef.current.player.sprinting = false;
  }, []);

  const startDialogue = useCallback(
    (lines: DialogueLine[], onDone?: () => void) => {
      clearHeldInputs();
      stateRef.current.phase = 'dialogue';
      stateRef.current.dialogueCallback = onDone ?? null;
      setDialogueLines(lines);
      setPhase('dialogue');
    },
    [clearHeldInputs]
  );

  useEffect(() => {
    if (phase !== 'playing') {
      clearHeldInputs();
    }
  }, [phase, clearHeldInputs]);

  const spawnParticles = useCallback(
    (x: number, y: number, count: number, type: Particle['type'], colors: string[], speed = 90) => {
      const list = stateRef.current.particles;
      for (let i = 0; i < count; i++) {
        if (list.length >= 120) list.shift();
        const angle = Math.random() * Math.PI * 2;
        const mag = (0.3 + Math.random() * 0.7) * speed;
        list.push({
          x,
          y,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag - (type === 'heart' ? 40 : 15),
          size: type === 'heart' ? 7 : 4 + Math.random() * 4,
          color: colors[i % colors.length],
          alpha: 1,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.6,
          type,
          rotation: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 6,
        });
      }
    },
    []
  );

  // Simple black fade transition
  const runBlackFadeTransition = useCallback((onMidpoint: () => void) => {
    const s = stateRef.current;
    s.phase = 'portal_transition';
    setPhase('portal_transition');
    setFadeOpacity(1);
    soundEngine.playSfx('portal');

    window.setTimeout(() => {
      onMidpoint();
      window.setTimeout(() => {
        setFadeOpacity(0);
      }, 150);
    }, 450);
  }, []);

  const beginDropoff = useCallback(
    (count: number, golden: boolean, onDone: () => void) => {
      const s = stateRef.current;
      s.phase = 'dropoff';
      s.player.vx = 0;
      s.player.facing = 1;
      s.nickkyy.facing = -1;
      s.droppedBerries = [];
      s.dropoffCallback = onDone;
      setPhase('dropoff');

      const dropCount = Math.min(count, 10);
      for (let i = 0; i < dropCount; i++) {
        s.droppedBerries.push({
          x: s.player.x + 14,
          y: s.player.y + 16,
          vx: 45 + i * 7,
          vy: -170 - (i % 3) * 35,
          golden,
          pickedUp: false,
          alpha: 1,
        });
      }
      soundEngine.playSfx('drop');

      window.setTimeout(() => {
        s.nickkyy.happyTimer = 1.2;
        s.nickkyy.emote = 'happy';
        soundEngine.playSfx('pickup');
        spawnParticles(s.nickkyy.x + 13, s.nickkyy.y, 10, 'heart', ['#ff7597', '#ffb3c6']);
        for (const db of s.droppedBerries) {
          db.pickedUp = true;
        }
        window.setTimeout(() => {
          s.droppedBerries = [];
          const cb = s.dropoffCallback;
          s.dropoffCallback = null;
          if (cb) cb();
        }, 700);
      }, 950);
    },
    [spawnParticles]
  );

  const triggerUfoKidnapping = useCallback(() => {
    const s = stateRef.current;
    s.phase = 'kidnap_cutscene';
    s.player.vx = 0;
    s.ufo = { active: true, x: s.nickkyy.x + 13, y: -65, beamAlpha: 0, timer: 0 };
    s.ufoVanished = false;
    s.nickkyy.emote = 'scared';
    s.nickkyy.kidnapOffsetY = 0;
    s.cameraFocusOverride = { x: s.nickkyy.x - CANVAS_W / 2 + 13, y: 20, zoom: 1.38 };
    setPhase('kidnap_cutscene');
    soundEngine.playSfx('ufo');

    window.setTimeout(() => {
      s.ufo.beamAlpha = 1;
      soundEngine.playSfx('ufo');
    }, 850);

    window.setTimeout(() => {
      s.ufo.active = false;
      s.ufoVanished = true;
      s.nickkyy.visible = false;
      s.cameraFocusOverride = null;
      s.portalOpen = true;
      s.portalColor = 'void';
      s.portalX = 905;
      s.portalY = GROUND_Y - 48;
      soundEngine.playSfx('portal');
      spawnParticles(905, GROUND_Y - 48, 22, 'sparkle', ['#b56eff', '#ff85b3', '#ffffff'], 135);

      startDialogue(KIDNAP_DIALOGUE, () => {
        stateRef.current.phase = 'playing';
        setPhase('playing');
      });
    }, 3400);
  }, [spawnParticles, startDialogue]);

  const handleStartGame = useCallback(() => {
    if (stateRef.current.phase === 'title' && !playerNameRef.current.trim()) {
      setNameError(true);
      return;
    }
    setNameError(false);
    soundEngine.unlock();
    soundEngine.playMusic('meadow');
    const s = stateRef.current;
    s.chapter = 1;
    s.scene = 'meadow';
    s.berries = createInitialBerries();
    s.critters = createCritters();
    s.blobs = createCherryBlobs();
    s.berriesCollected = 0;
    s.hasGoldenBerry = false;
    s.gateOpen = false;
    s.portalOpen = false;
    s.portalColor = 'pink';
    s.sunsetProgress = 0;
    s.targetSunset = 0;
    s.cameraZoom = 1;
    s.targetZoom = 1;
    s.cameraFocusOverride = null;
    s.player.x = 420;
    s.player.y = GROUND_Y - 47;
    s.player.hearts = 6;
    s.player.maxHearts = 6;
    s.player.hasSword = false;
    s.player.hasDiamondSword = false;
    s.player.hasGoldenKey = false;
    s.diamondSwordPickup.active = false;
    s.crystals = [];
    s.nickkyy.visible = true;
    s.nickkyy.x = 775;
    s.nickkyy.y = GROUND_Y - 47;
    s.nickkyy.kidnapOffsetY = 0;
    s.ufo.active = false;
    s.cage = { x: 560, y: 115, targetY: 115, lowered: false, unlocked: false };
    s.wallButton = { x: 1060, y: GROUND_Y - 68, pressed: false };
    s.boss = { ...createBoss('dreadwing'), active: false };

    setChapter(1);
    setScene('meadow');
    setBerriesCollected(0);
    setHasGoldenBerry(false);
    setHasSword(false);
    setHasDiamondSword(false);
    setHasGoldenKey(false);
    setHearts(6);
    setMaxHearts(6);
    setActiveCrystalsHud(0);
    setCheckpointScene(null);
    setHudVisible(true);

    startDialogue(INTRO_DIALOGUE, () => {
      stateRef.current.phase = 'playing';
      setPhase('playing');
    });
  }, [startDialogue]);

  const handleLoadCheckpoint = useCallback(() => {
    const s = stateRef.current;
    soundEngine.unlock();
    soundEngine.playMusic('boss');
    s.projectiles = [];
    s.swordSlashes = [];
    s.blobs = [];
    s.portalOpen = false;
    s.cameraX = 0;
    s.cameraY = 0;
    s.cameraZoom = 1;
    s.targetZoom = 1;
    s.cameraFocusOverride = null;
    s.player.vx = 0;
    s.player.vy = 0;
    s.player.invulnTimer = 0;
    s.player.hearts = 6;
    s.player.maxHearts = 6;

    if (checkpointScene === 'forgotten') {
      s.scene = 'forgotten';
      s.chapter = 4;
      s.player.x = 95;
      s.player.y = GROUND_Y - 47;
      s.player.hasSword = false;
      s.player.hasDiamondSword = false;
      s.player.hasGoldenKey = false;
      s.swordPickup = { active: true, x: 235, y: GROUND_Y - 26 };
      s.keyPickup = { active: false, x: 560, y: GROUND_Y - 26 };
      s.cage = { x: 560, y: 115, targetY: 115, lowered: false, unlocked: false };
      s.wallButton = { x: 1060, y: GROUND_Y - 68, pressed: false };
      s.crystals = [];
      s.boss = createBoss('dreadwing');
      setScene('forgotten');
      setChapter(4);
      setHasSword(false);
      setHasDiamondSword(false);
      setHasGoldenKey(false);
      setActiveCrystalsHud(0);
    } else if (checkpointScene === 'boss') {
      s.scene = 'boss';
      s.chapter = 6;
      s.player.x = 120;
      s.player.y = GROUND_Y - 47;
      s.player.hasSword = true;
      s.player.hasDiamondSword = true;
      s.bossBlobsSpawned = false;
      s.crystals = [
        { active: true, x: 145, y: 175, hp: 6, maxHp: 6, hitFlash: 0, healTimer: 0 },
        { active: true, x: 975, y: 175, hp: 6, maxHp: 6, hitFlash: 0, healTimer: 0 },
      ];
      s.boss = createBoss('thornfiend');
      setScene('boss');
      setChapter(6);
      setHasSword(true);
      setHasDiamondSword(true);
      setHasGoldenBerry(false);
      setActiveCrystalsHud(2);
    }

    setHearts(6);
    setMaxHearts(6);
    setBossHud({ ...s.boss });
    setHudVisible(true);
    s.phase = 'playing';
    setPhase('playing');
  }, [checkpointScene]);

  const handleInteract = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== 'playing') return;

    // 1. Critters (Fox & Rabbit mean banter!)
    if (s.scene === 'meadow' || s.scene === 'cherry') {
      for (const cr of s.critters) {
        if (Math.hypot(s.player.x + 13 - cr.x, s.player.y + 30 - cr.y) < 62) {
          const line = cr.quotes[cr.quoteIndex % cr.quotes.length];
          cr.quoteIndex += 1;
          soundEngine.playSfx('critter');
          startDialogue(
            [{ speaker: cr.kind === 'fox' ? 'Fox' : 'Rabbit', text: line }],
            () => {
              stateRef.current.phase = 'playing';
              setPhase('playing');
            }
          );
          return;
        }
      }
    }

    // 2. Forgotten Dimension: Wall Push Button & Cage Unlock
    if (s.scene === 'forgotten') {
      const distBtn = Math.hypot(s.player.x + 13 - s.wallButton.x, s.player.y + 24 - s.wallButton.y);
      if (distBtn < 68 && !s.wallButton.pressed) {
        if (!s.boss.defeated && s.boss.active) {
          startDialogue([{ speaker: 'Narrator', text: 'Defeat Malakor first before pressing the release button!' }], () => {
            stateRef.current.phase = 'playing';
            setPhase('playing');
          });
          return;
        }
        s.wallButton.pressed = true;
        s.cage.lowered = true;
        s.cage.targetY = GROUND_Y - 36;
        s.shakeTimer = 0.45;
        soundEngine.playSfx('button');
        soundEngine.playSfx('shake');
        return;
      }

      const distCage = Math.hypot(s.player.x + 13 - s.cage.x, s.player.y + 24 - s.cage.y);
      if (distCage < 78 && s.cage.lowered && !s.cage.unlocked) {
        if (!s.player.hasGoldenKey) {
          startDialogue([{ speaker: 'Nickkyy', text: 'The cage is locked! Grab the Golden Key dropped by Malakor!' }], () => {
            stateRef.current.phase = 'playing';
            setPhase('playing');
          });
          return;
        }
        s.cage.unlocked = true;
        s.nickkyy.visible = true;
        s.nickkyy.x = s.cage.x - 13;
        s.nickkyy.y = GROUND_Y - 47;
        s.nickkyy.kidnapOffsetY = 0;
        s.nickkyy.emote = 'heart';
        soundEngine.playSfx('heart');
        spawnParticles(s.cage.x, GROUND_Y - 30, 16, 'heart', ['#ff6b9d', '#ffe58f']);

        s.portalOpen = true;
        s.portalColor = 'pink';
        s.portalX = 960;
        s.portalY = GROUND_Y - 48;

        startDialogue(RESCUE_DIALOGUE, () => {
          stateRef.current.phase = 'playing';
          setPhase('playing');
        });
        return;
      }
    }

    // 3. Portal Interactions
    if (s.portalOpen) {
      const distPortal = Math.hypot(s.player.x + s.player.w / 2 - s.portalX, s.player.y + s.player.h / 2 - s.portalY);
      if (distPortal < 78) {
        if (s.scene === 'meadow' && s.chapter === 3) {
          runBlackFadeTransition(() => {
            s.scene = 'forgotten';
            s.chapter = 4;
            s.portalOpen = false;
            s.player.x = 95;
            s.player.y = GROUND_Y - 47;
            s.player.vx = 0;
            s.player.vy = 0;
            s.cameraX = 0;
            s.projectiles = [];
            s.nickkyy.kidnapOffsetY = 0;
            s.swordPickup = { active: true, x: 235, y: GROUND_Y - 26 };
            s.keyPickup = { active: false, x: 560, y: GROUND_Y - 26 };
            s.cage = { x: 560, y: 115, targetY: 115, lowered: false, unlocked: false };
            s.wallButton = { x: 1060, y: GROUND_Y - 68, pressed: false };
            s.boss = createBoss('dreadwing');
            s.cameraFocusOverride = { x: 0, y: -120, zoom: 1.25 };

            setScene('forgotten');
            setChapter(4);
            setCheckpointScene('forgotten');
            setBossHud({ ...s.boss });
            soundEngine.playMusic('boss');

            window.setTimeout(() => {
              s.cameraFocusOverride = null;
              startDialogue(FORGOTTEN_INTRO_DIALOGUE, () => {
                stateRef.current.phase = 'playing';
                setPhase('playing');
              });
            }, 1350);
          });
          return;
        } else if (s.scene === 'forgotten' && s.cage.unlocked) {
          // Enter the separate Cherry Blossom Biome!
          runBlackFadeTransition(() => {
            s.scene = 'cherry';
            s.chapter = 5;
            s.portalOpen = false;
            s.portalColor = 'pink';
            s.nickkyy.visible = true;
            s.nickkyy.x = 240;
            s.nickkyy.y = GROUND_Y - 47;
            s.nickkyy.kidnapOffsetY = 0;
            s.player.x = 150;
            s.player.y = GROUND_Y - 47;
            s.player.vx = 0;
            s.player.vy = 0;
            s.cameraX = 0;
            s.projectiles = [];
            s.blobs = createCherryBlobs();
            setScene('cherry');
            setChapter(5);
            soundEngine.playMusic('meadow');

            beginDropoff(10, false, () => {
              startDialogue(PAGE_2_DIALOGUE, () => {
                stateRef.current.berriesCollected = 0;
                stateRef.current.phase = 'playing';
                setBerriesCollected(0);
                setPhase('playing');
              });
            });
          });
          return;
        } else if (s.scene === 'cherry' && s.chapter === 5) {
          runBlackFadeTransition(() => {
            s.scene = 'boss';
            s.chapter = 6;
            s.portalOpen = false;
            s.portalX = 105;
            s.portalY = GROUND_Y - 48;
            s.player.x = 120;
            s.player.y = GROUND_Y - 47;
            s.player.vx = 0;
            s.player.vy = 0;
            s.cameraX = 0;
            s.projectiles = [];
            s.blobs = [];
            s.bossBlobsSpawned = false;
            s.crystals = [
              { active: true, x: 145, y: 175, hp: 6, maxHp: 6, hitFlash: 0, healTimer: 0 },
              { active: true, x: 975, y: 175, hp: 6, maxHp: 6, hitFlash: 0, healTimer: 0 },
            ];
            s.boss = createBoss('thornfiend');

            setScene('boss');
            setChapter(6);
            setCheckpointScene('boss');
            setActiveCrystalsHud(2);
            setBossHud({ ...s.boss });
            soundEngine.playMusic('boss');

            startDialogue(FINAL_BOSS_INTRO_DIALOGUE, () => {
              stateRef.current.phase = 'playing';
              setPhase('playing');
            });
          });
          return;
        } else if (s.scene === 'boss' && s.hasGoldenBerry) {
          runBlackFadeTransition(() => {
            s.scene = 'meadow';
            s.chapter = 7;
            s.portalOpen = false;
            s.nickkyy.visible = true;
            s.nickkyy.x = 775;
            s.nickkyy.y = GROUND_Y - 47;
            s.nickkyy.kidnapOffsetY = 0;
            s.player.x = 640;
            s.player.y = GROUND_Y - 47;
            s.player.vx = 0;
            s.player.vy = 0;
            s.projectiles = [];
            setScene('meadow');
            setChapter(7);
            soundEngine.playMusic('meadow');
            stateRef.current.phase = 'playing';
            setPhase('playing');
          });
          return;
        }
      }
    }

    // 4. Nickkyy interaction
    if ((s.scene === 'meadow' || s.scene === 'cherry') && s.nickkyy.visible) {
      const distNick = Math.abs(s.player.x + s.player.w / 2 - (s.nickkyy.x + s.nickkyy.w / 2));
      if (distNick < 95) {
        if (s.chapter === 1 && s.berriesCollected >= 5) {
          s.chapter = 2;
          setChapter(2);
          beginDropoff(5, false, () => {
            startDialogue(PAGE_1_DIALOGUE, () => {
              stateRef.current.chapter = 3;
              stateRef.current.gateOpen = true;
              stateRef.current.berriesCollected = 0;
              stateRef.current.phase = 'playing';
              setChapter(3);
              setBerriesCollected(0);
              setPhase('playing');
              soundEngine.playSfx('portal');
              spawnParticles(995, GROUND_Y - 50, 18, 'sparkle', ['#ffd1e3', '#ffe58f', '#b8f2c2'], 130);
            });
          });
        } else if (s.chapter === 5 && s.berriesCollected >= 20) {
          beginDropoff(10, false, () => {
            // Phase 6: Page 3 (5 parts), THEN portal appears, THEN Phase 7 dialogue!
            startDialogue(PORTAL_OPEN_DIALOGUE, () => {
              s.portalOpen = true;
              s.portalColor = 'pink';
              s.portalX = 110;
              s.portalY = GROUND_Y - 48;
              s.diamondSwordPickup = { active: true, x: s.nickkyy.x - 46, y: GROUND_Y - 26 };
              s.shakeTimer = 0.8;
              soundEngine.playSfx('shake');
              window.setTimeout(() => soundEngine.playSfx('portal'), 300);
              spawnParticles(110, GROUND_Y - 48, 22, 'sparkle', ['#ffe58f', '#ffd1e3', '#ffffff'], 140);
              spawnParticles(s.nickkyy.x - 46, GROUND_Y - 26, 16, 'sparkle', ['#00e5ff', '#ffffff'], 110);

              startDialogue(GOLDEN_PORTAL_DIALOGUE, () => {
                stateRef.current.phase = 'playing';
                setPhase('playing');
              });
            });
          });
        } else if (s.chapter === 7 && s.hasGoldenBerry) {
          beginDropoff(1, true, () => {
            setHudVisible(false);
            stateRef.current.targetSunset = 1;
            stateRef.current.targetZoom = 1.42;
            stateRef.current.nickkyy.emote = 'heart';
            stateRef.current.player.emote = 'heart';
            soundEngine.playMusic('proposal');

            startDialogue(PROPOSAL_DIALOGUE, () => {
              stateRef.current.phase = 'proposal_choice';
              setPhase('proposal_choice');
            });
          });
        } else {
          const msg =
            s.chapter === 1
              ? `You have ${s.berriesCollected} of 5 strawberries! Keep exploring the meadow!`
              : s.chapter === 5
                ? s.portalOpen
                  ? 'The Golden Sanctuary portal is open on the left! Press [E] to enter!'
                  : `You have ${s.berriesCollected} of 20 strawberries! Watch out for spikes and blobs!`
                : "I'm cheering for you, {{PLAYER_NAME}}!";
          startDialogue([{ speaker: 'Nickkyy', text: msg, emote: 'happy' }], () => {
            stateRef.current.phase = 'playing';
            setPhase('playing');
          });
        }
      }
    }
  }, [beginDropoff, runBlackFadeTransition, spawnParticles, startDialogue]);

  // Left-click: Sword Swing (melee hit on nearby Boss or Blob enemies!)
  const swingSword = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== 'playing' || !s.player.hasSword) return;
    if (s.player.shootCooldown > 0) return;

    s.player.shootCooldown = 0.24;
    s.player.swordSwingTimer = 0.22;
    const cx = s.player.x + s.player.w / 2 + s.player.facing * 28;
    const cy = s.player.y + 22;
    soundEngine.playSfx('sword');
    s.swordSlashes.push({ x: cx, y: cy, facing: s.player.facing, timer: 0.18, duration: 0.18 });

    // Hit Healing Crystals in Final Boss Arena (SWORD ONLY!)
    const swordDmg = s.player.hasDiamondSword ? 2.5 : 2;
    if (s.scene === 'boss') {
      for (const cr of s.crystals) {
        if (!cr.active) continue;
        if (Math.abs(cx - cr.x) < 58 && Math.abs(cy - cr.y) < 58) {
          cr.hp = Math.max(0, cr.hp - 1);
          cr.hitFlash = 0.18;
          soundEngine.playSfx('bossHit');
          spawnParticles(cr.x, cr.y, 10, 'sparkle', ['#5ce1e6', '#ffffff'], 120);
          if (cr.hp <= 0) {
            cr.active = false;
            s.player.maxHearts += 2;
            setMaxHearts(s.player.maxHearts);
            setActiveCrystalsHud(s.crystals.filter((c) => c.active).length);
            soundEngine.playSfx('portal');
            spawnParticles(cr.x, cr.y, 24, 'confetti', ['#5ce1e6', '#d4f7ff', '#ffe58f'], 160);
          }
        }
      }
    }

    // Hit nearby Boss (Diamond Sword deals 25% more damage!)
    if ((s.scene === 'forgotten' || s.scene === 'boss') && s.boss.active && !s.boss.defeated) {
      const b = s.boss;
      if (Math.abs(cx - (b.x + b.w / 2)) < b.w / 2 + 54 && Math.abs(cy - (b.y + b.h / 2)) < b.h / 2 + 44) {
        b.hp = Math.max(0, b.hp - swordDmg);
        b.hitFlash = 0.16;
        soundEngine.playSfx('bossHit');
        spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 10, 'sparkle', ['#9be8ff', '#ffe58f'], 120);
        if (b.hp <= 0 && !b.defeated) {
          b.defeated = true;
          b.defeatAnimTimer = 0;
          b.shockwaves = [];
          s.projectiles = [];
          soundEngine.playSfx('bossDefeat');
          if (s.scene === 'forgotten') {
            soundEngine.playMusic('meadow');
          }
        }
        setBossHud({ ...b });
      }
    }

    // Hit nearby Blob Enemies (in Cherry Biome OR Final Boss Arena)
    if (s.scene === 'cherry' || s.scene === 'boss') {
      for (const bl of s.blobs) {
        if (!bl.alive) continue;
        if (Math.abs(cx - (bl.x + bl.w / 2)) < 56 && Math.abs(cy - (bl.y + bl.h / 2)) < 44) {
          bl.hp -= swordDmg;
          bl.hitFlash = 0.16;
          soundEngine.playSfx('bossHit');
          spawnParticles(bl.x + bl.w / 2, bl.y + bl.h / 2, 8, 'sparkle', ['#ff85b3', '#ffffff'], 95);
          if (bl.hp <= 0) bl.alive = false;
        }
      }
    }
  }, [spawnParticles]);

  // F key: Cast Magic projectile!
  const castMagic = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== 'playing') return;
    if (s.player.shootCooldown > 0) return;

    s.player.shootCooldown = 0.28;
    const cx = s.player.x + s.player.w / 2 + s.player.facing * 18;
    const cy = s.player.y + 20;
    soundEngine.playSfx('shoot');
    s.projectiles.push({
      id: `mag_${Date.now()}_${Math.random()}`,
      x: cx,
      y: cy,
      vx: s.player.facing * 540,
      vy: 0,
      radius: 7,
      fromPlayer: true,
      color: '#ff85b3',
      life: 1.2,
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const wasDown = keysRef.current[e.code];
      keysRef.current[e.code] = true;

      if (!wasDown) {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') lastHorizontalRef.current = 'left';
        else if (e.code === 'ArrowRight' || e.code === 'KeyD') lastHorizontalRef.current = 'right';

        if (e.code === 'Space' || e.code === 'ArrowUp') {
          stateRef.current.player.jumpBufferTimer = 0.13;
        }
        if (e.code === 'KeyE') handleInteract();
        if (e.code === 'KeyF') castMagic();
        if (e.code === 'KeyJ' || e.code === 'KeyZ') swingSword();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
      const leftHeld = keysRef.current['ArrowLeft'] || keysRef.current['KeyA'];
      const rightHeld = keysRef.current['ArrowRight'] || keysRef.current['KeyD'];

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        if (rightHeld) lastHorizontalRef.current = 'right';
        else if (!leftHeld) lastHorizontalRef.current = null;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        if (leftHeld) lastHorizontalRef.current = 'left';
        else if (!rightHeld) lastHorizontalRef.current = null;
      }

      if (e.code === 'Space' || e.code === 'ArrowUp') {
        const p = stateRef.current.player;
        if (p.vy < -180) p.vy *= 0.52;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [castMagic, handleInteract, swingSword]);

  const regenRef = useRef({ delay: 0, tick: 0 });
  const handleStartRef = useRef(handleStartGame);
  handleStartRef.current = handleStartGame;

  // Main 60fps Loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.035, (now - lastTime) / 1000);
      lastTime = now;
      const s = stateRef.current;
      s.time += dt;

      // Update moving platforms
      const platDeltas = new Map<Platform, { dx: number; dy: number }>();
      for (const plat of [...s.meadowPlatforms, ...s.cherryPlatforms]) {
        const prevX = plat.x;
        const prevY = plat.y;
        if (plat.moveRangeX && plat.baseX !== undefined && plat.moveSpeed) {
          plat.x = plat.baseX + Math.sin(s.time * plat.moveSpeed) * plat.moveRangeX;
        }
        if (plat.moveRangeY && plat.baseY !== undefined && plat.moveSpeed) {
          plat.y = plat.baseY + Math.sin(s.time * plat.moveSpeed) * plat.moveRangeY;
        }
        if (plat.x !== prevX || plat.y !== prevY) {
          platDeltas.set(plat, { dx: plat.x - prevX, dy: plat.y - prevY });
        }
      }

      // Update Critters
      if (s.scene === 'meadow' || s.scene === 'cherry') {
        for (const cr of s.critters) {
          cr.x += cr.vx * dt;
          cr.animTimer += dt;
          if (cr.x < cr.minX) {
            cr.x = cr.minX;
            cr.vx = Math.abs(cr.vx);
            cr.facing = 1;
          } else if (cr.x > cr.maxX) {
            cr.x = cr.maxX;
            cr.vx = -Math.abs(cr.vx);
            cr.facing = -1;
          }
          cr.hopTimer -= dt;
          if (cr.kind === 'rabbit' && cr.hopTimer <= 0 && cr.onGround) {
            cr.vy = -240 - Math.random() * 90;
            cr.onGround = false;
            cr.hopTimer = 1.1 + Math.random() * 1.6;
          }
          cr.vy += 980 * dt;
          cr.y += cr.vy * dt;
          if (cr.y >= GROUND_Y - 26) {
            cr.y = GROUND_Y - 26;
            cr.vy = 0;
            cr.onGround = true;
          }
        }
      }

      // Update Blob Enemies in Cherry Blossom Biome & Final Boss Arena
      if (s.scene === 'cherry' || s.scene === 'boss') {
        for (const bl of s.blobs) {
          if (!bl.alive) continue;
          if (bl.hitFlash > 0) bl.hitFlash = Math.max(0, bl.hitFlash - dt);
          bl.x += bl.vx * dt;
          if (bl.x < bl.minX) {
            bl.x = bl.minX;
            bl.vx = Math.abs(bl.vx);
          } else if (bl.x > bl.maxX) {
            bl.x = bl.maxX;
            bl.vx = -Math.abs(bl.vx);
          }
        }
      }

      // UFO Kidnap Cutscene: sucked straight up into UFO and vanishes with particle burst!
      if (s.phase === 'kidnap_cutscene' && s.ufo.active) {
        s.ufo.timer += dt;
        if (s.ufo.timer < 0.85) {
          s.ufo.y += (210 - s.ufo.y) * Math.min(1, dt * 4.5);
        } else if (s.ufo.timer < 2.35) {
          s.nickkyy.kidnapOffsetY -= 215 * dt;
          if (s.nickkyy.y + s.nickkyy.kidnapOffsetY <= s.ufo.y + 12 && !s.ufoVanished) {
            s.ufoVanished = true;
            s.nickkyy.visible = false;
            spawnParticles(s.ufo.x, s.ufo.y + 18, 22, 'sparkle', ['#9be8ff', '#ffe58f', '#ff85b3'], 135);
          }
        } else {
          s.ufo.beamAlpha = Math.max(0, s.ufo.beamAlpha - dt * 3);
          s.ufo.y -= 360 * dt;
        }
      }

      // Cage lowering + Nickkyy running to the portal after rescue!
      if (s.scene === 'forgotten') {
        if (s.cage.lowered && s.cage.y < s.cage.targetY) {
          s.cage.y = Math.min(s.cage.targetY, s.cage.y + 180 * dt);
        }
        if (s.cage.unlocked && s.nickkyy.visible && s.phase === 'playing') {
          const targetNickX = 918;
          if (s.nickkyy.x < targetNickX) {
            s.nickkyy.facing = 1;
            s.nickkyy.x = Math.min(targetNickX, s.nickkyy.x + 215 * dt);
            s.nickkyy.happyTimer = 0.2;
          }
        }
      }

      // Smooth sunset, zoom (no sprint FOV zoom-out!) & squash-stretch
      s.sunsetProgress += (s.targetSunset - s.sunsetProgress) * Math.min(1, dt * 0.9);
      const desiredZoom = s.cameraFocusOverride ? s.cameraFocusOverride.zoom : s.targetZoom;
      s.cameraZoom += (desiredZoom - s.cameraZoom) * Math.min(1, dt * 4.5);

      s.player.squashX += (1 - s.player.squashX) * Math.min(1, dt * 14);
      s.player.squashY += (1 - s.player.squashY) * Math.min(1, dt * 14);

      if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);
      if (s.nickkyy.happyTimer > 0) s.nickkyy.happyTimer = Math.max(0, s.nickkyy.happyTimer - dt);

      // Ambient falling petals
      if ((s.scene === 'meadow' || s.scene === 'cherry') && Math.random() < (s.scene === 'cherry' ? 0.28 : 0.14)) {
        s.particles.push({
          x: s.cameraX + Math.random() * CANVAS_W,
          y: -10,
          vx: -18 + Math.random() * 14,
          vy: 28 + Math.random() * 24,
          size: 5 + Math.random() * 3,
          color: Math.random() > 0.4 ? '#f7b8d0' : '#ffdce8',
          alpha: 0.85,
          life: 0,
          maxLife: 9,
          type: 'petal',
          rotation: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 2.5,
        });
      }

      if (s.sunsetProgress > 0.25 && Math.random() < 0.18) {
        s.particles.push({
          x: 500 + Math.random() * 480,
          y: 260 + Math.random() * 240,
          vx: (Math.random() - 0.5) * 22,
          vy: -12 - Math.random() * 18,
          size: 2.5 + Math.random() * 2,
          color: '#fff494',
          alpha: 0.9,
          life: 0,
          maxLife: 2.5 + Math.random() * 2,
          type: 'firefly',
        });
      }

      if (s.phase === 'celebration' && Math.random() < 0.22) {
        spawnParticles(580 + Math.random() * 320, 220 + Math.random() * 160, 4, 'heart', ['#ff6b9d', '#ffd1e3', '#ffe58f'], 85);
      }

      for (let i = s.swordSlashes.length - 1; i >= 0; i--) {
        s.swordSlashes[i].timer -= dt;
        if (s.swordSlashes[i].timer <= 0) s.swordSlashes.splice(i, 1);
      }

      for (const db of s.droppedBerries) {
        if (db.pickedUp) continue;
        db.vy += 680 * dt;
        db.x += db.vx * dt;
        db.y += db.vy * dt;
        if (db.y >= GROUND_Y - 12) {
          db.y = GROUND_Y - 12;
          db.vy = -Math.abs(db.vy) * 0.4;
          db.vx *= 0.6;
        }
      }

      if (s.phase === 'playing') {
        const p = s.player;
        if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
        if (p.shootCooldown > 0) p.shootCooldown = Math.max(0, p.shootCooldown - dt);
        if (p.swordSwingTimer > 0) p.swordSwingTimer = Math.max(0, p.swordSwingTimer - dt);
        if (p.jumpBufferTimer > 0) p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);

        // Heart regeneration over time (5s after last hit, +0.5 heart every 4.5s)
        if (p.hearts > 0 && p.hearts < p.maxHearts) {
          if (regenRef.current.delay > 0) {
            regenRef.current.delay = Math.max(0, regenRef.current.delay - dt);
          } else {
            regenRef.current.tick += dt;
            if (regenRef.current.tick >= 4.5) {
              regenRef.current.tick = 0;
              p.hearts = Math.min(p.maxHearts, p.hearts + 0.5);
              setHearts(p.hearts);
              soundEngine.playSfx('heart');
              spawnParticles(p.x + p.w / 2, p.y, 6, 'heart', ['#ff85b3', '#ffd1e3'], 60);
            }
          }
        } else {
          regenRef.current.tick = 0;
        }
        if (p.onGround) p.coyoteTimer = 0.1;
        else if (p.coyoteTimer > 0) p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);

        const left = keysRef.current['ArrowLeft'] || keysRef.current['KeyA'];
        const right = keysRef.current['ArrowRight'] || keysRef.current['KeyD'];
        p.sprinting = !!(keysRef.current['ShiftLeft'] || keysRef.current['ShiftRight']);
        const speed = p.sprinting ? SPRINT_SPEED : WALK_SPEED;

        if (left && right) {
          if (lastHorizontalRef.current === 'left') {
            p.vx = -speed;
            p.facing = -1;
          } else {
            p.vx = speed;
            p.facing = 1;
          }
        } else if (left) {
          p.vx = -speed;
          p.facing = -1;
        } else if (right) {
          p.vx = speed;
          p.facing = 1;
        } else {
          p.vx = 0;
        }

        if (p.sprinting && Math.abs(p.vx) > 290 && Math.random() < 0.45) {
          spawnParticles(p.x + p.w / 2, p.y + p.h - 6, 2, 'sparkle', ['#ffd1e3', '#ffe58f', '#ffffff'], 55);
        }

        if (p.jumpBufferTimer > 0) {
          if (p.coyoteTimer > 0) {
            p.vy = JUMP_VEL;
            p.onGround = false;
            p.coyoteTimer = 0;
            p.jumpBufferTimer = 0;
            p.jumpsRemaining = 1;
            p.squashX = 0.82;
            p.squashY = 1.22;
            soundEngine.playSfx('jump');
            spawnParticles(p.x + p.w / 2, p.y + p.h, 5, 'dust', ['#f5e6d3', '#d4e8c8'], 55);
          } else if (p.jumpsRemaining > 0) {
            p.vy = JUMP_VEL * 0.92;
            p.jumpsRemaining = 0;
            p.jumpBufferTimer = 0;
            p.squashX = 0.84;
            p.squashY = 1.18;
            soundEngine.playSfx('jump');
            spawnParticles(p.x + p.w / 2, p.y + p.h, 8, 'sparkle', ['#ffd1e3', '#ffe58f', '#ffffff'], 75);
          }
        }

        const wasOnGround = p.onGround;
        p.vy += GRAVITY * dt;
        p.x += p.vx * dt;
        const prevBottom = p.y + p.h;
        p.y += p.vy * dt;

        if (Math.abs(p.vx) > 5 && p.onGround) p.animTimer += dt;

        const maxW =
          s.scene === 'meadow'
            ? s.gateOpen
              ? MEADOW_WIDTH
              : 992
            : s.scene === 'cherry'
              ? CHERRY_WIDTH
              : s.scene === 'forgotten'
                ? FORGOTTEN_WIDTH
                : BOSS_ARENA_WIDTH;
        if (p.x < 12) p.x = 12;
        if (p.x + p.w > maxW - 12) p.x = maxW - 12 - p.w;

        p.onGround = false;
        const activePlatforms =
          s.scene === 'meadow'
            ? s.meadowPlatforms
            : s.scene === 'cherry'
              ? s.cherryPlatforms
              : s.scene === 'forgotten'
                ? s.forgottenPlatforms
                : s.bossPlatforms;
        if (p.vy >= 0) {
          for (const plat of activePlatforms) {
            if (plat.minChapter && s.chapter < plat.minChapter) continue;
            const delta = platDeltas.get(plat);
            const downPad = delta && delta.dy > 0 ? delta.dy + 2 : 0;
            if (
              p.x + p.w > plat.x + 4 &&
              p.x < plat.x + plat.w - 4 &&
              prevBottom <= plat.y + 8 &&
              p.y + p.h >= plat.y - downPad
            ) {
              if (delta) {
                p.x = Math.max(12, Math.min(maxW - 12 - p.w, p.x + delta.dx));
              }
              p.y = plat.y - p.h;
              p.vy = 0;
              p.onGround = true;
              break;
            }
          }
        }

        if (p.y + p.h >= GROUND_Y) {
          p.y = GROUND_Y - p.h;
          p.vy = 0;
          p.onGround = true;
        }

        if (p.onGround) {
          p.jumpsRemaining = 2;
        }
        if (!wasOnGround && p.onGround) {
          p.squashX = 1.18;
          p.squashY = 0.84;
        }

        // Spikes & Blob Enemies collision (Cherry Biome + Boss Arena blobs!)
        if (s.scene === 'cherry' && p.invulnTimer <= 0) {
          for (const sp of CHERRY_SPIKES) {
            if (p.x + p.w - 4 > sp.x && p.x + 4 < sp.x + sp.w && p.y + p.h > sp.y + 4 && p.y < sp.y + sp.h) {
              p.vy = -410;
              damagePlayer(0.5);
              break;
            }
          }
        }
        if (s.scene === 'cherry' || s.scene === 'boss') {
          for (const bl of s.blobs) {
            if (!bl.alive) continue;
            const ox = p.x + p.w > bl.x + 4 && p.x < bl.x + bl.w - 4;
            const oy = p.y + p.h > bl.y + 2 && p.y < bl.y + bl.h;
            if (ox && oy) {
              if (p.vy > 30 && p.y + p.h < bl.y + 18) {
                p.vy = -440;
                bl.hp -= 2;
                soundEngine.playSfx('bossHit');
                spawnParticles(bl.x + bl.w / 2, bl.y + bl.h / 2, 8, 'sparkle', ['#ff85b3', '#ffffff'], 95);
                if (bl.hp <= 0) bl.alive = false;
              } else if (p.invulnTimer <= 0) {
                damagePlayer(0.5);
              }
            }
          }
        }

        // Diamond Sword Pickup in Cherry Blossom Meadow
        if (s.scene === 'cherry' && s.diamondSwordPickup.active) {
          if (Math.hypot(p.x + 13 - s.diamondSwordPickup.x, p.y + 24 - s.diamondSwordPickup.y) < 42) {
            s.diamondSwordPickup.active = false;
            p.hasSword = true;
            p.hasDiamondSword = true;
            setHasSword(true);
            setHasDiamondSword(true);
            soundEngine.playSfx('golden');
            spawnParticles(s.diamondSwordPickup.x, s.diamondSwordPickup.y, 20, 'sparkle', ['#00e5ff', '#ffffff', '#ffe58f'], 135);
          }
        }

        // Sword & Key Pickups
        if (s.scene === 'forgotten') {
          if (s.swordPickup.active && Math.hypot(p.x + 13 - s.swordPickup.x, p.y + 24 - s.swordPickup.y) < 38) {
            s.swordPickup.active = false;
            p.hasSword = true;
            setHasSword(true);
            soundEngine.playSfx('golden');
            spawnParticles(s.swordPickup.x, s.swordPickup.y, 16, 'sparkle', ['#9be8ff', '#ffe58f'], 120);
          }
          if (s.keyPickup.active && Math.hypot(p.x + 13 - s.keyPickup.x, p.y + 24 - s.keyPickup.y) < 38) {
            s.keyPickup.active = false;
            p.hasGoldenKey = true;
            setHasGoldenKey(true);
            soundEngine.playSfx('key');
            spawnParticles(s.keyPickup.x, s.keyPickup.y, 16, 'sparkle', ['#ffe58f', '#ffffff'], 120);
          }
        }

        // Berry collection (strictly per-scene & per-chapter!)
        for (const b of s.berries) {
          if (b.collected) continue;
          if (b.golden && s.scene !== 'boss') continue;
          if (!b.golden && b.chapter === 5 && s.scene !== 'cherry') continue;
          if (!b.golden && b.chapter !== 5 && s.scene !== 'meadow') continue;
          if (!b.golden && b.chapter !== s.chapter) continue;

          const dist = Math.hypot(p.x + p.w / 2 - b.x, p.y + p.h / 2 - b.y);
          if (dist < 30) {
            b.collected = true;
            if (b.golden) {
              s.hasGoldenBerry = true;
              setHasGoldenBerry(true);
              soundEngine.playSfx('golden');
              spawnParticles(b.x, b.y, 18, 'sparkle', ['#ffe58f', '#fff8c9', '#ffd1e3'], 130);
              s.portalOpen = true;
              s.portalX = 105;
              s.portalY = GROUND_Y - 48;
            } else {
              s.berriesCollected += 1;
              setBerriesCollected(s.berriesCollected);
              soundEngine.playSfx('collect');
              spawnParticles(b.x, b.y, 10, 'sparkle', ['#ff6b8b', '#ffd1e3', '#ffe58f'], 95);

              if (s.chapter === 3 && s.berriesCollected >= 10) {
                triggerUfoKidnapping();
              }
            }
          }
        }

        // Healing Crystals regeneration in Final Boss Arena
        if (s.scene === 'boss') {
          for (const cr of s.crystals) {
            if (!cr.active) continue;
            if (cr.hitFlash > 0) cr.hitFlash = Math.max(0, cr.hitFlash - dt);
            if (s.boss.active && !s.boss.defeated && s.boss.hp < s.boss.maxHp) {
              cr.healTimer += dt;
              if (cr.healTimer >= 1.8) {
                cr.healTimer = 0;
                s.boss.hp = Math.min(s.boss.maxHp, s.boss.hp + 1);
                setBossHud({ ...s.boss });
                spawnParticles(s.boss.x + s.boss.w / 2, s.boss.y + 20, 5, 'sparkle', ['#5ce1e6', '#ffffff'], 65);
              }
            }
          }
        }

        // Boss AI
        if ((s.scene === 'forgotten' || s.scene === 'boss') && s.boss.active) {
          const b = s.boss;
          if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);

          // Final Boss below 20% HP releases blobs on the ground AND on every platform!
          if (s.scene === 'boss' && !b.defeated && !s.bossBlobsSpawned && b.hp <= Math.ceil(b.maxHp * 0.2)) {
            s.bossBlobsSpawned = true;
            soundEngine.playSfx('shake');
            const platformBlobs = s.bossPlatforms.map((plat, idx) => ({
              id: `bb_plat_${idx}`,
              x: plat.x + plat.w / 2 - 15,
              y: plat.y - 26,
              vx: (idx % 2 === 0 ? 1 : -1) * 65,
              minX: plat.x + 4,
              maxX: plat.x + plat.w - 34,
              w: 30,
              h: 26,
              hp: 2,
              alive: true,
              hitFlash: 0,
              animTimer: 0,
            }));
            s.blobs = [
              ...platformBlobs,
              { id: 'bb_g1', x: 260, y: GROUND_Y - 26, vx: 95, minX: 60, maxX: 520, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
              { id: 'bb_g2', x: 820, y: GROUND_Y - 26, vx: -95, minX: 560, maxX: 1050, w: 30, h: 26, hp: 2, alive: true, hitFlash: 0, animTimer: 0 },
            ];
            spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 20, 'sparkle', ['#ff4d79', '#ffe58f'], 150);
          }

          if (b.defeated) {
            b.defeatAnimTimer += dt;
            if (Math.random() < 0.5) {
              spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 2, 'confetti', ['#ffd1e3', '#ffe58f', '#bae7ff', '#c9f2c7'], 150);
            }
            if (b.defeatAnimTimer >= 1.4) {
              b.active = false;
              if (s.scene === 'forgotten') {
                s.keyPickup = { active: true, x: Math.max(160, Math.min(960, b.x + b.w / 2)), y: GROUND_Y - 30 };
                soundEngine.playSfx('key');
              } else {
                s.berries.push({
                  id: 'golden_berry',
                  x: Math.max(180, Math.min(BOSS_ARENA_WIDTH - 180, b.x + b.w / 2)),
                  y: GROUND_Y - 36,
                  collected: false,
                  golden: true,
                  chapter: 6,
                  bobOffset: 0,
                });
                soundEngine.playSfx('golden');
              }
            }
          } else {
            const hpRatio = b.hp / b.maxHp;
            const aggroMult = hpRatio <= 0.35 ? 1.55 : hpRatio <= 0.65 ? 1.25 : 1.0;
            b.facing = p.x + p.w / 2 < b.x + b.w / 2 ? -1 : 1;
            b.patternTimer -= dt * aggroMult;
            if (b.telegraphTimer > 0) b.telegraphTimer = Math.max(0, b.telegraphTimer - dt);

            if (b.pattern === 'idle') {
              b.vx = Math.sin(s.time * 2.4) * 85 * aggroMult;
              if (b.kind === 'dreadwing') {
                const targetHoverY = 195 + Math.sin(s.time * 2.8) * 35;
                b.y += (targetHoverY - b.y) * Math.min(1, dt * 3);
              }
              if (b.patternTimer <= 0) {
                const patterns: BossState['pattern'][] =
                  b.kind === 'dreadwing'
                    ? ['omnibeam', 'swoop', 'barrage']
                    : ['omnibeam', 'dash', 'slam', 'barrage', 'sonicboom'];
                const next = patterns[Math.floor(Math.random() * patterns.length)];
                b.pattern = next;
                b.telegraphTimer = 0.45;
                b.patternTimer = next === 'dash' || next === 'swoop' ? 1.2 : 1.3;
              }
            } else if (b.pattern === 'sonicboom') {
              b.vx = 0;
              if (b.telegraphTimer <= 0 && b.patternTimer > 0.45 && b.patternTimer < 0.7) {
                b.patternTimer = 0.4;
                s.shakeTimer = 0.25;
                soundEngine.playSfx('shake');
                const ox = b.x + b.w / 2;
                const oy = b.y + b.h / 2;
                for (const dir of [-1, 1]) {
                  s.projectiles.push({
                    id: `sb_${Date.now()}_${dir}`,
                    x: ox + dir * 24,
                    y: oy + 10,
                    vx: dir * 420 * aggroMult,
                    vy: 0,
                    radius: 13,
                    fromPlayer: false,
                    color: '#ffe58f',
                    life: 2.5,
                  });
                }
                b.shockwaves.push({ x: ox - 20, vx: -360 * aggroMult, life: 1.8 });
                b.shockwaves.push({ x: ox + 20, vx: 360 * aggroMult, life: 1.8 });
              } else if (b.patternTimer <= 0) {
                b.pattern = 'idle';
                b.patternTimer = 0.85;
              }
            } else if (b.pattern === 'omnibeam') {
              b.vx = 0;
              if (b.telegraphTimer <= 0 && b.patternTimer > 0.45 && b.patternTimer < 0.7) {
                b.patternTimer = 0.4;
                const ox = b.x + b.w / 2;
                const oy = b.y + b.h / 2;
                const rays = b.kind === 'thornfiend' ? (hpRatio <= 0.4 ? 14 : 10) : 8;
                for (let k = 0; k < rays; k++) {
                  const angle = (k / rays) * Math.PI * 2 + s.time;
                  s.projectiles.push({
                    id: `omni_${Date.now()}_${k}`,
                    x: ox,
                    y: oy,
                    vx: Math.cos(angle) * 265 * aggroMult,
                    vy: Math.sin(angle) * 265 * aggroMult,
                    radius: 7,
                    fromPlayer: false,
                    color: b.kind === 'dreadwing' ? '#c77dff' : '#ff4d79',
                    life: 3.2,
                  });
                }
              } else if (b.patternTimer <= 0) {
                b.pattern = 'idle';
                b.patternTimer = 0.9;
              }
            } else if (b.pattern === 'barrage') {
              b.vx = 0;
              if (b.telegraphTimer <= 0 && b.patternTimer > 0.45 && b.patternTimer < 0.7) {
                b.patternTimer = 0.4;
                const ox = b.x + b.w / 2;
                const oy = b.y + b.h / 2;
                const baseAngle = Math.atan2(p.y + p.h / 2 - oy, p.x + p.w / 2 - ox);
                const spread = b.kind === 'thornfiend' && hpRatio <= 0.5 ? 3 : 2;
                for (let k = -spread; k <= spread; k++) {
                  const a = baseAngle + k * 0.2;
                  s.projectiles.push({
                    id: `bar_${Date.now()}_${k}`,
                    x: ox,
                    y: oy,
                    vx: Math.cos(a) * 305 * aggroMult,
                    vy: Math.sin(a) * 305 * aggroMult,
                    radius: 7,
                    fromPlayer: false,
                    color: '#ff5d8f',
                    life: 3,
                  });
                }
              } else if (b.patternTimer <= 0) {
                b.pattern = 'idle';
                b.patternTimer = 0.85;
              }
            } else if (b.pattern === 'dash' || b.pattern === 'swoop') {
              if (b.telegraphTimer > 0) {
                b.vx = 0;
              } else {
                b.vx = b.facing * 450 * aggroMult;
                if (b.kind === 'dreadwing') {
                  b.y += (390 - b.y) * Math.min(1, dt * 4);
                }
              }
              if (b.patternTimer <= 0) {
                b.pattern = 'idle';
                b.patternTimer = 0.9;
              }
            } else if (b.pattern === 'slam') {
              if (b.telegraphTimer > 0 && b.onGround) {
                b.vy = -650;
                b.onGround = false;
                b.vx = b.facing * 160;
              }
              if (b.patternTimer <= 0 && b.onGround) {
                b.pattern = 'idle';
                b.patternTimer = 0.9;
              }
            }

            if (b.kind === 'thornfiend') {
              // Boss climbs platforms too! Jump up when player is above him
              if (b.onGround && p.y + p.h < b.y + 24 && Math.random() < 0.03) {
                b.vy = -610;
                b.onGround = false;
              }
              const wasBossOnGround = b.onGround;
              const prevBossBottom = b.y + b.h;
              b.vy += GRAVITY * dt;
              b.y += b.vy * dt;

              b.onGround = false;
              if (b.vy >= 0) {
                for (const plat of s.bossPlatforms) {
                  if (
                    b.x + b.w > plat.x + 8 &&
                    b.x < plat.x + plat.w - 8 &&
                    prevBossBottom <= plat.y + 10 &&
                    b.y + b.h >= plat.y
                  ) {
                    b.y = plat.y - b.h;
                    b.vy = 0;
                    b.onGround = true;
                    break;
                  }
                }
              }

              if (b.y + b.h >= GROUND_Y) {
                if (!wasBossOnGround && b.pattern === 'slam') {
                  s.shakeTimer = 0.28;
                  soundEngine.playSfx('shake');
                  b.shockwaves.push({ x: b.x + b.w / 2 - 20, vx: -300, life: 1.7 });
                  b.shockwaves.push({ x: b.x + b.w / 2 + 20, vx: 300, life: 1.7 });
                  b.pattern = 'idle';
                  b.patternTimer = 0.8;
                }
                b.y = GROUND_Y - b.h;
                b.vy = 0;
                b.onGround = true;
              }
            }

            b.x += b.vx * dt;
            if (b.x < 40) b.x = 40;
            if (b.x + b.w > BOSS_ARENA_WIDTH - 40) b.x = BOSS_ARENA_WIDTH - 40 - b.w;

            for (let i = b.shockwaves.length - 1; i >= 0; i--) {
              const sw = b.shockwaves[i];
              sw.x += sw.vx * dt;
              sw.life -= dt;
              if (p.invulnTimer <= 0 && Math.abs(p.x + p.w / 2 - sw.x) < 22 && p.y + p.h > GROUND_Y - 26) {
                damagePlayer(1);
              }
              if (sw.life <= 0 || sw.x < 0 || sw.x > BOSS_ARENA_WIDTH) b.shockwaves.splice(i, 1);
            }

            const overlapX = p.x + p.w > b.x + 10 && p.x < b.x + b.w - 10;
            const overlapY = p.y + p.h > b.y + 8 && p.y < b.y + b.h - 8;
            if (overlapX && overlapY) {
              if (p.vy > 40 && p.y + p.h < b.y + 42) {
                p.vy = -510;
                damageBoss(2);
              } else if (p.invulnTimer <= 0) {
                damagePlayer(1);
              }
            }
          }
        }

        // Projectiles (Magic bolts hit Boss AND Blob Enemies!)
        for (let i = s.projectiles.length - 1; i >= 0; i--) {
          const pr = s.projectiles[i];
          pr.x += pr.vx * dt;
          pr.y += pr.vy * dt;
          pr.life -= dt;

          const worldMaxW = s.scene === 'cherry' ? CHERRY_WIDTH : BOSS_ARENA_WIDTH;
          let remove = pr.life <= 0 || pr.x < 0 || pr.x > worldMaxW || pr.y < 0 || pr.y > GROUND_Y;
          if (!remove && pr.fromPlayer) {
            if ((s.scene === 'forgotten' || s.scene === 'boss') && s.boss.active && !s.boss.defeated) {
              const b = s.boss;
              if (pr.x > b.x && pr.x < b.x + b.w && pr.y > b.y && pr.y < b.y + b.h) {
                damageBoss(1);
                remove = true;
              }
            } else if (s.scene === 'cherry' || s.scene === 'boss') {
              for (const bl of s.blobs) {
                if (!bl.alive) continue;
                if (pr.x > bl.x && pr.x < bl.x + bl.w && pr.y > bl.y && pr.y < bl.y + bl.h) {
                  bl.hp -= 1;
                  bl.hitFlash = 0.14;
                  soundEngine.playSfx('bossHit');
                  spawnParticles(bl.x + bl.w / 2, bl.y + bl.h / 2, 6, 'sparkle', ['#ff85b3', '#ffffff'], 80);
                  if (bl.hp <= 0) bl.alive = false;
                  remove = true;
                  break;
                }
              }
            }
          } else if (!remove && !pr.fromPlayer && p.invulnTimer <= 0) {
            if (pr.x > p.x && pr.x < p.x + p.w && pr.y > p.y && pr.y < p.y + p.h) {
              // Small magic orbs deal 25% of one heart (0.25) so 4 hits = 1 heart!
              damagePlayer(0.25);
              remove = true;
            }
          }
          if (remove) s.projectiles.splice(i, 1);
        }
      }

      function damageBoss(amount: number) {
        const b = s.boss;
        b.hp = Math.max(0, b.hp - amount);
        b.hitFlash = 0.16;
        soundEngine.playSfx('bossHit');
        spawnParticles(b.x + b.w / 2, b.y + b.h / 2, 8, 'sparkle', ['#ffe58f', '#ff85b3'], 110);
        if (b.hp <= 0 && !b.defeated) {
          b.defeated = true;
          b.defeatAnimTimer = 0;
          b.shockwaves = [];
          s.projectiles = [];
          soundEngine.playSfx('bossDefeat');
          if (s.scene === 'forgotten') {
            soundEngine.playMusic('meadow');
          }
        }
        setBossHud({ ...b });
      }

      function damagePlayer(amount: number) {
        const p = s.player;
        p.invulnTimer = 1.1;
        p.hearts = Math.max(0, p.hearts - amount);
        regenRef.current.delay = 5.0;
        regenRef.current.tick = 0;
        soundEngine.playSfx('hurt');
        spawnParticles(p.x + p.w / 2, p.y + p.h / 2, 8, 'dust', ['#ff85a2', '#ffffff'], 90);
        setHearts(p.hearts);
        if (p.hearts <= 0) {
          s.phase = 'gameover';
          setPhase('gameover');
        }
      }

      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.life += dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        if (pt.type === 'petal') pt.x += Math.sin(s.time * 2 + i) * 14 * dt;
        if (pt.rotation !== undefined && pt.rotSpeed !== undefined) pt.rotation += pt.rotSpeed * dt;
        pt.alpha = Math.max(0, 1 - pt.life / pt.maxLife);
        if (pt.life >= pt.maxLife || pt.y > CANVAS_H + 20) s.particles.splice(i, 1);
      }

      const effectiveZoom = s.cameraZoom * (isTouchRef.current && s.targetZoom <= 1.05 ? 1.25 : 1);

      // Camera Follow
      if (s.cameraFocusOverride) {
        s.cameraX += (s.cameraFocusOverride.x - s.cameraX) * Math.min(1, dt * 4);
        s.cameraY += (s.cameraFocusOverride.y - s.cameraY) * Math.min(1, dt * 4);
      } else if (effectiveZoom > 1.01) {
        const worldW =
          s.scene === 'cherry'
            ? CHERRY_WIDTH
            : s.scene === 'forgotten'
              ? FORGOTTEN_WIDTH
              : s.scene === 'boss'
                ? BOSS_ARENA_WIDTH
                : MEADOW_WIDTH;
        const halfWPad = (CANVAS_W / 2) * (1 - 1 / effectiveZoom);
        const minCamX = -halfWPad;
        const maxCamX = worldW - CANVAS_W + halfWPad;
        const focusX =
          s.targetZoom > 1.1
            ? (s.player.x + s.nickkyy.x) / 2 - CANVAS_W / 2 + 20
            : s.player.x + s.player.w / 2 - CANVAS_W / 2;
        const clampedX = Math.max(minCamX, Math.min(maxCamX, focusX));
        s.cameraX += (clampedX - s.cameraX) * Math.min(1, dt * 6);

        const halfHPad = (CANVAS_H / 2) * (1 - 1 / effectiveZoom);
        const minCamY = -halfHPad;
        const maxCamY = halfHPad;
        const rawTargetCamY =
          s.targetZoom > 1.1 ? 68 : s.player.y + s.player.h / 2 - CANVAS_H * 0.58;
        const clampedY = Math.max(minCamY, Math.min(maxCamY, rawTargetCamY));
        s.cameraY += (clampedY - s.cameraY) * Math.min(1, dt * (s.targetZoom > 1.1 ? 1.4 : 5));
      } else if (s.scene === 'meadow' || s.scene === 'cherry') {
        const worldW = s.scene === 'cherry' ? CHERRY_WIDTH : MEADOW_WIDTH;
        const focusX =
          s.targetZoom > 1.1
            ? (s.player.x + s.nickkyy.x) / 2 - CANVAS_W / 2 + 20
            : s.player.x - CANVAS_W * 0.42;
        const clamped = Math.max(0, Math.min(worldW - CANVAS_W, focusX));
        s.cameraX += (clamped - s.cameraX) * Math.min(1, dt * 6);
        const targetCamY = s.targetZoom > 1.1 ? 68 : 0;
        s.cameraY += (targetCamY - s.cameraY) * Math.min(1, dt * 1.4);
      } else {
        s.cameraX = 0;
        s.cameraY = 0;
      }

      // Prompts
      let nickkyyPrompt: string | null = null;
      let portalPrompt = false;
      let critterPrompt: { x: number; y: number } | null = null;
      let buttonPrompt = false;
      let cagePrompt = false;

      if (s.phase === 'playing') {
        if (s.scene === 'meadow' || s.scene === 'cherry') {
          if (s.nickkyy.visible) {
            const distNick = Math.abs(s.player.x + s.player.w / 2 - (s.nickkyy.x + s.nickkyy.w / 2));
            if (distNick < 95) {
              if (
                (s.chapter === 1 && s.berriesCollected >= 5) ||
                (s.chapter === 5 && s.berriesCollected >= 20) ||
                (s.chapter === 7 && s.hasGoldenBerry)
              ) {
                nickkyyPrompt = '[E] ♥';
              } else {
                nickkyyPrompt = '[E] ...';
              }
            }
          }
          for (const cr of s.critters) {
            if (Math.hypot(s.player.x + 13 - cr.x, s.player.y + 30 - cr.y) < 62) {
              critterPrompt = { x: cr.x, y: cr.y };
              break;
            }
          }
        }
        if (s.scene === 'forgotten') {
          if (!s.wallButton.pressed && Math.hypot(s.player.x + 13 - s.wallButton.x, s.player.y + 24 - s.wallButton.y) < 68) {
            buttonPrompt = true;
          }
          if (s.cage.lowered && !s.cage.unlocked && Math.hypot(s.player.x + 13 - s.cage.x, s.player.y + 24 - s.cage.y) < 78) {
            cagePrompt = true;
          }
        }
        if (s.portalOpen && Math.hypot(s.player.x + s.player.w / 2 - s.portalX, s.player.y + s.player.h / 2 - s.portalY) < 78) {
          portalPrompt = true;
        }
      }

      // Strictly filter berries for current scene & chapter so none leak!
      const visibleBerries = s.berries.filter((b) => {
        if (b.collected) return false;
        if (b.golden) return s.scene === 'boss';
        if (s.scene === 'meadow') return b.chapter === s.chapter && (b.chapter === 1 || b.chapter === 3);
        if (s.scene === 'cherry') return b.chapter === 5;
        return false;
      });

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.setTransform(1.5, 0, 0, 1.5, 0, 0);
        const shakeX = s.shakeTimer > 0 ? (Math.random() - 0.5) * 10 : 0;
        const shakeY = s.shakeTimer > 0 ? (Math.random() - 0.5) * 8 : 0;

        renderGame({
          ctx,
          time: s.time,
          scene: s.scene,
          chapter: s.chapter,
          cameraX: s.cameraX,
          cameraY: s.cameraY,
          cameraZoom: effectiveZoom,
          shakeX,
          shakeY,
          sunsetProgress: s.sunsetProgress,
          portalOpen: s.portalOpen,
          portalX: s.portalX,
          portalY: s.portalY,
          portalColor: s.portalColor,
          gateOpen: s.gateOpen,
          platforms:
            s.scene === 'meadow'
              ? s.meadowPlatforms
              : s.scene === 'cherry'
                ? s.cherryPlatforms
                : s.scene === 'forgotten'
                  ? s.forgottenPlatforms
                  : s.bossPlatforms,
          spikes: s.scene === 'cherry' ? CHERRY_SPIKES : [],
          berries: visibleBerries,
          droppedBerries: s.droppedBerries,
          butterflies: s.butterflies,
          critters: s.critters,
          blobs: s.blobs,
          particles: s.particles,
          projectiles: s.projectiles,
          swordSlashes: s.swordSlashes,
          player: s.player,
          playerName: playerNameRef.current.trim() || 'You',
          nickkyy: s.nickkyy,
          boss: s.boss,
          crystals: s.crystals,
          ufo: s.ufo,
          cage: s.cage,
          swordPickup: s.swordPickup,
          diamondSwordPickup: s.diamondSwordPickup,
          keyPickup: s.keyPickup,
          wallButton: s.wallButton,
          nickkyyPrompt,
          portalPrompt,
          critterPrompt,
          buttonPrompt,
          cagePrompt,
          hideLabels: s.chapter === 7 && !hudVisible,
        });
        ctx.restore();
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [hudVisible, spawnParticles, triggerUfoKidnapping]);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  useEffect(() => {
    const mq = window.matchMedia('(pointer: coarse)');
    const updateTouch = () => {
      setIsTouchDevice(mq.matches || ('ontouchstart' in window && window.innerWidth <= 1024));
    };
    updateTouch();
    mq.addEventListener?.('change', updateTouch);
    window.addEventListener('resize', updateTouch);
    return () => {
      mq.removeEventListener?.('change', updateTouch);
      window.removeEventListener('resize', updateTouch);
    };
  }, []);

  useEffect(() => {
    const updateViewport = () => {
      const vv = window.visualViewport;
      setViewportSize({
        w: Math.round(vv?.width ?? window.innerWidth),
        h: Math.round(vv?.height ?? window.innerHeight),
      });
    };
    updateViewport();
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    window.visualViewport?.addEventListener('resize', updateViewport);
    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
      window.visualViewport?.removeEventListener('resize', updateViewport);
    };
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      const doc = document as Document & { webkitFullscreenElement?: Element | null };
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    soundEngine.unlock();
    const doc = document as Document & {
      webkitFullscreenElement?: Element | null;
      webkitExitFullscreen?: () => Promise<void> | void;
    };
    const el = (rootContainerRef.current || document.documentElement) as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };

    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
        setIsFullscreen(false);
      } else {
        if (el.requestFullscreen) {
          await el.requestFullscreen();
          try {
            await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> })?.lock?.('landscape');
          } catch {
            // Orientation lock is optional and not supported on all browsers
          }
          setIsFullscreen(true);
        } else if (el.webkitRequestFullscreen) {
          await el.webkitRequestFullscreen();
          setIsFullscreen(true);
        } else {
          setIsFullscreen((prev) => !prev);
        }
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  }, []);

  const handleDialogueComplete = () => {
    const cb = stateRef.current.dialogueCallback;
    stateRef.current.dialogueCallback = null;
    setDialogueLines([]);
    if (cb) cb();
  };

  const handleDialogueLineChange = useCallback((line: DialogueLine) => {
    if (line.speaker === 'Nickkyy' && line.emote) {
      stateRef.current.nickkyy.emote =
        line.emote === 'heart'
          ? 'heart'
          : line.emote === 'blush'
            ? 'blush'
            : line.emote === 'scared'
              ? 'scared'
              : 'happy';
    }
  }, []);

  const handleAcceptProposal = () => {
    soundEngine.playSfx('heart');
    stateRef.current.phase = 'celebration';
    setPhase('celebration');
  };

  const boxW = Math.max(240, Math.floor(Math.min(viewportSize.w, (viewportSize.h * 16) / 9)));
  const boxH = Math.max(135, Math.floor(Math.min(viewportSize.h, (viewportSize.w * 9) / 16)));

  return (
    <div
      ref={rootContainerRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#241926',
        overflow: 'hidden',
        touchAction: 'none',
      }}
    >
      <div
        style={
          {
            position: 'relative',
            width: `${boxW}px`,
            height: `${boxH}px`,
            '--u': `${boxW / 100}px`,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.65)',
            overflow: 'hidden',
          } as React.CSSProperties
        }
      >
        <canvas
          ref={canvasRef}
          width={Math.round(CANVAS_W * 1.5)}
          height={Math.round(CANVAS_H * 1.5)}
          onMouseDown={(e) => {
            if (!isTouchDevice && e.button === 0) swingSword();
          }}
          style={{ width: '100%', height: '100%', display: 'block' }}
        />

        {phase !== 'title' && (
          <HudOverlay
            visible={hudVisible}
            chapter={chapter}
            scene={scene}
            berriesCollected={berriesCollected}
            berryTarget={CHAPTERS[chapter].targetBerries}
            hasGoldenBerry={hasGoldenBerry}
            hasSword={hasSword}
            hasDiamondSword={hasDiamondSword}
            hasGoldenKey={hasGoldenKey}
            hearts={hearts}
            maxHearts={maxHearts}
            boss={bossHud}
            activeCrystals={activeCrystalsHud}
            muted={muted}
            onToggleMute={handleToggleMute}
            isTouchDevice={isTouchDevice}
            isFullscreen={isFullscreen}
            onToggleFullscreen={handleToggleFullscreen}
          />
        )}

        {isTouchDevice && phase === 'playing' && (
          <MobileControls
            hasSword={hasSword || hasDiamondSword}
            onMoveLeftStart={() => {
              keysRef.current['ArrowLeft'] = true;
              lastHorizontalRef.current = 'left';
            }}
            onMoveLeftEnd={() => {
              keysRef.current['ArrowLeft'] = false;
              const rightHeld = keysRef.current['ArrowRight'] || keysRef.current['KeyD'];
              lastHorizontalRef.current = rightHeld ? 'right' : null;
            }}
            onMoveRightStart={() => {
              keysRef.current['ArrowRight'] = true;
              lastHorizontalRef.current = 'right';
            }}
            onMoveRightEnd={() => {
              keysRef.current['ArrowRight'] = false;
              const leftHeld = keysRef.current['ArrowLeft'] || keysRef.current['KeyA'];
              lastHorizontalRef.current = leftHeld ? 'left' : null;
            }}
            onSprintChange={(sprinting) => {
              keysRef.current['ShiftLeft'] = sprinting;
            }}
            onJumpStart={() => {
              stateRef.current.player.jumpBufferTimer = 0.13;
            }}
            onJumpEnd={() => {
              const p = stateRef.current.player;
              if (p.vy < -180) p.vy *= 0.52;
            }}
            onInteract={handleInteract}
            onSword={swingSword}
            onMagic={castMagic}
          />
        )}

        {/* Game Over Play Again Screen */}
        {phase === 'gameover' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(20, 10, 26, 0.78)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 60,
            }}
          >
            <div
              style={{
                backgroundColor: '#fff5dc',
                border: 'clamp(2px, calc(0.35 * var(--u)), 4px) solid #523846',
                borderRadius: '14px',
                boxShadow: '6px 6px 0px rgba(24, 12, 24, 0.7)',
                padding: 'clamp(14px, calc(2.8 * var(--u)), 32px) clamp(18px, calc(4.2 * var(--u)), 48px)',
                textAlign: 'center',
                maxWidth: '88%',
              }}
            >
              <div
                className="font-cartoon"
                style={{
                  fontSize: 'clamp(16px, calc(2.68 * var(--u)), 30px)',
                  fontWeight: 700,
                  color: '#c94c76',
                  marginBottom: 'clamp(4px, calc(0.7 * var(--u)), 8px)',
                }}
              >
                Oh no! {playerName.trim() || 'You'} fainted...
              </div>
              <p
                className="font-cartoon"
                style={{
                  fontSize: 'clamp(11px, calc(1.6 * var(--u)), 18px)',
                  color: '#5a3d4e',
                  margin: '0 0 clamp(10px, calc(1.95 * var(--u)), 22px)',
                }}
              >
                Nickkyy is still waiting for you!
              </p>
              <div style={{ display: 'flex', gap: 'clamp(8px, calc(1.25 * var(--u)), 14px)', justifyContent: 'center', flexWrap: 'wrap' }}>
                {checkpointScene && (
                  <button
                    onClick={handleLoadCheckpoint}
                    className="font-cartoon"
                    style={{
                      backgroundColor: '#ff5c8a',
                      color: '#ffffff',
                      border: 'clamp(2px, calc(0.27 * var(--u)), 3px) solid #523846',
                      borderRadius: '10px',
                      boxShadow: '4px 4px 0px #523846',
                      padding: 'clamp(7px, calc(1.07 * var(--u)), 12px) clamp(14px, calc(2.3 * var(--u)), 26px)',
                      fontSize: 'clamp(12px, calc(1.7 * var(--u)), 19px)',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    LOAD CHECKPOINT ♥
                  </button>
                )}
                <button
                  onClick={handleStartGame}
                  className="font-cartoon"
                  style={{
                    backgroundColor: checkpointScene ? '#fff5dc' : '#ff5c8a',
                    color: checkpointScene ? '#523846' : '#ffffff',
                    border: 'clamp(2px, calc(0.27 * var(--u)), 3px) solid #523846',
                    borderRadius: '10px',
                    boxShadow: '4px 4px 0px #523846',
                    padding: 'clamp(7px, calc(1.07 * var(--u)), 12px) clamp(14px, calc(2.3 * var(--u)), 26px)',
                    fontSize: 'clamp(12px, calc(1.7 * var(--u)), 19px)',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {checkpointScene ? 'NEW GAME' : 'PLAY AGAIN ♥'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Smooth Black Fade Transition */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#000000',
            opacity: fadeOpacity,
            transition: 'opacity 0.42s ease',
            pointerEvents: fadeOpacity > 0 ? 'auto' : 'none',
            zIndex: 55,
          }}
        />

        {phase === 'dialogue' && dialogueLines.length > 0 && (
          <DialogueBox
            lines={dialogueLines}
            playerName={playerName}
            onComplete={handleDialogueComplete}
            onLineChange={handleDialogueLineChange}
          />
        )}

        {phase === 'title' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(38, 22, 42, 0.45)',
              backdropFilter: 'blur(2px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 40,
            }}
          >
            <div
              className="animate-float-slow"
              style={{
                backgroundColor: '#fff5dc',
                border: 'clamp(2px, calc(0.35 * var(--u)), 4px) solid #523846',
                boxShadow: '6px 6px 0px rgba(42, 24, 40, 0.6)',
                padding: 'clamp(12px, calc(2.8 * var(--u)), 32px) clamp(16px, calc(3.9 * var(--u)), 44px)',
                textAlign: 'center',
                width: 'min(580px, 88%)',
              }}
            >
              <div
                className="font-pixel"
                style={{
                  fontSize: 'clamp(7px, calc(0.98 * var(--u)), 11px)',
                  color: '#c95477',
                  marginBottom: 'clamp(5px, calc(1.07 * var(--u)), 12px)',
                }}
              >
                🍓 A COZY PIXEL ADVENTURE 🍓
              </div>
              <h1
                className="font-pixel"
                style={{
                  fontSize: 'clamp(14px, calc(2.5 * var(--u)), 28px)',
                  color: '#3c2a36',
                  margin: '0 0 clamp(6px, calc(1.25 * var(--u)), 14px)',
                  lineHeight: 1.3,
                }}
              >
                Finding You
              </h1>
              <p
                className="font-retro"
                style={{
                  fontSize: 'clamp(13px, calc(2.14 * var(--u)), 24px)',
                  color: '#6b4c5e',
                  margin: '0 0 clamp(8px, calc(1.6 * var(--u)), 18px)',
                }}
              >
                Under the Blossom Tree • With Nickkyy
              </p>
              <div style={{ marginBottom: 'clamp(8px, calc(1.6 * var(--u)), 18px)' }}>
                <input
                  type="text"
                  maxLength={18}
                  value={playerName}
                  onChange={(e) => {
                    onPlayerNameChange(e.target.value);
                    if (e.target.value.trim()) setNameError(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleStartGame();
                  }}
                  placeholder="Enter your name..."
                  className="font-cartoon"
                  style={{
                    width: '100%',
                    maxWidth: 'clamp(180px, calc(26.8 * var(--u)), 300px)',
                    padding: 'clamp(5px, calc(0.9 * var(--u)), 10px) clamp(8px, calc(1.25 * var(--u)), 14px)',
                    fontSize: 'clamp(12px, calc(1.6 * var(--u)), 18px)',
                    fontWeight: 600,
                    textAlign: 'center',
                    color: '#3c2a36',
                    backgroundColor: '#fffdf7',
                    border: nameError ? '3px solid #e63946' : '3px solid #6b4c5e',
                    borderRadius: '8px',
                    outline: 'none',
                  }}
                />
                {nameError && (
                  <div
                    className="font-cartoon"
                    style={{
                      fontSize: 'clamp(9px, calc(1.16 * var(--u)), 13px)',
                      color: '#e63946',
                      marginTop: 'clamp(3px, calc(0.5 * var(--u)), 6px)',
                    }}
                  >
                    Please enter your name to begin!
                  </div>
                )}
              </div>
              <button
                onClick={handleStartGame}
                className="font-pixel"
                style={{
                  backgroundColor: '#e86f96',
                  color: '#fff9f2',
                  border: 'clamp(2px, calc(0.27 * var(--u)), 3px) solid #523846',
                  boxShadow: '4px 4px 0px #523846',
                  padding: 'clamp(8px, calc(1.25 * var(--u)), 14px) clamp(14px, calc(2.5 * var(--u)), 28px)',
                  fontSize: 'clamp(8px, calc(1.16 * var(--u)), 13px)',
                  cursor: 'pointer',
                }}
              >
                START JOURNEY ♥
              </button>
              {!isTouchDevice && (
                <div
                  className="font-retro"
                  style={{
                    fontSize: 'clamp(11px, calc(1.6 * var(--u)), 18px)',
                    color: '#8f6b7a',
                    marginTop: 'clamp(8px, calc(1.6 * var(--u)), 18px)',
                  }}
                >
                  Move: A/D • Sprint: Shift • Double Jump: Space (x2) • Interact: E • Sword: Click • Magic: F
                </div>
              )}
            </div>
          </div>
        )}

        {phase === 'proposal_choice' && (
          <div
            style={{
              position: 'absolute',
              bottom: 'clamp(16px, calc(3.75 * var(--u)), 42px)',
              left: '50%',
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: 'clamp(10px, calc(1.8 * var(--u)), 20px)',
              zIndex: 45,
            }}
          >
            <button
              onClick={handleAcceptProposal}
              className="font-pixel"
              style={{
                backgroundColor: '#ff6b9d',
                color: '#fff',
                border: 'clamp(2px, calc(0.27 * var(--u)), 3px) solid #523846',
                boxShadow: '4px 4px 0px #523846',
                padding: 'clamp(8px, calc(1.25 * var(--u)), 14px) clamp(14px, calc(2.5 * var(--u)), 28px)',
                fontSize: 'clamp(8px, calc(1.16 * var(--u)), 13px)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              YES! ♥
            </button>
            <button
              onClick={handleAcceptProposal}
              className="font-pixel"
              style={{
                backgroundColor: '#fff5dc',
                color: '#c94c76',
                border: 'clamp(2px, calc(0.27 * var(--u)), 3px) solid #523846',
                boxShadow: '4px 4px 0px #523846',
                padding: 'clamp(8px, calc(1.25 * var(--u)), 14px) clamp(14px, calc(2.5 * var(--u)), 28px)',
                fontSize: 'clamp(8px, calc(1.16 * var(--u)), 13px)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              ALWAYS & FOREVER! ♥
            </button>
          </div>
        )}

        {phase === 'celebration' && (
          <div
            style={{
              position: 'absolute',
              top: 'clamp(12px, calc(2.5 * var(--u)), 28px)',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: 'rgba(255, 245, 220, 0.94)',
              border: 'clamp(2px, calc(0.35 * var(--u)), 4px) solid #523846',
              boxShadow: '5px 5px 0px rgba(42, 24, 40, 0.55)',
              padding: 'clamp(10px, calc(1.6 * var(--u)), 18px) clamp(14px, calc(2.5 * var(--u)), 28px)',
              textAlign: 'center',
              width: 'min(520px, 88%)',
              zIndex: 45,
            }}
          >
            <div
              className="font-pixel"
              style={{
                fontSize: 'clamp(9px, calc(1.34 * var(--u)), 15px)',
                color: '#c94c76',
                marginBottom: 'clamp(4px, calc(0.7 * var(--u)), 8px)',
              }}
            >
              ♥ It Was Always You ♥
            </div>
            <div
              className="font-retro"
              style={{
                fontSize: 'clamp(13px, calc(1.96 * var(--u)), 22px)',
                color: '#4d3544',
                marginBottom: 'clamp(8px, calc(1.25 * var(--u)), 14px)',
              }}
            >
              {playerName.trim() || 'You'} & Nickkyy — Happily Ever After
            </div>
            <div style={{ display: 'flex', gap: 'clamp(8px, calc(1.07 * var(--u)), 12px)', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={onOpenLetterModal}
                className="font-pixel"
                style={{
                  backgroundColor: '#ffd1e3',
                  color: '#523846',
                  border: '2px solid #523846',
                  padding: 'clamp(5px, calc(0.7 * var(--u)), 8px) clamp(8px, calc(1.25 * var(--u)), 14px)',
                  fontSize: 'clamp(7px, calc(0.9 * var(--u)), 10px)',
                  cursor: 'pointer',
                }}
              >
                READ OUR LETTER
              </button>
              <button
                onClick={handleStartGame}
                className="font-pixel"
                style={{
                  backgroundColor: '#fff',
                  color: '#523846',
                  border: '2px solid #523846',
                  padding: 'clamp(5px, calc(0.7 * var(--u)), 8px) clamp(8px, calc(1.25 * var(--u)), 14px)',
                  fontSize: 'clamp(7px, calc(0.9 * var(--u)), 10px)',
                  cursor: 'pointer',
                }}
              >
                PLAY AGAIN
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

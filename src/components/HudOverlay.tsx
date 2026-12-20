import React from 'react';
import { FaCompress, FaExpand, FaHeart, FaRegHeart, FaVolumeMute, FaVolumeUp } from 'react-icons/fa';
import { GiBroadsword, GiKey, GiStrawberry } from 'react-icons/gi';
import { BossState, ChapterId, SceneType } from '../types/game';
import { CHAPTERS } from '../data/story';

interface HudOverlayProps {
  visible: boolean;
  chapter: ChapterId;
  scene: SceneType;
  berriesCollected: number;
  berryTarget: number;
  hasGoldenBerry: boolean;
  hasSword: boolean;
  hasDiamondSword: boolean;
  hasGoldenKey: boolean;
  hearts: number;
  maxHearts: number;
  boss: BossState;
  activeCrystals: number;
  muted: boolean;
  onToggleMute: () => void;
  isTouchDevice?: boolean;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const HudOverlay: React.FC<HudOverlayProps> = ({
  visible,
  chapter,
  scene,
  berriesCollected,
  berryTarget,
  hasGoldenBerry,
  hasSword,
  hasDiamondSword,
  hasGoldenKey,
  hearts,
  maxHearts,
  boss,
  muted,
  onToggleMute,
  isTouchDevice = false,
  isFullscreen = false,
  onToggleFullscreen,
}) => {
  const meta = CHAPTERS[chapter];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        transition: 'opacity 1.2s ease',
        zIndex: 20,
      }}
    >
      {/* Top-Left: Berry/Key Counter, 6-Heart Bar (25% / 50% / 75% / 100% fill), Sword */}
      <div
        style={{
          position: 'absolute',
          top: 'clamp(6px, calc(1.4 * var(--u)), 16px)',
          left: 'clamp(6px, calc(1.4 * var(--u)), 16px)',
          display: 'flex',
          alignItems: 'center',
          gap: 'clamp(6px, calc(1.3 * var(--u)), 16px)',
          backgroundColor: 'rgba(64, 46, 70, 0.9)',
          border: 'clamp(1.5px, calc(0.27 * var(--u)), 3px) solid #96c49b',
          borderRadius: 'clamp(6px, calc(0.9 * var(--u)), 10px)',
          padding: 'clamp(4px, calc(0.85 * var(--u)), 10px) clamp(8px, calc(1.5 * var(--u)), 18px)',
          boxShadow: '3px 3px 0px rgba(32, 20, 36, 0.45)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(4px, calc(0.7 * var(--u)), 8px)' }}>
          {chapter === 4 ? (
            <GiKey
              style={{ width: 'clamp(13px, calc(2.1 * var(--u)), 24px)', height: 'clamp(13px, calc(2.1 * var(--u)), 24px)' }}
              color={hasGoldenKey ? '#ffd644' : '#c9b8d9'}
            />
          ) : (
            <GiStrawberry
              style={{ width: 'clamp(13px, calc(2.1 * var(--u)), 24px)', height: 'clamp(13px, calc(2.1 * var(--u)), 24px)' }}
              color={chapter >= 6 ? '#ffd644' : '#ff5c8a'}
            />
          )}
          <span
            className="font-cartoon"
            style={{
              fontSize: 'clamp(11px, calc(1.78 * var(--u)), 20px)',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              color:
                (chapter >= 6 && hasGoldenBerry) || (chapter === 4 && hasGoldenKey)
                  ? '#ffe58f'
                  : '#fff8f0',
            }}
          >
            {chapter >= 6
              ? hasGoldenBerry
                ? '1 / 1'
                : '0 / 1'
              : chapter === 4
                ? hasGoldenKey
                  ? 'KEY'
                  : 'RESCUE'
                : `${berriesCollected} / ${berryTarget}`}
          </span>
        </div>

        {/* 6 Hearts with smooth fractional fill (25%, 50%, 75%, 100%) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(2px, calc(0.5 * var(--u)), 6px)' }}>
          {Array.from({ length: maxHearts }).map((_, i) => {
            const fill = Math.max(0, Math.min(1, hearts - i));
            const rightClip = Math.round((1 - fill) * 100);
            return (
              <div
                key={i}
                style={{
                  position: 'relative',
                  width: 'clamp(11px, calc(1.95 * var(--u)), 22px)',
                  height: 'clamp(11px, calc(1.95 * var(--u)), 22px)',
                }}
              >
                <FaRegHeart
                  color="rgba(255, 255, 255, 0.35)"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
                />
                {fill > 0 && (
                  <FaHeart
                    color="#ff4d84"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      width: '100%',
                      height: '100%',
                      clipPath: `inset(0 ${rightClip}% 0 0)`,
                      filter: 'drop-shadow(0 2px 0 #7a1c38)',
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {hasSword && (
          <div
            title={hasDiamondSword ? 'Diamond Sword (+25% Damage)' : 'Starlight Sword Equipped'}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'clamp(2px, calc(0.35 * var(--u)), 4px)',
              backgroundColor: hasDiamondSword ? 'rgba(0, 229, 255, 0.24)' : 'rgba(130, 230, 255, 0.2)',
              border: hasDiamondSword ? '2px solid #00e5ff' : '2px solid #9be8ff',
              borderRadius: '6px',
              padding: 'clamp(2px, calc(0.27 * var(--u)), 3px) clamp(4px, calc(0.7 * var(--u)), 8px)',
            }}
          >
            <GiBroadsword
              style={{ width: 'clamp(11px, calc(1.78 * var(--u)), 20px)', height: 'clamp(11px, calc(1.78 * var(--u)), 20px)' }}
              color={hasDiamondSword ? '#70f8ff' : '#d4f7ff'}
            />
            {hasDiamondSword && (
              <span
                className="font-cartoon"
                style={{ fontSize: 'clamp(8px, calc(1.07 * var(--u)), 12px)', color: '#70f8ff', fontWeight: 700 }}
              >
                +25%
              </span>
            )}
          </div>
        )}
      </div>

      {/* Top-Right: Crisp Current Quest & Sound / Fullscreen Toggles */}
      <div
        style={{
          position: 'absolute',
          top: 'clamp(6px, calc(1.4 * var(--u)), 16px)',
          right: 'clamp(6px, calc(1.4 * var(--u)), 16px)',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 'clamp(4px, calc(0.85 * var(--u)), 10px)',
        }}
      >
        <div
          style={{
            backgroundColor: '#fff5dc',
            border: 'clamp(1.5px, calc(0.27 * var(--u)), 3px) solid #6b4c5e',
            borderRadius: 'clamp(6px, calc(0.9 * var(--u)), 10px)',
            padding: 'clamp(4px, calc(0.7 * var(--u)), 8px) clamp(8px, calc(1.4 * var(--u)), 16px)',
            boxShadow: '3px 3px 0px rgba(42, 24, 40, 0.45)',
            textAlign: 'right',
            maxWidth: 'clamp(130px, calc(31 * var(--u)), 350px)',
          }}
        >
          <div
            className="font-cartoon"
            style={{
              fontSize: 'clamp(7px, calc(1.05 * var(--u)), 12px)',
              fontWeight: 700,
              color: '#a86b82',
              letterSpacing: '0.5px',
            }}
          >
            CURRENT QUEST
          </div>
          <div
            className="font-cartoon"
            style={{
              fontSize: 'clamp(9px, calc(1.5 * var(--u)), 17px)',
              fontWeight: 600,
              color: '#3c2a36',
              lineHeight: 1.18,
            }}
          >
            {meta.quest}
          </div>
        </div>

        <button
          onClick={onToggleMute}
          title={muted ? 'Unmute Music & SFX' : 'Mute Music & SFX'}
          style={{
            pointerEvents: 'auto',
            backgroundColor: '#fff5dc',
            border: 'clamp(1.5px, calc(0.27 * var(--u)), 3px) solid #6b4c5e',
            borderRadius: 'clamp(6px, calc(0.9 * var(--u)), 10px)',
            boxShadow: '3px 3px 0px rgba(42, 24, 40, 0.45)',
            padding: 'clamp(5px, calc(0.85 * var(--u)), 10px)',
            cursor: 'pointer',
            color: '#523846',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {muted ? (
            <FaVolumeMute style={{ width: 'clamp(12px, calc(1.78 * var(--u)), 20px)', height: 'clamp(12px, calc(1.78 * var(--u)), 20px)' }} />
          ) : (
            <FaVolumeUp style={{ width: 'clamp(12px, calc(1.78 * var(--u)), 20px)', height: 'clamp(12px, calc(1.78 * var(--u)), 20px)' }} />
          )}
        </button>

        {isTouchDevice && onToggleFullscreen && (
          <button
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
            style={{
              pointerEvents: 'auto',
              background: 'linear-gradient(145deg, #ffd6e8, #ff96c2)',
              border: 'clamp(1.5px, calc(0.27 * var(--u)), 3px) solid #d64d84',
              borderRadius: 'clamp(6px, calc(0.9 * var(--u)), 10px)',
              boxShadow: '3px 3px 0px rgba(140, 34, 82, 0.35)',
              padding: 'clamp(5px, calc(0.85 * var(--u)), 10px)',
              cursor: 'pointer',
              color: '#7a1945',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'transform 130ms cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            {isFullscreen ? (
              <FaCompress style={{ width: 'clamp(12px, calc(1.78 * var(--u)), 20px)', height: 'clamp(12px, calc(1.78 * var(--u)), 20px)' }} />
            ) : (
              <FaExpand style={{ width: 'clamp(12px, calc(1.78 * var(--u)), 20px)', height: 'clamp(12px, calc(1.78 * var(--u)), 20px)' }} />
            )}
          </button>
        )}
      </div>

      {/* Clean Boss Name + Health Bar at Top-Middle */}
      {(scene === 'forgotten' || scene === 'boss') && boss.active && !boss.defeated && (
        <div
          style={{
            position: 'absolute',
            top: 'clamp(6px, calc(1.4 * var(--u)), 16px)',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 'clamp(160px, calc(39 * var(--u)), 440px)',
            textAlign: 'center',
          }}
        >
          <div
            className="font-cartoon"
            style={{
              fontSize: 'clamp(10px, calc(1.7 * var(--u)), 19px)',
              fontWeight: 700,
              color: '#ffe58f',
              letterSpacing: '0.4px',
              textShadow: '0 2px 4px rgba(18, 8, 28, 0.95)',
              marginBottom: 'clamp(3px, calc(0.5 * var(--u)), 6px)',
            }}
          >
            {boss.name}
          </div>
          <div
            style={{
              width: '100%',
              height: 'clamp(9px, calc(1.6 * var(--u)), 18px)',
              backgroundColor: 'rgba(32, 16, 48, 0.85)',
              border: 'clamp(1.5px, calc(0.27 * var(--u)), 3px) solid #ffd1e3',
              borderRadius: '10px',
              overflow: 'hidden',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.45)',
            }}
          >
            <div
              style={{
                width: `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`,
                height: '100%',
                background:
                  boss.kind === 'dreadwing'
                    ? 'linear-gradient(90deg, #9d4edd, #ff6b9d)'
                    : 'linear-gradient(90deg, #ff3b6b, #ff9ebb, #ffd166)',
                transition: 'width 0.15s ease',
              }}
            />
          </div>
        </div>
      )}

      {/* Crisp Controls Hint (PC only) */}
      {!isTouchDevice && (
        <div
          className="font-cartoon"
          style={{
            position: 'absolute',
            bottom: '10px',
            left: '16px',
            fontSize: 'clamp(11px, calc(1.34 * var(--u)), 15px)',
            fontWeight: 600,
            color: 'rgba(255, 248, 242, 0.95)',
            textShadow: '0 2px 4px rgba(24, 12, 28, 0.9)',
          }}
        >
          {hasSword
            ? 'A/D Move • Shift Sprint • Space (x2) Double Jump • E Interact • Click: Sword • F: Magic'
            : 'A/D Move • Shift Sprint • Space (x2) Double Jump • E Interact • F: Magic'}
        </div>
      )}
    </div>
  );
};

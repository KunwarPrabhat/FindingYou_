import React, { useState } from 'react';
import {
  FaArrowUp,
  FaBolt,
  FaChevronLeft,
  FaChevronRight,
  FaHandSparkles,
  FaMagic,
} from 'react-icons/fa';
import { GiBroadsword } from 'react-icons/gi';

interface MobileControlsProps {
  hasSword: boolean;
  onMoveLeftStart: () => void;
  onMoveLeftEnd: () => void;
  onMoveRightStart: () => void;
  onMoveRightEnd: () => void;
  onSprintChange: (sprinting: boolean) => void;
  onJumpStart: () => void;
  onJumpEnd: () => void;
  onInteract: () => void;
  onSword: () => void;
  onMagic: () => void;
}

interface PinkButtonProps {
  label?: string;
  active?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'move' | 'jump' | 'sword' | 'magic' | 'interact' | 'sprint';
  onPressStart: () => void;
  onPressEnd?: () => void;
  children: React.ReactNode;
}

const PinkButton: React.FC<PinkButtonProps> = ({
  label,
  active = false,
  size = 'md',
  variant = 'move',
  onPressStart,
  onPressEnd,
  children,
}) => {
  const [pressed, setPressed] = useState(false);

  const dim =
    size === 'lg'
      ? 'clamp(38px, 6.8cqw, 78px)'
      : size === 'sm'
        ? 'clamp(28px, 4.8cqw, 56px)'
        : 'clamp(34px, 5.8cqw, 68px)';

  const isActivated = pressed || active;

  const gradients: Record<NonNullable<PinkButtonProps['variant']>, string> = {
    move: isActivated
      ? 'linear-gradient(145deg, #ff7eb3, #ff4785)'
      : 'linear-gradient(145deg, rgba(255, 224, 238, 0.92), rgba(255, 166, 203, 0.88))',
    jump: isActivated
      ? 'linear-gradient(145deg, #ff6fa8, #e83878)'
      : 'linear-gradient(145deg, rgba(255, 209, 230, 0.95), rgba(255, 126, 179, 0.92))',
    sword: isActivated
      ? 'linear-gradient(145deg, #ff85b3, #d9468f)'
      : 'linear-gradient(145deg, rgba(255, 228, 242, 0.94), rgba(244, 143, 194, 0.9))',
    magic: isActivated
      ? 'linear-gradient(145deg, #e79eff, #c95ce6)'
      : 'linear-gradient(145deg, rgba(252, 224, 255, 0.94), rgba(235, 163, 255, 0.9))',
    interact: isActivated
      ? 'linear-gradient(145deg, #ff96b8, #ff578f)'
      : 'linear-gradient(145deg, rgba(255, 236, 244, 0.94), rgba(255, 179, 211, 0.9))',
    sprint: isActivated
      ? 'linear-gradient(145deg, #ff6ba6, #e6397b)'
      : 'linear-gradient(145deg, rgba(255, 230, 241, 0.88), rgba(255, 182, 213, 0.84))',
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
    if (!pressed) {
      setPressed(true);
      onPressStart();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (pressed) {
      setPressed(false);
      onPressEnd?.();
    }
  };

  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
      className="mobile-pink-btn font-cartoon"
      style={{
        width: variant === 'sprint' ? 'clamp(58px, 9.5cqw, 108px)' : dim,
        height: variant === 'sprint' ? 'clamp(22px, 3.6cqw, 42px)' : dim,
        borderRadius: variant === 'sprint' ? '999px' : '50%',
        background: gradients[variant],
        border: isActivated
          ? 'clamp(1.5px, 0.25cqw, 3px) solid #fff7fb'
          : 'clamp(1.5px, 0.25cqw, 3px) solid rgba(255, 255, 255, 0.88)',
        boxShadow: isActivated
          ? '0 0 18px rgba(255, 105, 168, 0.85), inset 0 2px 6px rgba(255, 255, 255, 0.65)'
          : '0 4px 14px rgba(173, 44, 102, 0.35), inset 0 2px 5px rgba(255, 255, 255, 0.75)',
        color: isActivated ? '#ffffff' : '#8c2252',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1px',
        padding: 0,
        cursor: 'pointer',
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
        WebkitTapHighlightColor: 'transparent',
        transform: isActivated ? 'scale(0.88) translateY(2px)' : 'scale(1) translateY(0px)',
        transition:
          'transform 130ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 150ms ease, background 150ms ease',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {children}
      {label && variant !== 'sprint' && (
        <span
          style={{
            fontSize: 'clamp(7px, 0.95cqw, 11px)',
            fontWeight: 700,
            letterSpacing: '0.2px',
            lineHeight: 1,
            opacity: 0.92,
          }}
        >
          {label}
        </span>
      )}
    </button>
  );
};

export const MobileControls: React.FC<MobileControlsProps> = ({
  hasSword,
  onMoveLeftStart,
  onMoveLeftEnd,
  onMoveRightStart,
  onMoveRightEnd,
  onSprintChange,
  onJumpStart,
  onJumpEnd,
  onInteract,
  onSword,
  onMagic,
}) => {
  const [sprintOn, setSprintOn] = useState(false);

  const toggleSprint = () => {
    const next = !sprintOn;
    setSprintOn(next);
    onSprintChange(next);
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 25,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        paddingLeft: 'max(clamp(10px, 1.8cqw, 22px), env(safe-area-inset-left))',
        paddingRight: 'max(clamp(10px, 1.8cqw, 22px), env(safe-area-inset-right))',
        paddingBottom: 'max(clamp(10px, 1.8cqw, 22px), env(safe-area-inset-bottom))',
      }}
    >
      {/* Left Cluster: Sprint toggle + Left / Right Movement Buttons */}
      <div
        style={{
          pointerEvents: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'clamp(6px, 1cqw, 12px)',
        }}
      >
        <PinkButton variant="sprint" active={sprintOn} onPressStart={toggleSprint}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'clamp(3px, 0.45cqw, 6px)',
              fontSize: 'clamp(8px, 1.15cqw, 13px)',
              fontWeight: 700,
            }}
          >
            <FaBolt style={{ fontSize: 'clamp(8px, 1.05cqw, 12px)' }} />
            <span>{sprintOn ? 'SPRINT ON' : 'SPRINT'}</span>
          </div>
        </PinkButton>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(8px, 1.4cqw, 16px)' }}>
          <PinkButton
            label="LEFT"
            size="lg"
            variant="move"
            onPressStart={onMoveLeftStart}
            onPressEnd={onMoveLeftEnd}
          >
            <FaChevronLeft style={{ fontSize: 'clamp(13px, 2.2cqw, 25px)' }} />
          </PinkButton>
          <PinkButton
            label="RIGHT"
            size="lg"
            variant="move"
            onPressStart={onMoveRightStart}
            onPressEnd={onMoveRightEnd}
          >
            <FaChevronRight style={{ fontSize: 'clamp(13px, 2.2cqw, 25px)' }} />
          </PinkButton>
        </div>
      </div>

      {/* Right Cluster: Interact, Magic, Sword, Jump */}
      <div
        style={{
          pointerEvents: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 'clamp(6px, 1cqw, 12px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(6px, 1.1cqw, 13px)' }}>
          <PinkButton label="TALK" size="sm" variant="interact" onPressStart={onInteract}>
            <FaHandSparkles style={{ fontSize: 'clamp(11px, 1.7cqw, 19px)' }} />
          </PinkButton>
          <PinkButton label="MAGIC" size="md" variant="magic" onPressStart={onMagic}>
            <FaMagic style={{ fontSize: 'clamp(12px, 1.9cqw, 21px)' }} />
          </PinkButton>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'clamp(8px, 1.4cqw, 16px)' }}>
          {hasSword && (
            <PinkButton label="SWORD" size="md" variant="sword" onPressStart={onSword}>
              <GiBroadsword style={{ fontSize: 'clamp(14px, 2.3cqw, 27px)' }} />
            </PinkButton>
          )}
          <PinkButton
            label="JUMP"
            size="lg"
            variant="jump"
            onPressStart={onJumpStart}
            onPressEnd={onJumpEnd}
          >
            <FaArrowUp style={{ fontSize: 'clamp(14px, 2.4cqw, 27px)' }} />
          </PinkButton>
        </div>
      </div>
    </div>
  );
};

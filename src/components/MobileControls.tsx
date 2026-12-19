import React, { useRef, useState } from 'react';
import { FaArrowUp, FaHandSparkles, FaMagic } from 'react-icons/fa';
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
  label: string;
  size?: 'md' | 'lg';
  variant?: 'jump' | 'sword' | 'magic' | 'interact';
  onPressStart: () => void;
  onPressEnd?: () => void;
  children: React.ReactNode;
}

const PinkButton: React.FC<PinkButtonProps> = ({
  label,
  size = 'md',
  variant = 'jump',
  onPressStart,
  onPressEnd,
  children,
}) => {
  const [pressed, setPressed] = useState(false);

  const dim =
    size === 'lg'
      ? 'clamp(52px, 8.6cqw, 98px)'
      : 'clamp(44px, 7.2cqw, 82px)';

  const gradients: Record<NonNullable<PinkButtonProps['variant']>, string> = {
    jump: pressed
      ? 'linear-gradient(145deg, rgba(255, 111, 168, 0.78), rgba(232, 56, 120, 0.74))'
      : 'linear-gradient(145deg, rgba(255, 209, 230, 0.45), rgba(255, 126, 179, 0.38))',
    sword: pressed
      ? 'linear-gradient(145deg, rgba(255, 133, 179, 0.78), rgba(217, 70, 143, 0.74))'
      : 'linear-gradient(145deg, rgba(255, 224, 240, 0.45), rgba(244, 143, 194, 0.38))',
    magic: pressed
      ? 'linear-gradient(145deg, rgba(231, 158, 255, 0.78), rgba(201, 92, 230, 0.74))'
      : 'linear-gradient(145deg, rgba(252, 224, 255, 0.45), rgba(235, 163, 255, 0.38))',
    interact: pressed
      ? 'linear-gradient(145deg, rgba(255, 150, 184, 0.78), rgba(255, 87, 143, 0.74))'
      : 'linear-gradient(145deg, rgba(255, 236, 244, 0.45), rgba(255, 179, 211, 0.38))',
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
      className="font-cartoon"
      style={{
        width: dim,
        height: dim,
        borderRadius: '50%',
        background: gradients[variant],
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        border: pressed
          ? 'clamp(2px, 0.28cqw, 3px) solid rgba(255, 255, 255, 0.92)'
          : 'clamp(1.5px, 0.25cqw, 3px) solid rgba(255, 255, 255, 0.65)',
        boxShadow: pressed
          ? '0 0 20px rgba(255, 105, 168, 0.75), inset 0 2px 6px rgba(255, 255, 255, 0.5)'
          : '0 4px 14px rgba(173, 44, 102, 0.25), inset 0 2px 5px rgba(255, 255, 255, 0.45)',
        color: pressed ? '#ffffff' : 'rgba(130, 26, 74, 0.92)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'clamp(1px, 0.2cqw, 3px)',
        padding: 0,
        cursor: 'pointer',
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
        WebkitTapHighlightColor: 'transparent',
        transform: pressed ? 'scale(0.88) translateY(2px)' : 'scale(1) translateY(0px)',
        transition:
          'transform 130ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 150ms ease, background 150ms ease',
      }}
    >
      {children}
      <span
        style={{
          fontSize: 'clamp(8px, 1.1cqw, 13px)',
          fontWeight: 700,
          letterSpacing: '0.3px',
          lineHeight: 1,
        }}
      >
        {label}
      </span>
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
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const dirRef = useRef<'left' | 'right' | null>(null);
  const sprintRef = useRef(false);

  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [sprinting, setSprinting] = useState(false);

  const moveLeftEndRef = useRef(onMoveLeftEnd);
  const moveRightEndRef = useRef(onMoveRightEnd);
  const sprintChangeRef = useRef(onSprintChange);
  moveLeftEndRef.current = onMoveLeftEnd;
  moveRightEndRef.current = onMoveRightEnd;
  sprintChangeRef.current = onSprintChange;

  React.useEffect(() => {
    return () => {
      if (dirRef.current === 'left') moveLeftEndRef.current();
      if (dirRef.current === 'right') moveRightEndRef.current();
      if (sprintRef.current) sprintChangeRef.current(false);
      dirRef.current = null;
      sprintRef.current = false;
    };
  }, []);

  const updateJoystick = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const circleRadius = rect.width * 0.5;
    const maxKnobR = rect.width * 0.48;

    const rawDx = clientX - cx;
    const rawDy = clientY - cy;
    const rawDist = Math.hypot(rawDx, rawDy);

    let knobDx = rawDx;
    let knobDy = rawDy;
    if (rawDist > maxKnobR && rawDist > 0) {
      knobDx = (rawDx / rawDist) * maxKnobR;
      knobDy = (rawDy / rawDist) * maxKnobR;
    }

    setKnobPos({ x: knobDx, y: knobDy });

    const deadzoneX = circleRadius * 0.14;
    const radialDeadzone = circleRadius * 0.18;

    let nextDir: 'left' | 'right' | null = null;
    if (rawDist > radialDeadzone) {
      if (rawDx < -deadzoneX) nextDir = 'left';
      else if (rawDx > deadzoneX) nextDir = 'right';
    }

    if (nextDir !== dirRef.current) {
      if (dirRef.current === 'left') onMoveLeftEnd();
      if (dirRef.current === 'right') onMoveRightEnd();
      if (nextDir === 'left') onMoveLeftStart();
      if (nextDir === 'right') onMoveRightStart();
      dirRef.current = nextDir;
    }

    // Only sprint when the finger is stretched noticeably past the outer circle
    const sprintThreshold = circleRadius * 1.25;
    const nextSprint = nextDir !== null && rawDist >= sprintThreshold;
    if (nextSprint !== sprintRef.current) {
      sprintRef.current = nextSprint;
      setSprinting(nextSprint);
      onSprintChange(nextSprint);
    }
  };

  const resetJoystick = () => {
    activePointerIdRef.current = null;
    setDragging(false);
    setKnobPos({ x: 0, y: 0 });
    if (dirRef.current === 'left') onMoveLeftEnd();
    if (dirRef.current === 'right') onMoveRightEnd();
    dirRef.current = null;
    if (sprintRef.current) {
      sprintRef.current = false;
      setSprinting(false);
      onSprintChange(false);
    }
  };

  const handleJoystickDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (activePointerIdRef.current !== null) return;
    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
    setDragging(true);
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoystickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoystickUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    resetJoystick();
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
        paddingLeft: 'max(clamp(12px, 2.2cqw, 28px), env(safe-area-inset-left))',
        paddingRight: 'max(clamp(12px, 2.2cqw, 28px), env(safe-area-inset-right))',
        paddingBottom: 'max(clamp(12px, 2.2cqw, 28px), env(safe-area-inset-bottom))',
      }}
    >
      {/* Left Side: Single Large Translucent 360° Joystick */}
      <div
        ref={baseRef}
        onPointerDown={handleJoystickDown}
        onPointerMove={handleJoystickMove}
        onPointerUp={handleJoystickUp}
        onPointerCancel={handleJoystickUp}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          pointerEvents: 'auto',
          position: 'relative',
          width: 'clamp(92px, 14.5cqw, 160px)',
          height: 'clamp(92px, 14.5cqw, 160px)',
          borderRadius: '50%',
          background: sprinting
            ? 'radial-gradient(circle, rgba(255, 190, 220, 0.32), rgba(255, 92, 154, 0.36))'
            : 'radial-gradient(circle, rgba(255, 224, 238, 0.25), rgba(255, 150, 195, 0.3))',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          border: sprinting
            ? 'clamp(2px, 0.3cqw, 3px) solid rgba(255, 240, 248, 0.85)'
            : 'clamp(1.5px, 0.25cqw, 3px) solid rgba(255, 255, 255, 0.55)',
          boxShadow: sprinting
            ? '0 0 22px rgba(255, 92, 154, 0.6), inset 0 0 14px rgba(255, 255, 255, 0.35)'
            : '0 4px 16px rgba(173, 44, 102, 0.22), inset 0 0 12px rgba(255, 255, 255, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none',
          transition: 'border-color 150ms ease, box-shadow 150ms ease, background 150ms ease',
        }}
      >
        {/* 360° Translucent Joystick Knob */}
        <div
          style={{
            width: 'clamp(38px, 6cqw, 68px)',
            height: 'clamp(38px, 6cqw, 68px)',
            borderRadius: '50%',
            background: sprinting
              ? 'linear-gradient(145deg, rgba(255, 120, 175, 0.82), rgba(232, 48, 118, 0.78))'
              : 'linear-gradient(145deg, rgba(255, 230, 242, 0.68), rgba(255, 148, 194, 0.62))',
            border: 'clamp(1.5px, 0.25cqw, 3px) solid rgba(255, 255, 255, 0.85)',
            boxShadow: sprinting
              ? '0 0 18px rgba(255, 82, 148, 0.8), inset 0 2px 6px rgba(255, 255, 255, 0.6)'
              : '0 4px 12px rgba(173, 44, 102, 0.35), inset 0 2px 6px rgba(255, 255, 255, 0.6)',
            transform: `translate(${knobPos.x}px, ${knobPos.y}px) scale(${dragging ? 1.06 : 1})`,
            transition: dragging
              ? 'background 120ms ease, box-shadow 120ms ease'
              : 'transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), background 150ms ease, box-shadow 150ms ease',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Right Side: Enlarged, Spacious, Translucent Action Buttons */}
      <div
        style={{
          pointerEvents: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 'clamp(12px, 2cqw, 24px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(12px, 2cqw, 24px)' }}>
          <PinkButton label="E" size="md" variant="interact" onPressStart={onInteract}>
            <FaHandSparkles style={{ fontSize: 'clamp(14px, 2.3cqw, 26px)' }} />
          </PinkButton>
          <PinkButton label="MAGIC" size="md" variant="magic" onPressStart={onMagic}>
            <FaMagic style={{ fontSize: 'clamp(14px, 2.3cqw, 26px)' }} />
          </PinkButton>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 'clamp(14px, 2.3cqw, 26px)' }}>
          {hasSword && (
            <PinkButton label="SWORD" size="md" variant="sword" onPressStart={onSword}>
              <GiBroadsword style={{ fontSize: 'clamp(16px, 2.7cqw, 30px)' }} />
            </PinkButton>
          )}
          <PinkButton
            label="JUMP"
            size="lg"
            variant="jump"
            onPressStart={onJumpStart}
            onPressEnd={onJumpEnd}
          >
            <FaArrowUp style={{ fontSize: 'clamp(18px, 3cqw, 34px)' }} />
          </PinkButton>
        </div>
      </div>
    </div>
  );
};

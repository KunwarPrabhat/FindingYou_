import React, { useEffect, useRef, useState } from 'react';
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
  size?: 'sm' | 'md' | 'lg';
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
      ? 'clamp(64px, calc(10.5 * var(--u)), 118px)'
      : size === 'sm'
        ? 'clamp(46px, calc(7.2 * var(--u)), 82px)'
        : 'clamp(54px, calc(8.8 * var(--u)), 98px)';

  const gradients: Record<NonNullable<PinkButtonProps['variant']>, string> = {
    jump: pressed
      ? 'linear-gradient(145deg, rgba(255, 111, 168, 0.68), rgba(232, 56, 120, 0.64))'
      : 'linear-gradient(145deg, rgba(255, 214, 234, 0.26), rgba(255, 130, 184, 0.2))',
    sword: pressed
      ? 'linear-gradient(145deg, rgba(255, 133, 179, 0.68), rgba(217, 70, 143, 0.64))'
      : 'linear-gradient(145deg, rgba(255, 224, 240, 0.26), rgba(244, 143, 194, 0.2))',
    magic: pressed
      ? 'linear-gradient(145deg, rgba(231, 158, 255, 0.68), rgba(201, 92, 230, 0.64))'
      : 'linear-gradient(145deg, rgba(252, 224, 255, 0.26), rgba(235, 163, 255, 0.2))',
    interact: pressed
      ? 'linear-gradient(145deg, rgba(255, 150, 184, 0.68), rgba(255, 87, 143, 0.64))'
      : 'linear-gradient(145deg, rgba(255, 236, 244, 0.26), rgba(255, 179, 211, 0.2))',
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
        backdropFilter: 'blur(2px)',
        WebkitBackdropFilter: 'blur(2px)',
        border: pressed
          ? 'clamp(2px, calc(0.28 * var(--u)), 3px) solid rgba(255, 255, 255, 0.88)'
          : 'clamp(1.5px, calc(0.22 * var(--u)), 2.5px) solid rgba(255, 255, 255, 0.48)',
        boxShadow: pressed
          ? '0 0 20px rgba(255, 105, 168, 0.65), inset 0 2px 6px rgba(255, 255, 255, 0.4)'
          : '0 4px 12px rgba(173, 44, 102, 0.16), inset 0 2px 4px rgba(255, 255, 255, 0.25)',
        color: '#ffffff',
        textShadow: '0 1px 4px rgba(96, 18, 56, 0.75)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 'clamp(1px, calc(0.2 * var(--u)), 3px)',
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
          fontSize: size === 'sm' ? 'clamp(9px, calc(1.2 * var(--u)), 14px)' : 'clamp(9px, calc(1.25 * var(--u)), 15px)',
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
  const zoneRef = useRef<HTMLDivElement | null>(null);
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const originClientRef = useRef<{ x: number; y: number } | null>(null);
  const dirRef = useRef<'left' | 'right' | null>(null);
  const sprintRef = useRef(false);

  const [floatingOrigin, setFloatingOrigin] = useState<{ x: number; y: number } | null>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [sprinting, setSprinting] = useState(false);

  const moveLeftEndRef = useRef(onMoveLeftEnd);
  const moveRightEndRef = useRef(onMoveRightEnd);
  const sprintChangeRef = useRef(onSprintChange);
  moveLeftEndRef.current = onMoveLeftEnd;
  moveRightEndRef.current = onMoveRightEnd;
  sprintChangeRef.current = onSprintChange;

  useEffect(() => {
    return () => {
      if (dirRef.current === 'left') moveLeftEndRef.current();
      if (dirRef.current === 'right') moveRightEndRef.current();
      if (sprintRef.current) sprintChangeRef.current(false);
      dirRef.current = null;
      sprintRef.current = false;
    };
  }, []);

  const updateJoystick = (clientX: number, clientY: number) => {
    const baseEl = baseRef.current;
    const origin = originClientRef.current;
    if (!baseEl || !origin) return;

    const baseRect = baseEl.getBoundingClientRect();
    const circleRadius = baseRect.width * 0.5;
    const maxKnobR = baseRect.width * 0.48;

    const rawDx = clientX - origin.x;
    const rawDy = clientY - origin.y;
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

    // Only sprint when stretched noticeably past the outer circle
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
    originClientRef.current = null;
    setDragging(false);
    setFloatingOrigin(null);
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

  const handleZoneDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (activePointerIdRef.current !== null) return;
    const zoneEl = zoneRef.current;
    if (!zoneEl) return;

    activePointerIdRef.current = e.pointerId;
    try {
      zoneEl.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }

    const zoneRect = zoneEl.getBoundingClientRect();
    originClientRef.current = { x: e.clientX, y: e.clientY };
    setFloatingOrigin({
      x: e.clientX - zoneRect.left,
      y: e.clientY - zoneRect.top,
    });
    setDragging(true);
    updateJoystick(e.clientX, e.clientY);
  };

  const handleZoneMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const handleZoneUp = (e: React.PointerEvent<HTMLDivElement>) => {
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
      }}
    >
      {/* Left 50% (bottom to middle) Dynamic Floating Joystick Zone */}
      <div
        ref={zoneRef}
        onPointerDown={handleZoneDown}
        onPointerMove={handleZoneMove}
        onPointerUp={handleZoneUp}
        onPointerCancel={handleZoneUp}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          width: '50%',
          height: '55%',
          pointerEvents: 'auto',
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none',
        }}
      >
        <div
          ref={baseRef}
          style={{
            position: 'absolute',
            ...(floatingOrigin
              ? {
                  left: `${floatingOrigin.x}px`,
                  top: `${floatingOrigin.y}px`,
                  transform: 'translate(-50%, -50%)',
                }
              : {
                  left: 'max(calc(5 * var(--u)), env(safe-area-inset-left))',
                  bottom: 'max(clamp(12px, calc(2.2 * var(--u)), 26px), env(safe-area-inset-bottom))',
                }),
            width: 'clamp(92px, calc(14.5 * var(--u)), 160px)',
            height: 'clamp(92px, calc(14.5 * var(--u)), 160px)',
            borderRadius: '50%',
            background: sprinting
              ? 'radial-gradient(circle, rgba(255, 190, 220, 0.24), rgba(255, 92, 154, 0.28))'
              : 'radial-gradient(circle, rgba(255, 224, 238, 0.16), rgba(255, 150, 195, 0.2))',
            backdropFilter: 'blur(2px)',
            WebkitBackdropFilter: 'blur(2px)',
            border: sprinting
              ? 'clamp(2px, calc(0.28 * var(--u)), 3px) solid rgba(255, 240, 248, 0.78)'
              : 'clamp(1.5px, calc(0.22 * var(--u)), 2.5px) solid rgba(255, 255, 255, 0.42)',
            boxShadow: sprinting
              ? '0 0 20px rgba(255, 92, 154, 0.45), inset 0 0 12px rgba(255, 255, 255, 0.25)'
              : '0 4px 14px rgba(173, 44, 102, 0.14), inset 0 0 10px rgba(255, 255, 255, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            transition: dragging
              ? 'border-color 150ms ease, box-shadow 150ms ease, background 150ms ease'
              : 'border-color 150ms ease, box-shadow 150ms ease, background 150ms ease',
          }}
        >
          {/* 360° Translucent Joystick Knob */}
          <div
            style={{
              width: 'clamp(38px, calc(6 * var(--u)), 68px)',
              height: 'clamp(38px, calc(6 * var(--u)), 68px)',
              borderRadius: '50%',
              background: sprinting
                ? 'linear-gradient(145deg, rgba(255, 120, 175, 0.65), rgba(232, 48, 118, 0.6))'
                : 'linear-gradient(145deg, rgba(255, 230, 242, 0.44), rgba(255, 148, 194, 0.38))',
              border: 'clamp(1.5px, calc(0.22 * var(--u)), 2.5px) solid rgba(255, 255, 255, 0.72)',
              boxShadow: sprinting
                ? '0 0 16px rgba(255, 82, 148, 0.65), inset 0 2px 5px rgba(255, 255, 255, 0.45)'
                : '0 4px 10px rgba(173, 44, 102, 0.22), inset 0 2px 5px rgba(255, 255, 255, 0.4)',
              transform: `translate(${knobPos.x}px, ${knobPos.y}px) scale(${dragging ? 1.06 : 1})`,
              transition: dragging
                ? 'background 120ms ease, box-shadow 120ms ease'
                : 'transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), background 150ms ease, box-shadow 150ms ease',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>

      {/* Right Side: Enlarged, Translucent Buttons (10% inward from right border) */}
      <div
        style={{
          position: 'absolute',
          right: 'max(calc(5 * var(--u)), env(safe-area-inset-right))',
          bottom: 'max(clamp(12px, calc(2.2 * var(--u)), 26px), env(safe-area-inset-bottom))',
          pointerEvents: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 'clamp(12px, calc(2 * var(--u)), 24px)',
        }}
      >
        {/* Top Row: E (left) + MAGIC (directly above JUMP) */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            gap: 'clamp(12px, calc(2 * var(--u)), 24px)',
          }}
        >
          <PinkButton label="E" size="sm" variant="interact" onPressStart={onInteract}>
            <FaHandSparkles style={{ fontSize: 'clamp(15px, calc(2.4 * var(--u)), 27px)' }} />
          </PinkButton>
          <PinkButton label="MAGIC" size="md" variant="magic" onPressStart={onMagic}>
            <FaMagic style={{ fontSize: 'clamp(17px, calc(2.8 * var(--u)), 32px)' }} />
          </PinkButton>
        </div>

        {/* Bottom Row: SWORD (if unlocked) + JUMP side by side */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'flex-end',
            gap: 'clamp(12px, calc(2 * var(--u)), 24px)',
          }}
        >
          {hasSword && (
            <PinkButton label="SWORD" size="md" variant="sword" onPressStart={onSword}>
              <GiBroadsword style={{ fontSize: 'clamp(18px, calc(3 * var(--u)), 34px)' }} />
            </PinkButton>
          )}
          <PinkButton
            label="JUMP"
            size="lg"
            variant="jump"
            onPressStart={onJumpStart}
            onPressEnd={onJumpEnd}
          >
            <FaArrowUp style={{ fontSize: 'clamp(22px, calc(3.6 * var(--u)), 40px)' }} />
          </PinkButton>
        </div>
      </div>
    </div>
  );
};

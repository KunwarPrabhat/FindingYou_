import React, { useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { formatStoryText } from '../data/story';
import { DialogueLine } from '../types/game';

interface DialogueBoxProps {
  lines: DialogueLine[];
  playerName: string;
  onComplete: () => void;
  onLineChange?: (line: DialogueLine, index: number) => void;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({ lines, playerName, onComplete, onLineChange }) => {
  const [index, setIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const current = lines[index];
  const fullText = current ? formatStoryText(current.text, playerName) : '';
  const isDoneTyping = charCount >= fullText.length;

  useEffect(() => {
    setIndex(0);
    setCharCount(0);
  }, [lines]);

  useEffect(() => {
    if (current && onLineChange) {
      onLineChange(current, index);
    }
  }, [index, current, onLineChange]);

  useEffect(() => {
    if (!current || isDoneTyping) return;
    const timer = window.setInterval(() => {
      setCharCount((prev) => {
        const next = prev + 1;
        if (next % 3 === 1 && fullText[prev] !== ' ') {
          soundEngine.playSfx('blip');
        }
        return next;
      });
    }, 24);
    return () => window.clearInterval(timer);
  }, [current, isDoneTyping, fullText]);

  const advance = () => {
    soundEngine.unlock();
    if (!isDoneTyping) {
      setCharCount(fullText.length);
      return;
    }
    if (index + 1 < lines.length) {
      setIndex(index + 1);
      setCharCount(0);
    } else {
      onComplete();
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyE') {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!current) return null;

  const speakerColor =
    current.speaker === 'Nickkyy'
      ? '#c94c76'
      : current.speaker === 'Player'
        ? '#b84b8a'
        : current.speaker === 'Fox'
          ? '#d96528'
          : current.speaker === 'Rabbit'
            ? '#4a80c9'
            : '#6e5270';

  const speakerLabel = current.speaker === 'Player' ? playerName || 'You' : current.speaker;

  return (
      <div
        onClick={advance}
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 'clamp(8px, 1.4cqw, 16px)',
          transform: 'translateX(-50%)',
          width: 'min(820px, 88%)',
          backgroundColor: '#fff5dc',
          border: 'clamp(2px, 0.35cqw, 4px) solid #523846',
          boxShadow: '4px 4px 0px rgba(42, 24, 40, 0.55)',
          padding: 'clamp(6px, 0.9cqw, 10px) clamp(10px, 1.8cqw, 20px) clamp(5px, 0.7cqw, 8px)',
          cursor: 'pointer',
          zIndex: 30,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '2px',
          }}
        >
          <span
            className="font-pixel"
            style={{
              fontSize: 'clamp(8px, 1.07cqw, 12px)',
              color: speakerColor,
              letterSpacing: '0.5px',
            }}
          >
            {speakerLabel}
          </span>
          {current.partLabel && (
            <span
              className="font-pixel"
              style={{
                fontSize: 'clamp(6px, 0.8cqw, 9px)',
                color: '#7e5f6e',
                backgroundColor: '#f3e3be',
                padding: 'clamp(1px, 0.18cqw, 2px) clamp(4px, 0.7cqw, 8px)',
                border: 'clamp(1px, 0.18cqw, 2px) solid #cbb38b',
              }}
            >
              {current.partLabel}
            </span>
          )}
        </div>

        <p
          className="font-retro"
          style={{
            margin: 0,
            fontSize: 'clamp(13px, 2.23cqw, 25px)',
            lineHeight: 1.15,
            color: '#3c2a36',
            minHeight: 'clamp(18px, 2.85cqw, 32px)',
          }}
        >
          {fullText.slice(0, charCount)}
        </p>

        <div
          className="font-pixel animate-pulse-soft"
          style={{
            textAlign: 'right',
            fontSize: 'clamp(6px, 0.72cqw, 8px)',
            color: '#8f6b7a',
            marginTop: 'clamp(2px, 0.35cqw, 4px)',
          }}
        >
          {isDoneTyping ? 'TAP / SPACE TO CONTINUE ▼' : 'TAP TO SKIP ▶'}
        </div>
      </div>
  );
};

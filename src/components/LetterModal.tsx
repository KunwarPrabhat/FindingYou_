import React from 'react';
import { X } from 'lucide-react';
import { formatStoryText, PAGE_1_DIALOGUE, PAGE_2_DIALOGUE, PORTAL_OPEN_DIALOGUE, PROPOSAL_DIALOGUE } from '../data/story';

interface LetterModalProps {
  open: boolean;
  playerName: string;
  onClose: () => void;
}

export const LetterModal: React.FC<LetterModalProps> = ({ open, playerName, onClose }) => {
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(28, 16, 32, 0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 60,
        padding: '24px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#fff5dc',
          border: '4px solid #523846',
          boxShadow: '8px 8px 0px rgba(32, 18, 30, 0.7)',
          maxWidth: '680px',
          width: '100%',
          maxHeight: '85vh',
          overflowY: 'auto',
          padding: '28px 32px',
          position: 'relative',
        }}
      >
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            backgroundColor: '#ffd1e3',
            border: '2px solid #523846',
            padding: '4px',
            cursor: 'pointer',
            color: '#523846',
          }}
        >
          <X size={18} />
        </button>

        <h2 className="font-pixel" style={{ fontSize: '16px', color: '#c94c76', marginTop: 0 }}>
          Nickkyy&apos;s Letter to {playerName || 'You'} ♥
        </h2>

        <div style={{ marginTop: '18px' }}>
          <h3 className="font-pixel" style={{ fontSize: '11px', color: '#7a5468', marginBottom: '8px' }}>
            Page I
          </h3>
          {PAGE_1_DIALOGUE.slice(1, 4).map((d, i) => (
            <p key={i} className="font-retro" style={{ fontSize: '23px', color: '#3c2a36', margin: '6px 0' }}>
              {formatStoryText(d.text, playerName)}
            </p>
          ))}
        </div>

        <div style={{ marginTop: '18px' }}>
          <h3 className="font-pixel" style={{ fontSize: '11px', color: '#7a5468', marginBottom: '8px' }}>
            Page II
          </h3>
          {PAGE_2_DIALOGUE.slice(1, 5).map((d, i) => (
            <p key={i} className="font-retro" style={{ fontSize: '23px', color: '#3c2a36', margin: '6px 0' }}>
              {formatStoryText(d.text, playerName)}
            </p>
          ))}
        </div>

        <div style={{ marginTop: '18px' }}>
          <h3 className="font-pixel" style={{ fontSize: '11px', color: '#7a5468', marginBottom: '8px' }}>
            Page III
          </h3>
          {PORTAL_OPEN_DIALOGUE.slice(1, 5).map((d, i) => (
            <p key={i} className="font-retro" style={{ fontSize: '23px', color: '#3c2a36', margin: '6px 0' }}>
              {formatStoryText(d.text, playerName)}
            </p>
          ))}
        </div>

        <div style={{ marginTop: '18px', borderTop: '2px dashed #cbb38b', paddingTop: '14px' }}>
          <h3 className="font-pixel" style={{ fontSize: '11px', color: '#c94c76', marginBottom: '8px' }}>
            It was always you
          </h3>
          {PROPOSAL_DIALOGUE.slice(1).map((d, i) => (
            <p key={i} className="font-retro" style={{ fontSize: '24px', color: '#3c2a36', margin: '6px 0' }}>
              {formatStoryText(d.text, playerName)}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';

interface Phase6PlaceholderProps {
  onBackToRoast: () => void;
  onBackToLotus: () => void;
}

export const Phase6Placeholder: React.FC<Phase6PlaceholderProps> = ({
  onBackToRoast,
  onBackToLotus,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        minHeight: '100vh',
        height: '100%',
        backgroundColor: '#020205',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        boxSizing: 'border-box',
        overflowY: 'auto',
      }}
    >
      {/* Background ambient flare */}
      <div
        style={{
          position: 'absolute',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 67, 215, 0.16) 0%, rgba(139, 92, 255, 0.1) 45%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          maxWidth: '460px',
          width: '100%',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Glowing Final Surprise Icon */}
        <div
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '50%',
            background: 'rgba(255, 67, 215, 0.18)',
            border: '2px solid #FF4BD8',
            boxShadow: '0 0 35px rgba(255, 67, 215, 0.6), inset 0 0 20px rgba(255, 67, 215, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '20px',
            animation: 'neonRingBreathe 4s ease-in-out infinite',
          }}
        >
          <Sparkles size={40} color="#FFD98A" />
        </div>

        {/* Phase Badge */}
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '0.74rem',
            letterSpacing: '0.28em',
            color: '#FFD98A',
            textTransform: 'uppercase',
            fontWeight: 700,
            marginBottom: '10px',
          }}
        >
          PHASE 6 • THE GRAND FINALE
        </span>

        {/* Title */}
        <h2
          style={{
            fontFamily: "'Space Grotesk', 'Sora', sans-serif",
            fontWeight: 800,
            fontSize: 'clamp(1.3rem, 4vw, 1.85rem)',
            letterSpacing: '0.14em',
            color: '#FFFFFF',
            textTransform: 'uppercase',
            margin: '0 0 12px 0',
            textShadow: '0 0 24px rgba(255, 67, 215, 0.75)',
          }}
        >
          ONE LAST SURPRISE
        </h2>

        {/* Description */}
        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 'clamp(0.85rem, 2vw, 0.98rem)',
            lineHeight: 1.55,
            color: 'rgba(255, 255, 255, 0.75)',
            letterSpacing: '0.06em',
            margin: '0 0 32px 0',
            padding: '0 12px',
          }}
        >
          Phase 5 Hippopotamus Roast Archive successfully concluded. All audio playback has been stopped and reset. Phase 6 is ready to be crafted next!
        </p>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={onBackToRoast}
            style={{
              background: 'rgba(255, 67, 215, 0.2)',
              border: '1.5px solid #FF4BD8',
              color: '#FFFFFF',
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: '0.82rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              padding: '12px 24px',
              borderRadius: '26px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 0 20px rgba(255, 67, 215, 0.5)',
              transition: 'all 0.3s ease',
            }}
          >
            <RotateCcw size={14} />
            <span>REPLAY ROAST ARCHIVE</span>
          </button>

          <button
            type="button"
            onClick={onBackToLotus}
            style={{
              background: 'transparent',
              border: '1px solid rgba(139, 92, 255, 0.45)',
              color: '#B8C7FF',
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 500,
              fontSize: '0.82rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              padding: '12px 22px',
              borderRadius: '26px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.3s ease',
            }}
          >
            <ArrowLeft size={13} />
            <span>START OVER</span>
          </button>
        </div>
      </div>
    </div>
  );
};

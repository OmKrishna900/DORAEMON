import React from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';

interface ShinchanPlaceholderProps {
  onBackToAudioIntro: () => void;
  onBackToLotus: () => void;
}

export const ShinchanPlaceholder: React.FC<ShinchanPlaceholderProps> = ({
  onBackToAudioIntro,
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
          background: 'radial-gradient(circle, rgba(139, 92, 255, 0.16) 0%, rgba(255, 75, 114, 0.08) 50%, transparent 75%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          maxWidth: '440px',
          width: '100%',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Irritating Shinchan 3:4 Image Frame */}
        <div
          style={{
            position: 'relative',
            width: 'clamp(220px, 50vw, 290px)',
            borderRadius: '16px',
            overflow: 'hidden',
            border: '2px solid rgba(139, 92, 255, 0.6)',
            boxShadow:
              '0 0 35px rgba(139, 92, 255, 0.5), 0 0 65px rgba(49, 91, 255, 0.3), 0 16px 36px rgba(0, 0, 0, 0.8)',
            marginBottom: '20px',
          }}
        >
          <img
            src="/images/shinchan-smug.jpg"
            alt="Smug Shinchan pointing and warning of upcoming cringe pictures"
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              objectFit: 'contain',
            }}
          />
        </div>

        {/* Phase Badge */}
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '0.74rem',
            letterSpacing: '0.28em',
            color: '#FF4BD8',
            textTransform: 'uppercase',
            fontWeight: 700,
            marginBottom: '10px',
          }}
        >
          PHASE 5 • AWAITING ACTIVATION
        </span>

        {/* Heading */}
        <h2
          style={{
            fontFamily: "'Space Grotesk', 'Sora', sans-serif",
            fontWeight: 800,
            fontSize: 'clamp(1.2rem, 3.6vw, 1.7rem)',
            letterSpacing: '0.12em',
            color: '#FFFFFF',
            textTransform: 'uppercase',
            margin: '0 0 12px 0',
            textShadow: '0 0 20px rgba(139, 92, 255, 0.65)',
          }}
        >
          THE SHINCHAN WARNING
        </h2>

        {/* Description */}
        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 'clamp(0.85rem, 2vw, 0.98rem)',
            lineHeight: 1.5,
            color: 'rgba(255, 255, 255, 0.72)',
            letterSpacing: '0.06em',
            margin: '0 0 28px 0',
            padding: '0 10px',
          }}
        >
          Phase 4 audio transmission complete! You have survived the audio warning. Phase 5 cringe-picture reveal is ready to be built next.
        </p>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={onBackToAudioIntro}
            style={{
              background: 'rgba(255, 75, 114, 0.16)',
              border: '1.5px solid #FF4B72',
              color: '#FFFFFF',
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 600,
              fontSize: '0.8rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              padding: '10px 22px',
              borderRadius: '24px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 0 18px rgba(255, 75, 114, 0.4)',
              transition: 'all 0.3s ease',
            }}
          >
            <RotateCcw size={14} />
            <span>REPLAY WARNING</span>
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
              fontSize: '0.8rem',
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              padding: '10px 20px',
              borderRadius: '24px',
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

import React from 'react';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';

interface Phase8PlaceholderProps {
  onBackToPhase7: () => void;
  onBackToLotus: () => void;
}

export const Phase8Placeholder: React.FC<Phase8PlaceholderProps> = ({
  onBackToPhase7,
  onBackToLotus,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#020205',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'max(16px, env(safe-area-inset-top, 16px)) 16px max(24px, env(safe-area-inset-bottom, 24px)) 16px',
        boxSizing: 'border-box',
        overflowX: 'hidden',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
      }}
    >
      {/* Background ambient flare */}
      <div
        style={{
          position: 'absolute',
          width: 'clamp(280px, 80vw, 500px)',
          height: 'clamp(280px, 80vw, 500px)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(49, 91, 255, 0.18) 0%, rgba(139, 92, 255, 0.12) 45%, transparent 70%)',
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
        {/* Glowing Final Icon */}
        <div
          style={{
            width: '76px',
            height: '76px',
            borderRadius: '50%',
            background: 'rgba(49, 91, 255, 0.16)',
            border: '2px solid #315BFF',
            boxShadow: '0 0 30px rgba(49, 91, 255, 0.6), inset 0 0 16px rgba(49, 91, 255, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '18px',
            animation: 'neonRingBreathe 4s ease-in-out infinite',
          }}
        >
          <Sparkles size={38} color="#FFD98A" />
        </div>

        {/* Phase Badge */}
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '0.74rem',
            letterSpacing: '0.24em',
            color: '#FFD98A',
            textTransform: 'uppercase',
            fontWeight: 700,
            marginBottom: '8px',
          }}
        >
          PHASE 8
        </span>

        {/* Title: PHASE 8 — COMING SOON */}
        <h2
          style={{
            fontFamily: "'Space Grotesk', 'Sora', sans-serif",
            fontWeight: 800,
            fontSize: 'clamp(1.3rem, 5vw, 1.85rem)',
            letterSpacing: '0.12em',
            color: '#FFFFFF',
            textTransform: 'uppercase',
            margin: '0 0 10px 0',
            textShadow: '0 0 24px rgba(49, 91, 255, 0.75)',
          }}
        >
          PHASE 8 — COMING SOON
        </h2>

        {/* Subtitle: THE HIPPOPOTAMUS SAGA CONTINUES... */}
        <p
          style={{
            fontSize: 'clamp(0.95rem, 3.5vw, 1.1rem)',
            lineHeight: 1.5,
            color: '#00F0FF',
            margin: '0 0 20px 0',
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            letterSpacing: '0.08em',
            textShadow: '0 0 16px rgba(0, 240, 255, 0.5)',
          }}
        >
          THE HIPPOPOTAMUS SAGA CONTINUES...
        </p>

        {/* Status card */}
        <div
          style={{
            width: '100%',
            padding: '14px 18px',
            borderRadius: '12px',
            background: 'rgba(12, 10, 24, 0.75)',
            border: '1px solid rgba(49, 91, 255, 0.3)',
            backdropFilter: 'blur(12px)',
            marginBottom: '24px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              fontSize: '0.72rem',
              letterSpacing: '0.16em',
              color: '#8B5CFF',
              fontWeight: 700,
              textTransform: 'uppercase',
              marginBottom: '4px',
            }}
          >
            SYSTEM STATUS • DORAEMON VERDICT RECORDED
          </div>
          <div
            style={{
              fontSize: '0.82rem',
              color: 'rgba(255, 255, 255, 0.85)',
              fontFamily: 'monospace',
            }}
          >
            Phase 7 Doraemon Irritation Protocol successfully completed. Standing by for Phase 8.
          </div>
        </div>

        {/* Navigation Action Buttons */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            width: '100%',
          }}
        >
          <button
            onClick={onBackToPhase7}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              minHeight: '48px',
              padding: '12px 20px',
              borderRadius: '12px',
              background: 'rgba(49, 91, 255, 0.15)',
              border: '1.5px solid #315BFF',
              color: '#FFFFFF',
              fontSize: '0.85rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              cursor: 'pointer',
              transition: 'transform 0.15s ease',
              touchAction: 'manipulation',
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = 'scale(0.98)';
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
            onTouchStart={(e) => {
              e.currentTarget.style.transform = 'scale(0.98)';
            }}
            onTouchEnd={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <ArrowLeft size={16} color="#315BFF" />
            <span>← REVIEW PHASE 7</span>
          </button>

          <button
            onClick={onBackToLotus}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              minHeight: '48px',
              padding: '12px 20px',
              borderRadius: '12px',
              background: 'transparent',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: 'rgba(255, 255, 255, 0.75)',
              fontSize: '0.85rem',
              fontWeight: 600,
              letterSpacing: '0.1em',
              cursor: 'pointer',
              transition: 'transform 0.15s ease',
              touchAction: 'manipulation',
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = 'scale(0.98)';
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
            onTouchStart={(e) => {
              e.currentTarget.style.transform = 'scale(0.98)';
            }}
            onTouchEnd={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            <RotateCcw size={16} />
            <span>RESTART AT LOTUS 🌸</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Phase8Placeholder;

import React from 'react';
import { ArrowLeft, RotateCcw, ShieldAlert } from 'lucide-react';

interface Phase9PlaceholderProps {
  onBackToPhase8: () => void;
  onBackToLotus: () => void;
}

export const Phase9Placeholder: React.FC<Phase9PlaceholderProps> = ({
  onBackToPhase8,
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
            'radial-gradient(circle, rgba(139, 92, 255, 0.18) 0%, rgba(255, 67, 215, 0.12) 45%, transparent 70%)',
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
            background: 'rgba(139, 92, 255, 0.16)',
            border: '2px solid #8B5CFF',
            boxShadow: '0 0 30px rgba(139, 92, 255, 0.6), inset 0 0 16px rgba(139, 92, 255, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '18px',
            animation: 'neonRingBreathe 4s ease-in-out infinite',
          }}
        >
          <ShieldAlert size={38} color="#FFD98A" />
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
          PHASE 9
        </span>

        {/* Title: PHASE 9 */}
        <h2
          style={{
            fontFamily: "'Space Grotesk', 'Sora', sans-serif",
            fontWeight: 800,
            fontSize: 'clamp(1.4rem, 5vw, 2rem)',
            letterSpacing: '0.14em',
            color: '#FFFFFF',
            textTransform: 'uppercase',
            margin: '0 0 10px 0',
            textShadow: '0 0 24px rgba(139, 92, 255, 0.75)',
          }}
        >
          PHASE 9
        </h2>

        {/* Subtitle: THE HIPPOPOTAMUS ARCHIVE IS NOT FINISHED YET... */}
        <p
          style={{
            fontSize: 'clamp(0.95rem, 3.5vw, 1.1rem)',
            lineHeight: 1.5,
            color: '#FF4BD8',
            margin: '0 0 20px 0',
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 700,
            letterSpacing: '0.08em',
            textShadow: '0 0 16px rgba(255, 75, 216, 0.5)',
          }}
        >
          THE HIPPOPOTAMUS ARCHIVE IS NOT FINISHED YET...
        </p>

        {/* Status card */}
        <div
          style={{
            width: '100%',
            padding: '14px 18px',
            borderRadius: '12px',
            background: 'rgba(12, 10, 24, 0.75)',
            border: '1px solid rgba(139, 92, 255, 0.3)',
            backdropFilter: 'blur(12px)',
            marginBottom: '24px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              fontSize: '0.72rem',
              letterSpacing: '0.16em',
              color: '#315BFF',
              fontWeight: 700,
              textTransform: 'uppercase',
              marginBottom: '4px',
            }}
          >
            EVIDENCE CLASSIFIED • ARCHIVE SECURE
          </div>
          <div
            style={{
              fontSize: '0.82rem',
              color: 'rgba(255, 255, 255, 0.85)',
              fontFamily: 'monospace',
            }}
          >
            Phase 8 Screenshot Incident successfully archived. Standing by for Phase 9.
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
            onClick={onBackToPhase8}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              minHeight: '48px',
              padding: '12px 20px',
              borderRadius: '12px',
              background: 'rgba(139, 92, 255, 0.15)',
              border: '1.5px solid #8B5CFF',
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
            <ArrowLeft size={16} color="#8B5CFF" />
            <span>← REVIEW PHASE 8</span>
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

export default Phase9Placeholder;

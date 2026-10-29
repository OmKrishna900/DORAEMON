import React from 'react';

interface NextScreenPlaceholderProps {
  onReplay: () => void;
}

export const NextScreenPlaceholder: React.FC<NextScreenPlaceholderProps> = ({ onReplay }) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: '#020204',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        zIndex: 100,
        animation: 'fadeInPlaceholder 1.4s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      }}
    >
      <style>{`
        @keyframes fadeInPlaceholder {
          from {
            opacity: 0;
            transform: scale(0.98);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>

      {/* Subtle background glow */}
      <div
        style={{
          position: 'absolute',
          width: '450px',
          height: '450px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139, 92, 255, 0.12) 0%, rgba(2, 2, 4, 0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          maxWidth: '640px',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10,
        }}
      >
        {/* Subtle Phase Indicator */}
        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '0.82rem',
            letterSpacing: '0.35em',
            color: '#8B5CFF',
            textTransform: 'uppercase',
            marginBottom: '16px',
            opacity: 0.9,
          }}
        >
          CHAPTER II • THE MIRROR
        </p>

        {/* Title */}
        <h2
          style={{
            fontFamily: "'Space Grotesk', 'Sora', sans-serif",
            fontWeight: 700,
            fontSize: 'clamp(1.4rem, 3.2vw, 2.2rem)',
            letterSpacing: '0.14em',
            color: '#FFFFFF',
            textTransform: 'uppercase',
            marginBottom: '20px',
            textShadow: '0 0 20px rgba(139, 92, 255, 0.45)',
          }}
        >
          COMING IN PHASE 2
        </h2>

        {/* Description */}
        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 'clamp(0.9rem, 1.4vw, 1.05rem)',
            lineHeight: 1.65,
            color: 'rgba(255, 255, 255, 0.65)',
            letterSpacing: '0.06em',
            marginBottom: '40px',
          }}
        >
          Screen placeholder successfully reached. Phase 1 cinematic introduction sequence complete.
        </p>

        {/* Action button to replay introduction */}
        <button
          type="button"
          onClick={onReplay}
          style={{
            background: 'transparent',
            border: '1px solid rgba(139, 92, 255, 0.45)',
            color: '#FFD98A',
            fontFamily: "'Space Grotesk', sans-serif",
            fontWeight: 500,
            fontSize: '0.85rem',
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            padding: '12px 32px',
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 0 14px rgba(139, 92, 255, 0.2)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#FF43D7';
            e.currentTarget.style.boxShadow = '0 0 22px rgba(255, 67, 215, 0.4)';
            e.currentTarget.style.color = '#FFFFFF';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(139, 92, 255, 0.45)';
            e.currentTarget.style.boxShadow = '0 0 14px rgba(139, 92, 255, 0.2)';
            e.currentTarget.style.color = '#FFD98A';
          }}
        >
          ↺ REPLAY INTRODUCTION
        </button>
      </div>
    </div>
  );
};

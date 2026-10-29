import React from 'react';
import { ArrowLeft, RotateCcw, Sparkles, BookOpen } from 'lucide-react';
import { MemoriesAtmosphere } from './MemoriesAtmosphere';

interface Phase11PlaceholderProps {
  onBackToPhase10: () => void;
  onBackToLotus: () => void;
}

export const Phase11Placeholder: React.FC<Phase11PlaceholderProps> = ({
  onBackToPhase10,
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
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'max(20px, env(safe-area-inset-top, 20px)) 20px max(24px, env(safe-area-inset-bottom, 24px)) 20px',
        boxSizing: 'border-box',
        overflowX: 'hidden',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
      }}
    >
      <MemoriesAtmosphere />

      {/* Subtle radial spotlight */}
      <div
        style={{
          position: 'absolute',
          width: 'clamp(280px, 80vw, 540px)',
          height: 'clamp(280px, 80vw, 540px)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.12) 0%, rgba(245, 186, 66, 0.08) 50%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      <div
        style={{
          maxWidth: '480px',
          width: '100%',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        {/* Glowing Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '999px',
            background: 'rgba(139, 92, 246, 0.12)',
            border: '1px solid rgba(139, 92, 246, 0.35)',
            boxShadow: '0 0 20px rgba(139, 92, 246, 0.2)',
            marginBottom: '24px',
          }}
        >
          <Sparkles size={14} color="#A78BFA" />
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '2px',
              color: '#A78BFA',
              textTransform: 'uppercase',
            }}
          >
            PHASE 11 // IN PROGRESS
          </span>
        </div>

        {/* Big Icon */}
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(245, 186, 66, 0.18))',
            border: '1px solid rgba(139, 92, 246, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '24px',
            boxShadow: '0 0 35px rgba(139, 92, 246, 0.25)',
          }}
        >
          <BookOpen size={36} color="#A78BFA" />
        </div>

        {/* Heading */}
        <h1
          style={{
            fontSize: 'clamp(22px, 6vw, 32px)',
            fontWeight: 800,
            letterSpacing: '1px',
            lineHeight: 1.25,
            margin: '0 0 16px 0',
            background: 'linear-gradient(135deg, #FFFFFF 0%, #A78BFA 50%, #F5BA42 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          THE NEXT CHAPTER AWAITS.
        </h1>

        <p
          style={{
            fontSize: 'clamp(14px, 4vw, 16px)',
            lineHeight: 1.6,
            color: 'rgba(255, 255, 255, 0.75)',
            margin: '0 0 32px 0',
            maxWidth: '420px',
            fontStyle: 'italic',
          }}
        >
          &ldquo;Some stories are still being written...&rdquo;
        </p>

        {/* Action Buttons */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            width: '100%',
          }}
        >
          <button
            onClick={onBackToPhase10}
            style={{
              width: '100%',
              padding: '14px 20px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 700,
              letterSpacing: '0.8px',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: '0 8px 24px rgba(139, 92, 246, 0.35)',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
          >
            <ArrowLeft size={16} />
            RETURN TO THE MEMORIES ARCHIVE
          </button>

          <button
            onClick={onBackToLotus}
            style={{
              width: '100%',
              padding: '12px 20px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              color: 'rgba(255, 255, 255, 0.75)',
              fontSize: '13px',
              fontWeight: 600,
              letterSpacing: '0.8px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              transition: 'background 0.2s, border-color 0.2s',
            }}
          >
            <RotateCcw size={14} />
            RESTART FROM BEGINNING
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
import { SilenceAtmosphere } from './SilenceAtmosphere';

interface Phase15PlaceholderProps {
  onBackToPhase14: () => void;
  onBackToLotus: () => void;
}

export const Phase15Placeholder: React.FC<Phase15PlaceholderProps> = ({
  onBackToPhase14,
  onBackToLotus,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#030407',
        color: '#E2E8F0',
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'max(20px, env(safe-area-inset-top, 20px)) 20px max(28px, env(safe-area-inset-bottom, 28px)) 20px',
        boxSizing: 'border-box',
        overflowX: 'hidden',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
        touchAction: 'pan-y',
        overscrollBehaviorY: 'contain',
      }}
    >
      <SilenceAtmosphere />

      {/* Gentle radial aura */}
      <div
        style={{
          position: 'absolute',
          width: 'clamp(280px, 80vw, 560px)',
          height: 'clamp(280px, 80vw, 560px)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.08) 0%, rgba(21, 26, 40, 0.25) 50%, transparent 75%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      <div
        style={{
          maxWidth: '520px',
          width: '100%',
          textAlign: 'center',
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Status Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '999px',
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            color: '#38BDF8',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: '24px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
            fontFamily: "'Space Grotesk', monospace",
          }}
        >
          <Sparkles size={12} color="#38BDF8" />
          <span>PHASE 14 COMPLETED</span>
        </div>

        {/* Heading */}
        <h1
          style={{
            fontFamily: "'Cinzel', serif",
            fontSize: 'clamp(24px, 6vw, 36px)',
            fontWeight: 800,
            letterSpacing: '0.04em',
            lineHeight: 1.25,
            margin: '0 0 16px 0',
            color: '#F8FAFC',
          }}
        >
          THE STORY AWAITS
        </h1>

        {/* Subtitle */}
        <p
          style={{
            fontSize: 'clamp(14px, 3.5vw, 16px)',
            color: '#94A3B8',
            lineHeight: 1.6,
            margin: '0 0 32px 0',
            fontFamily: "'Inter', sans-serif",
          }}
        >
          You have completed <em>Phase 14: The Little World Someone Becomes</em>.
          Every moment, memory, and reflection has been preserved.
        </p>

        {/* Action Buttons */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            width: '100%',
            maxWidth: '320px',
          }}
        >
          <button
            onClick={onBackToPhase14}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              padding: '14px 24px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.2) 0%, rgba(56, 189, 248, 0.06) 100%)',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              color: '#F0F9FF',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 16px rgba(56, 189, 248, 0.15)',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
          >
            <ArrowLeft size={16} />
            <span>Return to Phase 14</span>
          </button>

          <button
            onClick={onBackToLotus}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '12px 20px',
              borderRadius: '12px',
              background: 'transparent',
              border: '1px solid rgba(148, 163, 184, 0.2)',
              color: '#94A3B8',
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
          >
            <RotateCcw size={14} />
            <span>Return to Lotus Hub</span>
          </button>
        </div>
      </div>
    </div>
  );
};

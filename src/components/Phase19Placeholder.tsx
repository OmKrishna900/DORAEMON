import React from 'react';
import { ArrowLeft, RotateCcw, HelpCircle } from 'lucide-react';
import { SilenceAtmosphere } from './SilenceAtmosphere';

interface Phase19PlaceholderProps {
  onBackToPhase18: () => void;
  onBackToLotus: () => void;
}

export const Phase19Placeholder: React.FC<Phase19PlaceholderProps> = ({
  onBackToPhase18,
  onBackToLotus,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#03050C',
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
      }}
    >
      <SilenceAtmosphere />

      {/* Subtle Indigo Aura */}
      <div
        style={{
          position: 'absolute',
          width: 'clamp(280px, 80vw, 560px)',
          height: 'clamp(280px, 80vw, 560px)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(129, 140, 248, 0.12) 0%, rgba(30, 20, 45, 0.3) 50%, transparent 75%)',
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
            background: 'rgba(129, 140, 248, 0.08)',
            border: '1px solid rgba(129, 140, 248, 0.4)',
            color: '#A5B4FC',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: '24px',
            boxShadow: '0 4px 20px rgba(129, 140, 248, 0.2)',
            fontFamily: "'Space Grotesk', monospace",
          }}
        >
          <HelpCircle size={12} color="#A5B4FC" />
          <span>PHASE 18 COMPLETED • THE QUESTIONS</span>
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
          THE PERSONAL QUESTIONS
        </h1>

        <p
          style={{
            fontSize: '14px',
            lineHeight: 1.7,
            color: '#94A3B8',
            margin: '0 0 32px 0',
          }}
        >
          Phase 18 (The Divine Pause) completed. Ready for Phase 19: The heartfelt, personal questions for Jyotishree.
        </p>

        {/* Navigation Buttons */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '12px',
            justifyContent: 'center',
          }}
        >
          <button
            onClick={onBackToPhase18}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 20px',
              borderRadius: '12px',
              border: '1px solid rgba(148, 163, 184, 0.25)',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#F1F5F9',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'Space Grotesk', sans-serif",
              transition: 'all 0.2s ease',
            }}
          >
            <ArrowLeft size={16} />
            <span>Back to Phase 18</span>
          </button>

          <button
            onClick={onBackToLotus}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 20px',
              borderRadius: '12px',
              border: '1px solid rgba(251, 191, 36, 0.4)',
              background: 'rgba(251, 191, 36, 0.08)',
              color: '#FDE68A',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'Space Grotesk', sans-serif",
              transition: 'all 0.2s ease',
            }}
          >
            <RotateCcw size={16} />
            <span>Return to Lotus</span>
          </button>
        </div>
      </div>
    </div>
  );
};

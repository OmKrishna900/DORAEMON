import React from 'react';
import { ArrowLeft, RotateCcw, Sparkles } from 'lucide-react';
import { SilenceAtmosphere } from './SilenceAtmosphere';

interface Phase13PlaceholderProps {
  onBackToPhase12: () => void;
  onBackToLotus: () => void;
}

export const Phase13Placeholder: React.FC<Phase13PlaceholderProps> = ({
  onBackToPhase12,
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
            'radial-gradient(circle, rgba(251, 191, 36, 0.08) 0%, rgba(139, 92, 246, 0.06) 50%, transparent 75%)',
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
            border: '1px solid rgba(251, 191, 36, 0.3)',
            color: '#FDE68A',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: '24px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
            fontFamily: "'Space Grotesk', monospace",
          }}
        >
          <Sparkles size={12} color="#FDE68A" />
          <span>PHASE 12 COMPLETED</span>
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
          THE STORY CONTINUES, IN ITS OWN TIME.
        </h1>

        {/* Narrative Quote */}
        <p
          style={{
            fontFamily: "'Sora', sans-serif",
            fontSize: 'clamp(14px, 3.8vw, 16px)',
            color: '#CBD5E1',
            lineHeight: 1.7,
            maxWidth: '460px',
            margin: '0 0 14px 0',
            fontStyle: 'italic',
          }}
        >
          “Some feelings take time to settle, and some words take patience to understand. There is no rush.”
        </p>

        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 'clamp(12px, 3.2vw, 13px)',
            color: '#64748B',
            lineHeight: 1.6,
            maxWidth: '420px',
            margin: '0 0 32px 0',
          }}
        >
          The next chapter of this personal archive is being crafted with the same honesty and care.
        </p>

        {/* Action Buttons */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            width: '100%',
            maxWidth: '340px',
          }}
        >
          <button
            onClick={onBackToPhase12}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              padding: '14px 24px',
              borderRadius: '12px',
              background: 'rgba(30, 41, 59, 0.85)',
              border: '1px solid rgba(148, 163, 184, 0.35)',
              color: '#F8FAFC',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              cursor: 'pointer',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.5)',
              transition: 'all 0.2s ease',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
          >
            <ArrowLeft size={14} />
            <span>RETURN TO PHASE 12 (FEELINGS)</span>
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
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(148, 163, 184, 0.18)',
              color: '#94A3B8',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
          >
            <RotateCcw size={13} />
            <span>RETURN TO HOME (LOTUS)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { ArrowLeft, RotateCcw, Clock, ShieldCheck } from 'lucide-react';
import { SilenceAtmosphere } from './SilenceAtmosphere';

interface Phase12PlaceholderProps {
  onBackToPhase11: () => void;
  onBackToLotus: () => void;
}

export const Phase12Placeholder: React.FC<Phase12PlaceholderProps> = ({
  onBackToPhase11,
  onBackToLotus,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#040508',
        color: '#E2E8F0',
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
      <SilenceAtmosphere />

      {/* Subtle radial center aura */}
      <div
        style={{
          position: 'absolute',
          width: 'clamp(280px, 80vw, 540px)',
          height: 'clamp(280px, 80vw, 540px)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(148, 163, 184, 0.08) 0%, rgba(30, 41, 59, 0.05) 50%, transparent 70%)',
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
        {/* Subtle Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '999px',
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            color: '#94A3B8',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: '24px',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)',
          }}
        >
          <Clock size={12} color="#94A3B8" />
          <span>CHAPTER CONCLUDED</span>
        </div>

        {/* Main Title */}
        <h1
          style={{
            fontSize: 'clamp(22px, 5.5vw, 32px)',
            fontWeight: 800,
            letterSpacing: '0.04em',
            lineHeight: 1.25,
            margin: '0 0 16px 0',
            color: '#F1F5F9',
          }}
        >
          THE STORY CONTINUES, IN ITS OWN TIME.
        </h1>

        {/* Subtitle / Quote */}
        <p
          style={{
            fontSize: 'clamp(14px, 3.8vw, 16px)',
            color: '#94A3B8',
            lineHeight: 1.65,
            margin: '0 0 28px 0',
            fontStyle: 'italic',
          }}
        >
          “Not every question needs to be answered tonight. Some things become clearer with time, space, and understanding.”
        </p>

        {/* Glass Card Details */}
        <div
          style={{
            width: '100%',
            background: 'rgba(15, 23, 42, 0.4)',
            border: '1px solid rgba(148, 163, 184, 0.15)',
            borderRadius: '16px',
            padding: '20px',
            marginBottom: '32px',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
            textAlign: 'left',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '10px',
            }}
          >
            <ShieldCheck size={16} color="#38BDF8" />
            <span
              style={{
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: '#E2E8F0',
                textTransform: 'uppercase',
              }}
            >
              Archive Status
            </span>
          </div>
          <p
            style={{
              fontSize: '13px',
              color: '#94A3B8',
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            All 11 emotional fragments from the period of 17 September to 18 October 2026 have been preserved. You can revisit any memory or return to the opening chapter at any time.
          </p>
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
            onClick={onBackToPhase11}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              width: '100%',
              padding: '14px 24px',
              borderRadius: '12px',
              background: 'rgba(30, 41, 59, 0.7)',
              color: '#F8FAFC',
              border: '1px solid rgba(148, 163, 184, 0.3)',
              fontSize: '14px',
              fontWeight: 700,
              letterSpacing: '0.04em',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <RotateCcw size={16} />
            <span>RETURN TO THE CHAPTER'S ENDING ↺</span>
          </button>

          <button
            onClick={onBackToLotus}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              width: '100%',
              padding: '12px 20px',
              borderRadius: '12px',
              background: 'transparent',
              color: '#64748B',
              border: '1px solid rgba(148, 163, 184, 0.15)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
          >
            <ArrowLeft size={14} />
            <span>RETURN TO START (LOTUS)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

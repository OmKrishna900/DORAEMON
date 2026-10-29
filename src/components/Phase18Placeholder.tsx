import React from 'react';
import { ArrowLeft, RotateCcw, Heart } from 'lucide-react';
import { SilenceAtmosphere } from './SilenceAtmosphere';

interface Phase18PlaceholderProps {
  onBackToPhase17: () => void;
  onBackToLotus: () => void;
}

export const Phase18Placeholder: React.FC<Phase18PlaceholderProps> = ({
  onBackToPhase17,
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
        touchAction: 'pan-y',
        overscrollBehaviorY: 'contain',
      }}
    >
      <SilenceAtmosphere />

      {/* Warm rose aura */}
      <div
        style={{
          position: 'absolute',
          width: 'clamp(280px, 80vw, 560px)',
          height: 'clamp(280px, 80vw, 560px)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(244, 114, 182, 0.12) 0%, rgba(30, 20, 35, 0.3) 50%, transparent 75%)',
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
            background: 'rgba(244, 114, 182, 0.08)',
            border: '1px solid rgba(244, 114, 182, 0.4)',
            color: '#F472B6',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            marginBottom: '24px',
            boxShadow: '0 4px 20px rgba(244, 114, 182, 0.2)',
            fontFamily: "'Space Grotesk', monospace",
          }}
        >
          <Heart size={12} color="#F472B6" />
          <span>PHASE 17 COMPLETED</span>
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
          A LETTER FROM THE HEART
        </h1>

        {/* Subtitle */}
        <p
          style={{
            fontSize: 'clamp(14px, 3.5vw, 16px)',
            color: '#CBD5E1',
            lineHeight: 1.6,
            margin: '0 0 32px 0',
            fontFamily: "'Inter', sans-serif",
          }}
        >
          Every word has been spoken honestly. Whatever comes next, you know you gave your all with warmth, respect, and no regrets.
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
            onClick={onBackToPhase17}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              padding: '14px 24px',
              borderRadius: '12px',
              background:
                'linear-gradient(135deg, rgba(244, 114, 182, 0.25) 0%, rgba(244, 114, 182, 0.08) 100%)',
              border: '1px solid rgba(244, 114, 182, 0.5)',
              color: '#FDF2F8',
              fontSize: '13px',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 16px rgba(244, 114, 182, 0.2)',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
          >
            <ArrowLeft size={16} />
            <span>Read Letter Again</span>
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

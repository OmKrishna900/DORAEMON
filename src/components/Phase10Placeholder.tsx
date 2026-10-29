import React from 'react';
import { ArrowLeft, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import { GarbaAtmosphere } from './GarbaAtmosphere';

interface Phase10PlaceholderProps {
  onBackToPhase9: () => void;
  onBackToLotus: () => void;
}

export const Phase10Placeholder: React.FC<Phase10PlaceholderProps> = ({
  onBackToPhase9,
  onBackToLotus,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: '#030205',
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
      <GarbaAtmosphere />

      {/* Ambient Radial Spotlight */}
      <div
        style={{
          position: 'absolute',
          width: 'clamp(280px, 80vw, 520px)',
          height: 'clamp(280px, 80vw, 520px)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(245, 186, 66, 0.12) 0%, rgba(139, 92, 246, 0.08) 45%, transparent 70%)',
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
            background: 'rgba(245, 186, 66, 0.12)',
            border: '1px solid rgba(245, 186, 66, 0.35)',
            boxShadow: '0 0 20px rgba(245, 186, 66, 0.2)',
            marginBottom: '24px',
          }}
        >
          <ShieldCheck size={14} color="#F5BA42" />
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '2px',
              color: '#F5BA42',
              textTransform: 'uppercase',
            }}
          >
            PHASE 10 // PENDING INTEL
          </span>
        </div>

        {/* Big Icon */}
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(245, 186, 66, 0.18), rgba(139, 92, 246, 0.22))',
            border: '1px solid rgba(245, 186, 66, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '24px',
            boxShadow: '0 0 35px rgba(245, 186, 66, 0.25)',
          }}
        >
          <Sparkles size={36} color="#F5BA42" />
        </div>

        {/* Heading */}
        <h1
          style={{
            fontSize: 'clamp(20px, 5.5vw, 28px)',
            fontWeight: 800,
            letterSpacing: '1px',
            lineHeight: 1.25,
            margin: '0 0 16px 0',
            background: 'linear-gradient(135deg, #FFFFFF 0%, #F5BA42 50%, #FFD700 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          THE NEXT CHAPTER IS STILL CLASSIFIED.
        </h1>

        <p
          style={{
            fontSize: 'clamp(13px, 3.8vw, 15px)',
            lineHeight: 1.6,
            color: 'rgba(255, 255, 255, 0.72)',
            margin: '0 0 32px 0',
            maxWidth: '400px',
          }}
        >
          Om Krishna Malla&apos;s intelligence bureau is still declassifying subsequent HIPPOPOTAMUS incidents.
          From Garba splendour to Vrindavan mischief, the archives remain eternal.
        </p>

        {/* Buttons */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            width: '100%',
          }}
        >
          <button
            onClick={onBackToPhase9}
            style={{
              width: '100%',
              padding: '14px 20px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, #E5A835, #D49320)',
              color: '#080602',
              fontSize: '14px',
              fontWeight: 700,
              letterSpacing: '0.8px',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              boxShadow: '0 8px 24px rgba(229, 168, 53, 0.35)',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
          >
            <ArrowLeft size={16} />
            BACK TO GARBA CHRONICLES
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

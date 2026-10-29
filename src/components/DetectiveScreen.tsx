import React, { useState, useEffect, useRef } from 'react';
import { Lock, Unlock, Eye, EyeOff, Delete, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import { DetectiveAtmosphere } from './DetectiveAtmosphere';
import { celestialAudio } from '../utils/audio';

interface DetectiveScreenProps {
  onBackToLotus: () => void;
  onVerificationSuccess?: () => void;
}

export const DetectiveScreen: React.FC<DetectiveScreenProps> = ({ onBackToLotus, onVerificationSuccess }) => {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<'IDLE' | 'ERROR' | 'SUCCESS'>('IDLE');
  const [errorMessage, setErrorMessage] = useState('');
  const [isAudioMuted, setIsAudioMuted] = useState(() => celestialAudio.getIsMuted());

  // Staggered reveal states
  const [isLoaded, setIsLoaded] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(t);
  }, []);

  // Handle typing via physical keyboard
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Append digit from custom keypad or keyboard
  const handleAddDigit = (digit: string) => {
    if (password.length >= 16 || status === 'SUCCESS') return;
    celestialAudio.playKeyPress();
    setStatus('IDLE');
    setPassword((prev) => prev + digit);
  };

  // Backspace single character
  const handleBackspace = () => {
    if (status === 'SUCCESS') return;
    celestialAudio.playKeyPress();
    setStatus('IDLE');
    setPassword((prev) => prev.slice(0, -1));
  };

  // Clear all
  const handleClear = () => {
    if (status === 'SUCCESS') return;
    celestialAudio.playKeyPress();
    setStatus('IDLE');
    setPassword('');
  };

  // Verification
  const handleSubmit = () => {
    const EXPECTED_CODE = '07042009';

    if (password === EXPECTED_CODE) {
      setStatus('SUCCESS');
      celestialAudio.playSuccess();
      
      // Transition to Phase 3 after showing success confirmation
      setTimeout(() => {
        if (onVerificationSuccess) onVerificationSuccess();
      }, 1500);
    } else {
      setStatus('ERROR');
      setErrorMessage(
        password.length === 0
          ? 'PLEASE ENTER THE SECRET CODE'
          : 'IDENTITY UNCONFIRMED. TRY AGAIN, HIPPO... 🕵️'
      );
      celestialAudio.playError();
      setTimeout(() => {
        setStatus('IDLE');
      }, 1400);
    }
  };

  const handleToggleAudio = () => {
    const muted = celestialAudio.toggleMute();
    setIsAudioMuted(muted);
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        minHeight: '100vh',
        height: '100%',
        backgroundColor: '#03030A',
        color: '#FFFFFF',
        overflowX: 'hidden',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '12px 16px 40px 16px',
        zIndex: 20,
        boxSizing: 'border-box',
      }}
    >
      {/* Ambient Detective Lighting & Question Marks */}
      <DetectiveAtmosphere />

      {/* Top Utility Bar (Back to Lotus & Audio Toggle) */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '8px',
          zIndex: 50,
        }}
      >
        <button
          type="button"
          onClick={onBackToLotus}
          style={{
            background: 'rgba(12, 9, 24, 0.65)',
            border: '1px solid rgba(152, 92, 255, 0.4)',
            color: '#FFFFFF',
            borderRadius: '20px',
            padding: '6px 14px',
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '0.72rem',
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            backdropFilter: 'blur(8px)',
            transition: 'all 0.3s ease',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#FF4BD8';
            e.currentTarget.style.boxShadow = '0 0 14px rgba(255, 75, 216, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(152, 92, 255, 0.4)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <ArrowLeft size={13} color="#985CFF" />
          <span>LOTUS</span>
        </button>

        <button
          type="button"
          onClick={handleToggleAudio}
          aria-label={isAudioMuted ? 'Turn detective sound on' : 'Mute sound'}
          style={{
            background: 'rgba(12, 9, 24, 0.65)',
            border: '1px solid rgba(152, 92, 255, 0.4)',
            color: isAudioMuted ? 'rgba(255, 255, 255, 0.5)' : '#FFBF69',
            borderRadius: '20px',
            padding: '6px 14px',
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: '0.72rem',
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            backdropFilter: 'blur(8px)',
            transition: 'all 0.3s ease',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#FF4BD8';
            e.currentTarget.style.color = '#FFFFFF';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(152, 92, 255, 0.4)';
            e.currentTarget.style.color = isAudioMuted ? 'rgba(255, 255, 255, 0.5)' : '#FFBF69';
          }}
        >
          {isAudioMuted ? <VolumeX size={13} /> : <Volume2 size={13} color="#FFBF69" />}
          <span>{isAudioMuted ? 'SOUND: OFF' : 'SOUND: ON'}</span>
        </button>
      </div>

      {/* Main Console Frame (Matched exactly to reference proportions) */}
      <div
        style={{
          width: '100%',
          maxWidth: '460px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          zIndex: 30,
          opacity: isLoaded ? 1 : 0,
          transform: isLoaded ? 'translateY(0px)' : 'translateY(16px)',
          transition: 'opacity 0.65s cubic-bezier(0.16, 1, 0.3, 1), transform 0.65s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* ========================================================
            1. FULL-WIDTH SEAMLESS DORAEMON DETECTIVE ARTWORK
            (Identical to the attached reference image)
        ======================================================== */}
        <div
          style={{
            width: '100%',
            position: 'relative',
            marginTop: '-6px',
            marginBottom: '4px',
            userSelect: 'none',
          }}
        >
          <img
            src="/doraemon-hero-seamless.png"
            alt="Doraemon Detective at wooden desk investigating the true Hippopotamus"
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              objectFit: 'cover',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* ========================================================
            2. CINEMATIC TYPOGRAPHY & HEART DIVIDER
        ======================================================== */}
        <div
          style={{
            textAlign: 'center',
            width: '100%',
            marginTop: '-12px',
            marginBottom: '16px',
            padding: '0 8px',
          }}
        >
          {/* Main Title */}
          <h1
            style={{
              fontFamily: "'Space Grotesk', 'Sora', sans-serif",
              fontWeight: 800,
              fontSize: 'clamp(1.3rem, 4.2vw, 1.85rem)',
              lineHeight: 1.22,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#FFFFFF',
              margin: '0 0 6px 0',
              textShadow:
                '0 0 16px rgba(152, 92, 255, 0.85), 0 0 32px rgba(152, 92, 255, 0.45), 0 0 50px rgba(255, 75, 216, 0.3)',
            }}
          >
            THE HIPPOPOTAMUS IDENTITY TEST
          </h1>

          {/* Supporting Message */}
          <p
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 'clamp(0.72rem, 2.2vw, 0.84rem)',
              fontWeight: 600,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#B8C7FF',
              margin: '0 0 8px 0',
              textShadow: '0 0 12px rgba(49, 91, 255, 0.75)',
            }}
          >
            LET'S FIND OUT IF YOU'RE REALLY THE HIPPOPOTAMUS...
          </p>

          {/* Delicate Divider with Glowing Heart */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              width: '100%',
              margin: '6px 0',
            }}
          >
            <div
              style={{
                flex: 1,
                maxWidth: '90px',
                height: '1px',
                background: 'linear-gradient(90deg, transparent, rgba(152, 92, 255, 0.75))',
              }}
            />
            <span
              style={{
                color: '#FF4BD8',
                fontSize: '0.95rem',
                display: 'inline-block',
                animation: 'heartPulse 2.8s ease-in-out infinite',
              }}
            >
              ♡
            </span>
            <div
              style={{
                flex: 1,
                maxWidth: '90px',
                height: '1px',
                background: 'linear-gradient(90deg, rgba(152, 92, 255, 0.75), transparent)',
              }}
            />
          </div>
        </div>

        {/* ========================================================
            3. PASSWORD INPUT BOX
        ======================================================== */}

        {/* Sleek Rounded Rectangular Password Input Box */}
        <div
          style={{
            width: '100%',
            maxWidth: '360px',
            position: 'relative',
            marginBottom: '8px',
          }}
        >
          <div
            onClick={() => inputRef.current?.focus()}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '13px 18px',
              borderRadius: '14px',
              backgroundColor: 'rgba(10, 8, 22, 0.85)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border:
                status === 'SUCCESS'
                  ? '1.5px solid #FFBF69'
                  : status === 'ERROR'
                  ? '1.5px solid #FF4B72'
                  : '1.5px solid rgba(152, 92, 255, 0.65)',
              boxShadow:
                status === 'SUCCESS'
                  ? '0 0 28px rgba(255, 191, 105, 0.7), 0 0 45px rgba(255, 75, 216, 0.35)'
                  : status === 'ERROR'
                  ? '0 0 24px rgba(255, 75, 114, 0.6)'
                  : '0 0 22px rgba(152, 92, 255, 0.32), inset 0 0 10px rgba(152, 92, 255, 0.1)',
              animation: status === 'ERROR' ? 'errorShakeAnim 0.45s ease' : 'none',
              transition: 'border-color 0.35s ease, box-shadow 0.35s ease',
              cursor: 'text',
            }}
          >
            {/* Left Lock Icon */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: status === 'SUCCESS' ? '#FFBF69' : '#985CFF',
                filter: status === 'SUCCESS' ? 'drop-shadow(0 0 8px #FFBF69)' : 'drop-shadow(0 0 8px #985CFF)',
                transition: 'color 0.35s ease, filter 0.35s ease',
              }}
            >
              {status === 'SUCCESS' ? <Unlock size={20} /> : <Lock size={20} />}
            </div>

            {/* Password Display (Masked Dots or Digits) */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '26px',
                padding: '0 12px',
                position: 'relative',
              }}
            >
              {/* Hidden actual input for physical & virtual keyboards */}
              <input
                ref={inputRef}
                type={showPassword ? 'text' : 'password'}
                inputMode="numeric"
                pattern="[0-9]*"
                value={password}
                onChange={(e) => {
                  if (status === 'SUCCESS') return;
                  setStatus('IDLE');
                  const val = e.target.value.replace(/\D/g, '');
                  setPassword(val);
                }}
                onKeyDown={handleKeyDown}
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: 0,
                  width: '100%',
                  height: '100%',
                  cursor: 'text',
                }}
                aria-label="Secret Code Input"
              />

              {/* Visual Representation */}
              {password.length === 0 ? (
                <span
                  style={{
                    color: 'rgba(255, 255, 255, 0.25)',
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: '0.85rem',
                    letterSpacing: '0.2em',
                    userSelect: 'none',
                  }}
                >
                  ••••••••
                </span>
              ) : showPassword ? (
                <span
                  style={{
                    fontFamily: "'Space Grotesk', monospace",
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    letterSpacing: '0.28em',
                    color: '#FFFFFF',
                    textShadow: '0 0 10px rgba(152, 92, 255, 0.8)',
                  }}
                >
                  {password}
                </span>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '9px',
                  }}
                >
                  {Array.from({ length: password.length }).map((_, i) => (
                    <span
                      key={i}
                      style={{
                        display: 'inline-block',
                        width: '10px',
                        height: '10px',
                        borderRadius: '50%',
                        backgroundColor: status === 'SUCCESS' ? '#FFBF69' : '#985CFF',
                        boxShadow:
                          status === 'SUCCESS'
                            ? '0 0 10px #FFBF69, 0 0 18px #FFBF69'
                            : '0 0 10px #985CFF, 0 0 16px #985CFF',
                        transition: 'background-color 0.3s ease, box-shadow 0.3s ease',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right Eye (Toggle Show/Hide) Icon */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowPassword(!showPassword);
                celestialAudio.playKeyPress();
              }}
              aria-label={showPassword ? 'Hide code' : 'Show code'}
              style={{
                background: 'transparent',
                border: 'none',
                color: showPassword ? '#FFBF69' : 'rgba(255, 255, 255, 0.5)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '4px',
                transition: 'color 0.25s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#FFFFFF';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = showPassword ? '#FFBF69' : 'rgba(255, 255, 255, 0.5)';
              }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Dedicated Feedback Slot (No overlap with keypad!) */}
        <div
          style={{
            minHeight: '26px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            marginBottom: '6px',
          }}
        >
          {status === 'ERROR' && (
            <p
              style={{
                color: '#FF4B72',
                fontSize: '0.74rem',
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                textShadow: '0 0 10px rgba(255, 75, 114, 0.6)',
                margin: 0,
              }}
            >
              {errorMessage}
            </p>
          )}

          {status === 'SUCCESS' && (
            <p
              style={{
                color: '#FFBF69',
                fontSize: '0.84rem',
                fontFamily: "'Space Grotesk', sans-serif",
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                textShadow: '0 0 14px rgba(255, 191, 105, 0.8)',
                margin: 0,
              }}
            >
              IDENTITY CONFIRMED: THE ONE TRUE HIPPOPOTAMUS 🦛✨
            </p>
          )}
        </div>

        {/* ========================================================
            4. CUSTOM NUMERIC KEYPAD (Exactly matching reference layout)
        ======================================================== */}
        <div
          style={{
            width: '100%',
            maxWidth: '300px',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          {/* Row 1 */}
          {['1', '2', '3'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleAddDigit(digit)}
              aria-label={`Digit ${digit}`}
              style={{
                background: 'rgba(16, 12, 34, 0.7)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(152, 92, 255, 0.38)',
                borderRadius: '10px',
                height: '52px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '1.28rem',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5), inset 0 0 8px rgba(152, 92, 255, 0.08)',
                transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                userSelect: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#FF4BD8';
                e.currentTarget.style.backgroundColor = 'rgba(32, 20, 60, 0.85)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 0 16px rgba(255, 75, 216, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(152, 92, 255, 0.38)';
                e.currentTarget.style.backgroundColor = 'rgba(16, 12, 34, 0.7)';
                e.currentTarget.style.transform = 'translateY(0px)';
                e.currentTarget.style.boxShadow =
                  '0 4px 12px rgba(0, 0, 0, 0.5), inset 0 0 8px rgba(152, 92, 255, 0.08)';
              }}
            >
              {digit}
            </button>
          ))}

          {/* Row 2 */}
          {['4', '5', '6'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleAddDigit(digit)}
              aria-label={`Digit ${digit}`}
              style={{
                background: 'rgba(16, 12, 34, 0.7)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(152, 92, 255, 0.38)',
                borderRadius: '10px',
                height: '52px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '1.28rem',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5), inset 0 0 8px rgba(152, 92, 255, 0.08)',
                transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                userSelect: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#FF4BD8';
                e.currentTarget.style.backgroundColor = 'rgba(32, 20, 60, 0.85)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 0 16px rgba(255, 75, 216, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(152, 92, 255, 0.38)';
                e.currentTarget.style.backgroundColor = 'rgba(16, 12, 34, 0.7)';
                e.currentTarget.style.transform = 'translateY(0px)';
                e.currentTarget.style.boxShadow =
                  '0 4px 12px rgba(0, 0, 0, 0.5), inset 0 0 8px rgba(152, 92, 255, 0.08)';
              }}
            >
              {digit}
            </button>
          ))}

          {/* Row 3 */}
          {['7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleAddDigit(digit)}
              aria-label={`Digit ${digit}`}
              style={{
                background: 'rgba(16, 12, 34, 0.7)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(152, 92, 255, 0.38)',
                borderRadius: '10px',
                height: '52px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '1.28rem',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5), inset 0 0 8px rgba(152, 92, 255, 0.08)',
                transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                userSelect: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#FF4BD8';
                e.currentTarget.style.backgroundColor = 'rgba(32, 20, 60, 0.85)';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 0 16px rgba(255, 75, 216, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(152, 92, 255, 0.38)';
                e.currentTarget.style.backgroundColor = 'rgba(16, 12, 34, 0.7)';
                e.currentTarget.style.transform = 'translateY(0px)';
                e.currentTarget.style.boxShadow =
                  '0 4px 12px rgba(0, 0, 0, 0.5), inset 0 0 8px rgba(152, 92, 255, 0.08)';
              }}
            >
              {digit}
            </button>
          ))}

          {/* Row 4 (Clear, Centered 0, Backspace) */}
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear code"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(255, 75, 216, 0.75)',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              userSelect: 'none',
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#FF4BD8';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'rgba(255, 75, 216, 0.75)';
            }}
          >
            CLEAR
          </button>

          {/* Centered 0 Button */}
          <button
            type="button"
            onClick={() => handleAddDigit('0')}
            aria-label="Digit 0"
            style={{
              background: 'rgba(16, 12, 34, 0.7)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(152, 92, 255, 0.38)',
              borderRadius: '10px',
              height: '52px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: '1.28rem',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5), inset 0 0 8px rgba(152, 92, 255, 0.08)',
              transition: 'all 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
              userSelect: 'none',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#FF4BD8';
              e.currentTarget.style.backgroundColor = 'rgba(32, 20, 60, 0.85)';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 0 16px rgba(255, 75, 216, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'rgba(152, 92, 255, 0.38)';
              e.currentTarget.style.backgroundColor = 'rgba(16, 12, 34, 0.7)';
              e.currentTarget.style.transform = 'translateY(0px)';
              e.currentTarget.style.boxShadow =
                '0 4px 12px rgba(0, 0, 0, 0.5), inset 0 0 8px rgba(152, 92, 255, 0.08)';
            }}
          >
            0
          </button>

          {/* Backspace Button */}
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Backspace"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'rgba(184, 199, 255, 0.75)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              userSelect: 'none',
              transition: 'color 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#FFFFFF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'rgba(184, 199, 255, 0.75)';
            }}
          >
            <Delete size={22} />
          </button>
        </div>

        {/* ========================================================
            5. SUBMIT ACTION BUTTON (Identical to reference image)
        ======================================================== */}
        <button
          type="button"
          onClick={handleSubmit}
          style={{
            width: '100%',
            maxWidth: '280px',
            padding: '13px 24px',
            borderRadius: '26px',
            background:
              status === 'SUCCESS'
                ? 'rgba(255, 191, 105, 0.22)'
                : 'rgba(10, 7, 20, 0.8)',
            backdropFilter: 'blur(12px)',
            border:
              status === 'SUCCESS'
                ? '1.5px solid #FFBF69'
                : '1.5px solid rgba(152, 92, 255, 0.65)',
            color: status === 'SUCCESS' ? '#FFBF69' : '#FFFFFF',
            fontFamily: "'Space Grotesk', 'Sora', sans-serif",
            fontSize: '0.88rem',
            fontWeight: 700,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            boxShadow:
              status === 'SUCCESS'
                ? '0 0 30px rgba(255, 191, 105, 0.7), 0 0 50px rgba(255, 75, 216, 0.4)'
                : '0 0 20px rgba(152, 92, 255, 0.35), inset 0 0 10px rgba(152, 92, 255, 0.1)',
            transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#FF4BD8';
            e.currentTarget.style.backgroundColor = 'rgba(28, 16, 52, 0.85)';
            e.currentTarget.style.boxShadow =
              '0 0 26px rgba(255, 75, 216, 0.55), 0 0 40px rgba(152, 92, 255, 0.35)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor =
              status === 'SUCCESS' ? '#FFBF69' : 'rgba(152, 92, 255, 0.65)';
            e.currentTarget.style.backgroundColor =
              status === 'SUCCESS'
                ? 'rgba(255, 191, 105, 0.22)'
                : 'rgba(10, 7, 20, 0.8)';
            e.currentTarget.style.boxShadow =
              status === 'SUCCESS'
                ? '0 0 30px rgba(255, 191, 105, 0.7), 0 0 50px rgba(255, 75, 216, 0.4)'
                : '0 0 20px rgba(152, 92, 255, 0.35), inset 0 0 10px rgba(152, 92, 255, 0.1)';
            e.currentTarget.style.transform = 'translateY(0px)';
          }}
        >
          <span>{status === 'SUCCESS' ? 'VERIFIED' : 'SUBMIT'}</span>
          <span style={{ fontSize: '1.1em' }}>→</span>
        </button>
      </div>
    </div>
  );
};

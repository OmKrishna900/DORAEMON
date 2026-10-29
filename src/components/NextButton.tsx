import React, { useState } from 'react';

interface NextButtonProps {
  isVisible: boolean;
  onClick: () => void;
}

export const NextButton: React.FC<NextButtonProps> = ({ isVisible, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const handleClick = () => {
    if (isPressed) return;
    setIsPressed(true);

    // Brief luminous response before transitioning
    setTimeout(() => {
      onClick();
    }, 450);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 'clamp(28px, 5vh, 48px)',
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 40,
        pointerEvents: isVisible ? 'auto' : 'none',
      }}
    >
      <button
        type="button"
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setIsPressed(false);
        }}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        aria-label="Proceed to next screen"
        tabIndex={isVisible ? 0 : -1}
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible
            ? isPressed
              ? 'scale(0.97) translateY(0px)'
              : isHovered
              ? 'translateY(-2px)'
              : 'translateY(0px)'
            : 'translateY(28px)',
          transition:
            'opacity 1.2s cubic-bezier(0.16, 1, 0.3, 1), transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.4s ease, box-shadow 0.4s ease, background-color 0.4s ease',
          backgroundColor: isPressed
            ? 'rgba(255, 67, 215, 0.18)'
            : isHovered
            ? 'rgba(15, 6, 30, 0.85)'
            : 'rgba(5, 2, 10, 0.65)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: isPressed
            ? '1px solid #FFD98A'
            : isHovered
            ? '1px solid rgba(255, 67, 215, 0.9)'
            : '1px solid rgba(139, 92, 255, 0.55)',
          color: '#FFFFFF',
          fontFamily: "'Space Grotesk', 'Sora', sans-serif",
          fontWeight: 600,
          fontSize: 'clamp(0.88rem, 1.35vw, 1.05rem)',
          letterSpacing: '0.24em',
          textTransform: 'uppercase',
          padding: '14px 44px',
          borderRadius: '6px',
          cursor: isVisible ? 'pointer' : 'default',
          boxShadow: isPressed
            ? '0 0 35px rgba(255, 217, 138, 0.9), 0 0 65px rgba(255, 67, 215, 0.75)'
            : isHovered
            ? '0 0 28px rgba(255, 67, 215, 0.5), 0 0 45px rgba(139, 92, 255, 0.35), inset 0 0 16px rgba(255, 67, 215, 0.2)'
            : '0 0 18px rgba(139, 92, 255, 0.28), inset 0 0 10px rgba(139, 92, 255, 0.12)',
          outline: isFocused ? '2px solid #FFD98A' : 'none',
          outlineOffset: '4px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          userSelect: 'none',
        }}
      >
        <span>NEXT</span>
        <span
          style={{
            display: 'inline-block',
            transform: isHovered ? 'translateX(5px)' : 'translateX(0px)',
            transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            fontSize: '1.15em',
            lineHeight: 1,
            color: isHovered ? '#FFD98A' : '#FFFFFF',
          }}
        >
          →
        </span>
      </button>
    </div>
  );
};

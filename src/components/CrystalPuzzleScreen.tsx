import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Sparkles,
  Eye,
  EyeOff,
  Volume2,
  VolumeX,
  ArrowRight,
  Shuffle,
  ShieldCheck,
  Gem,
} from 'lucide-react';
import { phase16Config } from '../config/phase16.config';
import { celestialAudio } from '../utils/audio';
import { SilenceAtmosphere } from './SilenceAtmosphere';

interface CrystalPuzzleScreenProps {
  onProceedToPhase17: () => void;
  onBackToPhase15: () => void;
  onBackToLotus: () => void;
  onUnlockPhase17: () => void;
  isPhase17Unlocked: boolean;
}

interface PuzzlePiece {
  id: number; // Correct target position (0..11)
  originalCol: number;
  originalRow: number;
  currentPos: number; // Current grid slot (0..11)
}

export const CrystalPuzzleScreen: React.FC<CrystalPuzzleScreenProps> = ({
  onProceedToPhase17,
  onBackToPhase15,
  onBackToLotus,
  onUnlockPhase17,
  isPhase17Unlocked,
}) => {
  // Screen Stage: 'INTRO' -> 'PLAYING' -> 'COMPLETED'
  const [stage, setStage] = useState<'INTRO' | 'PLAYING' | 'COMPLETED'>('INTRO');

  // Audio mute state
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(true);

  // Puzzle State
  const [pieces, setPieces] = useState<PuzzlePiece[]>([]);
  const [selectedPieceId, setSelectedPieceId] = useState<number | null>(null);
  const [isPeeking, setIsPeeking] = useState<boolean>(false);
  const [movesCount, setMovesCount] = useState<number>(0);
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  const [imageSrc, setImageSrc] = useState<string>(phase16Config.imagePath);

  const { gridCols, gridRows, totalPieces } = phase16Config;

  // Initialize and shuffle puzzle pieces (guaranteed solvable swap arrangement)
  const initializePuzzle = useCallback(() => {
    const basePieces: PuzzlePiece[] = [];
    for (let r = 0; r < gridRows; r++) {
      for (let c = 0; c < gridCols; c++) {
        const id = r * gridCols + c;
        basePieces.push({
          id,
          originalCol: c,
          originalRow: r,
          currentPos: id,
        });
      }
    }

    // Generate random permutation with at most 1 piece in original place
    const positions = Array.from({ length: totalPieces }, (_, i) => i);
    let attempts = 0;
    while (attempts < 50) {
      // Fisher-Yates shuffle
      for (let i = positions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [positions[i], positions[j]] = [positions[j], positions[i]];
      }
      const matchCount = positions.filter((pos, idx) => pos === idx).length;
      if (matchCount <= 2) break;
      attempts++;
    }

    const shuffled = basePieces.map((piece, idx) => ({
      ...piece,
      currentPos: positions[idx],
    }));

    setPieces(shuffled);
    setSelectedPieceId(null);
    setMovesCount(0);
  }, [gridCols, gridRows, totalPieces]);

  // Initial setup on mount
  useEffect(() => {
    initializePuzzle();
  }, [initializePuzzle]);

  // Pre-validate image loading with fallback
  useEffect(() => {
    const img = new Image();
    img.src = phase16Config.imagePath;
    img.onload = () => setImageLoaded(true);
    img.onerror = () => {
      setImageSrc(phase16Config.fallbackImagePath);
      const fallbackImg = new Image();
      fallbackImg.src = phase16Config.fallbackImagePath;
      fallbackImg.onload = () => setImageLoaded(true);
    };
  }, []);

  // Calculate correctly placed pieces
  const correctCount = useMemo(() => {
    return pieces.filter((p) => p.currentPos === p.id).length;
  }, [pieces]);

  const isSolved = correctCount === totalPieces && totalPieces > 0;

  // Trigger completion sequence when all pieces match
  useEffect(() => {
    if (stage === 'PLAYING' && isSolved) {
      if (isAudioEnabled) {
        celestialAudio.playSuccess();
        celestialAudio.playChime(784);
      }
      onUnlockPhase17();
      const timer = setTimeout(() => {
        setStage('COMPLETED');
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [isSolved, stage, isAudioEnabled, onUnlockPhase17]);

  // Sound chime helper
  const triggerChime = (freq: number) => {
    if (!isAudioEnabled) return;
    celestialAudio.playChime(freq);
  };

  // Swap two pieces by their unique piece IDs
  const swapPieces = useCallback(
    (pieceIdA: number, pieceIdB: number) => {
      if (pieceIdA === pieceIdB) {
        setSelectedPieceId(null);
        return;
      }

      setPieces((prev) => {
        const pieceA = prev.find((p) => p.id === pieceIdA);
        const pieceB = prev.find((p) => p.id === pieceIdB);
        if (!pieceA || !pieceB) return prev;

        const posA = pieceA.currentPos;
        const posB = pieceB.currentPos;

        // Check if either piece lands in its correct slot
        const pieceANewCorrect = posB === pieceA.id;
        const pieceBNewCorrect = posA === pieceB.id;

        if (pieceANewCorrect || pieceBNewCorrect) {
          triggerChime(660);
        } else {
          triggerChime(440);
        }

        return prev.map((p) => {
          if (p.id === pieceIdA) return { ...p, currentPos: posB };
          if (p.id === pieceIdB) return { ...p, currentPos: posA };
          return p;
        });
      });

      setMovesCount((m) => m + 1);
      setSelectedPieceId(null);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isAudioEnabled]
  );

  // Handle click / tap on a slot
  const handleSlotClick = (pieceAtSlot: PuzzlePiece) => {
    if (stage !== 'PLAYING') return;

    if (selectedPieceId === null) {
      setSelectedPieceId(pieceAtSlot.id);
      triggerChime(520);
    } else {
      swapPieces(selectedPieceId, pieceAtSlot.id);
    }
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, pieceId: number) => {
    e.dataTransfer.setData('text/plain', String(pieceId));
    e.dataTransfer.effectAllowed = 'move';
    setSelectedPieceId(pieceId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetPieceId: number) => {
    e.preventDefault();
    const sourceIdStr = e.dataTransfer.getData('text/plain');
    if (!sourceIdStr) return;
    const sourcePieceId = parseInt(sourceIdStr, 10);
    if (!isNaN(sourcePieceId)) {
      swapPieces(sourcePieceId, targetPieceId);
    }
  };

  // Map slots [0..11] to the pieces currently occupying them
  const slotPieces = useMemo(() => {
    const slots = new Array<PuzzlePiece>(totalPieces);
    pieces.forEach((p) => {
      slots[p.currentPos] = p;
    });
    return slots;
  }, [pieces, totalPieces]);

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '100%',
        backgroundColor: phase16Config.colors.background,
        color: '#F8FAFC',
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        overflowX: 'hidden',
        overflowY: 'auto',
        WebkitOverflowScrolling: 'touch',
        touchAction: 'pan-y',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <SilenceAtmosphere />

      {/* Crystal specular lighting background aura */}
      <div
        style={{
          position: 'fixed',
          top: '-10%',
          right: '-5%',
          width: 'clamp(320px, 50vw, 700px)',
          height: 'clamp(320px, 50vw, 700px)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(56, 189, 248, 0.08) 0%, rgba(129, 140, 248, 0.05) 45%, transparent 75%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />
      <div
        style={{
          position: 'fixed',
          bottom: '-15%',
          left: '-10%',
          width: 'clamp(300px, 45vw, 600px)',
          height: 'clamp(300px, 45vw, 600px)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(147, 197, 253, 0.06) 0%, rgba(15, 23, 42, 0.4) 60%, transparent 80%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* ========================================================= */}
      {/* PERSISTENT HEADER BAR */}
      {/* ========================================================= */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 80,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'max(12px, env(safe-area-inset-top, 12px)) 16px 12px 16px',
          background: 'rgba(3, 5, 12, 0.92)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: '1px solid rgba(186, 230, 253, 0.15)',
          boxSizing: 'border-box',
        }}
      >
        {/* Left: Back to Phase 15 & Home */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={onBackToPhase15}
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(186, 230, 253, 0.22)',
              color: '#BAE6FD',
              borderRadius: '8px',
              padding: '7px 12px',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s ease',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
            title="Return to Phase 15"
          >
            <ArrowLeft size={13} />
            <span>PHASE 15</span>
          </button>

          <button
            onClick={onBackToLotus}
            style={{
              background: 'transparent',
              border: '1px solid rgba(148, 163, 184, 0.15)',
              color: '#64748B',
              borderRadius: '8px',
              padding: '7px 10px',
              fontSize: '11px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
            title="Return to Lotus"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">HOME</span>
          </button>
        </div>

        {/* Center: Phase Title */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            color: '#38BDF8',
            textTransform: 'uppercase',
            fontFamily: "'Space Grotesk', monospace",
          }}
        >
          <Gem size={12} color="#38BDF8" />
          <span>PHASE 16 // THE CRYSTAL PUZZLE</span>
        </div>

        {/* Right: Sound Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            onClick={() => setIsAudioEnabled((prev) => !prev)}
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(186, 230, 253, 0.2)',
              color: isAudioEnabled ? '#38BDF8' : '#64748B',
              borderRadius: '8px',
              padding: '7px 10px',
              fontSize: '11px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontFamily: "'Space Grotesk', sans-serif",
            }}
            title={isAudioEnabled ? 'Mute crystal chimes' : 'Unmute crystal chimes'}
          >
            {isAudioEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
          </button>
        </div>
      </header>

      {/* ========================================================= */}
      {/* STAGE 1: CINEMATIC OPENING EXPERIENCE */}
      {/* ========================================================= */}
      {stage === 'INTRO' && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'max(90px, 14vh) 24px 48px 24px',
            textAlign: 'center',
            position: 'relative',
            zIndex: 10,
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              maxWidth: '560px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              animation: 'fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Editorial Badge */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 16px',
                borderRadius: '999px',
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                color: '#38BDF8',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: '28px',
                boxShadow: '0 4px 20px rgba(56, 189, 248, 0.2)',
                fontFamily: "'Space Grotesk', monospace",
              }}
            >
              <Sparkles size={12} color="#38BDF8" />
              <span>{phase16Config.openingLabel}</span>
            </div>

            {/* Main Headline */}
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                fontSize: 'clamp(28px, 6vw, 44px)',
                fontWeight: 700,
                lineHeight: 1.2,
                letterSpacing: '-0.01em',
                color: '#F8FAFC',
                margin: '0 0 20px 0',
                textShadow: '0 4px 30px rgba(0, 0, 0, 0.9)',
              }}
            >
              {phase16Config.openingHeadline}
            </h1>

            {/* Supporting Message */}
            <p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: 'clamp(15px, 2.5vw, 17px)',
                color: '#CBD5E1',
                lineHeight: 1.65,
                margin: '0 0 36px 0',
                maxWidth: '480px',
              }}
            >
              {phase16Config.openingSupportingText}
            </p>

            {/* Begin Button */}
            <button
              onClick={() => {
                triggerChime(580);
                setStage('PLAYING');
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                padding: '14px 32px',
                borderRadius: '14px',
                background:
                  'linear-gradient(135deg, rgba(56, 189, 248, 0.32) 0%, rgba(56, 189, 248, 0.1) 100%)',
                border: '1px solid rgba(56, 189, 248, 0.6)',
                color: '#F0F9FF',
                fontSize: '13px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                boxShadow: '0 8px 30px rgba(56, 189, 248, 0.25)',
                fontFamily: "'Space Grotesk', sans-serif",
              }}
            >
              <span>{phase16Config.startButtonLabel}</span>
              <ArrowRight size={15} />
            </button>

            {/* Quick jump if already solved in a previous session */}
            {isPhase17Unlocked && (
              <button
                onClick={onProceedToPhase17}
                style={{
                  marginTop: '14px',
                  background: 'transparent',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  color: '#38BDF8',
                  borderRadius: '10px',
                  padding: '8px 18px',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontFamily: "'Space Grotesk', sans-serif",
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                <span>Jump to Unlocked Phase 17</span>
                <ArrowRight size={13} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STAGE 2 & 3: INTERACTIVE PUZZLE & COMPLETION */}
      {/* ========================================================= */}
      {(stage === 'PLAYING' || stage === 'COMPLETED') && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'max(70px, 10vh) 16px 36px 16px',
            position: 'relative',
            zIndex: 10,
            boxSizing: 'border-box',
          }}
        >
          {/* Subtle instruction & status row */}
          <div
            style={{
              width: '100%',
              maxWidth: '420px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
              fontSize: '12px',
              color: '#94A3B8',
              fontFamily: "'Space Grotesk', monospace",
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={12} color="#38BDF8" />
              <span>
                {correctCount} / {totalPieces} in place
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span>Moves: {movesCount}</span>

              {/* Peek Button */}
              <button
                onMouseDown={() => setIsPeeking(true)}
                onMouseUp={() => setIsPeeking(false)}
                onTouchStart={() => setIsPeeking(true)}
                onTouchEnd={() => setIsPeeking(false)}
                style={{
                  background: isPeeking ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(186, 230, 253, 0.25)',
                  color: isPeeking ? '#38BDF8' : '#CBD5E1',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  fontSize: '11px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
                title="Hold to peek at original"
              >
                {isPeeking ? <EyeOff size={11} /> : <Eye size={11} />}
                <span>PEEK</span>
              </button>

              {/* Reshuffle Button */}
              <button
                onClick={() => {
                  triggerChime(400);
                  initializePuzzle();
                }}
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                  color: '#94A3B8',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  fontSize: '11px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
                title="Reshuffle pieces"
              >
                <Shuffle size={11} />
                <span>RESET</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div
            style={{
              width: '100%',
              maxWidth: '420px',
              height: '3px',
              background: 'rgba(255, 255, 255, 0.06)',
              borderRadius: '2px',
              overflow: 'hidden',
              marginBottom: '16px',
            }}
          >
            <div
              style={{
                width: `${(correctCount / totalPieces) * 100}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #38BDF8, #67E8F9)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>

          {/* ======================================================= */}
          {/* THE CRYSTAL PUZZLE BOARD CONTAINER */}
          {/* ======================================================= */}
          <div
            style={{
              position: 'relative',
              width: 'min(86vw, 340px)',
              height: 'calc(min(86vw, 340px) / (508 / 1024))',
              maxHeight: 'min(64vh, 580px)',
              borderRadius: '20px',
              overflow: 'hidden',
              boxShadow:
                stage === 'COMPLETED'
                  ? '0 0 50px rgba(56, 189, 248, 0.5), 0 20px 60px rgba(0, 0, 0, 0.9)'
                  : '0 20px 50px rgba(0, 0, 0, 0.8), 0 0 30px rgba(56, 189, 248, 0.15)',
              border:
                stage === 'COMPLETED'
                  ? '2px solid rgba(103, 232, 249, 0.8)'
                  : '1px solid rgba(186, 230, 253, 0.3)',
              background: '#040714',
              display: 'grid',
              gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
              gridTemplateRows: `repeat(${gridRows}, 1fr)`,
              gap: stage === 'COMPLETED' ? '0px' : '3px',
              padding: stage === 'COMPLETED' ? '0px' : '4px',
              transition: 'all 0.5s ease',
              boxSizing: 'border-box',
            }}
          >
            {/* Peek Ghost Overlay */}
            {isPeeking && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundImage: `url(${imageSrc})`,
                  backgroundSize: '100% 100%',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                  opacity: 0.5,
                  zIndex: 25,
                  pointerEvents: 'none',
                  transition: 'opacity 0.2s ease',
                }}
              />
            )}

            {/* Grid Slots holding pieces */}
            {slotPieces.map((piece, slotIdx) => {
              if (!piece) return <div key={slotIdx} />;

              const isCorrect = piece.currentPos === piece.id;
              const isSelected = selectedPieceId === piece.id;

              // Image background position percentages for this specific piece
              const bgPosX = gridCols > 1 ? (piece.originalCol / (gridCols - 1)) * 100 : 0;
              const bgPosY = gridRows > 1 ? (piece.originalRow / (gridRows - 1)) * 100 : 0;

              return (
                <div
                  key={piece.id}
                  draggable={stage === 'PLAYING'}
                  onDragStart={(e) => handleDragStart(e, piece.id)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, piece.id)}
                  onClick={() => handleSlotClick(piece)}
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    borderRadius: stage === 'COMPLETED' ? '0px' : '10px',
                    overflow: 'hidden',
                    cursor: stage === 'PLAYING' ? 'pointer' : 'default',
                    backgroundImage: imageLoaded ? `url(${imageSrc})` : 'none',
                    backgroundSize: `${gridCols * 100}% ${gridRows * 100}%`,
                    backgroundPosition: `${bgPosX}% ${bgPosY}%`,
                    backgroundRepeat: 'no-repeat',
                    border:
                      stage === 'COMPLETED'
                        ? 'none'
                        : isSelected
                        ? '2px solid #38BDF8'
                        : isCorrect
                        ? '1px solid rgba(103, 232, 249, 0.6)'
                        : '1px solid rgba(186, 230, 253, 0.25)',
                    transform: isSelected ? 'scale(1.04)' : 'scale(1)',
                    boxShadow: isSelected
                      ? '0 0 16px rgba(56, 189, 248, 0.8)'
                      : isCorrect && stage !== 'COMPLETED'
                      ? '0 0 8px rgba(103, 232, 249, 0.25)'
                      : 'none',
                    transition:
                      'transform 0.2s ease, border 0.2s ease, box-shadow 0.2s ease, border-radius 0.4s ease',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                    touchAction: 'none',
                  }}
                >
                  {/* Subtle crystal refraction gloss layer */}
                  {stage !== 'COMPLETED' && (
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(135deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0) 50%, rgba(56, 189, 248, 0.08) 100%)',
                        pointerEvents: 'none',
                      }}
                    />
                  )}

                  {/* Solved lock mark in bottom right */}
                  {isCorrect && stage !== 'COMPLETED' && (
                    <div
                      style={{
                        position: 'absolute',
                        bottom: '4px',
                        right: '4px',
                        width: '6px',
                        height: '6px',
                        borderRadius: '50%',
                        backgroundColor: '#67E8F9',
                        boxShadow: '0 0 8px #67E8F9',
                        pointerEvents: 'none',
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Instruction hint */}
          {stage === 'PLAYING' && (
            <p
              style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: '12px',
                color: '#94A3B8',
                textAlign: 'center',
                margin: '16px 0 0 0',
                maxWidth: '380px',
                lineHeight: 1.5,
              }}
            >
              {phase16Config.instructionText}
            </p>
          )}

          {/* ======================================================= */}
          {/* COMPLETION SUCCESS MODAL / BANNER */}
          {/* ======================================================= */}
          {stage === 'COMPLETED' && (
            <div
              style={{
                marginTop: '20px',
                maxWidth: '440px',
                width: '100%',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                animation: 'fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {/* Unlocked Badge */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '5px 14px',
                  borderRadius: '999px',
                  background: 'rgba(56, 189, 248, 0.12)',
                  border: '1px solid rgba(56, 189, 248, 0.4)',
                  color: '#38BDF8',
                  fontSize: '11px',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                  marginBottom: '10px',
                  fontFamily: "'Space Grotesk', monospace",
                }}
              >
                <ShieldCheck size={12} color="#38BDF8" />
                <span>PHASE 17 UNLOCKED</span>
              </div>

              {/* Completion Headline */}
              <h2
                style={{
                  fontFamily: "'Cormorant Garamond', 'Cinzel', serif",
                  fontSize: 'clamp(22px, 5vw, 32px)',
                  fontWeight: 700,
                  color: '#F8FAFC',
                  margin: '0 0 8px 0',
                  textShadow: '0 2px 16px rgba(56, 189, 248, 0.4)',
                }}
              >
                {phase16Config.completionHeadline}
              </h2>

              {/* Supporting Text */}
              <p
                style={{
                  fontFamily: "'Inter', sans-serif",
                  fontSize: '14px',
                  color: '#CBD5E1',
                  margin: '0 0 20px 0',
                  lineHeight: 1.5,
                }}
              >
                {phase16Config.completionSupportingText}
              </p>

              {/* Unlocked CTA: Continue to Phase 17 */}
              <button
                onClick={onProceedToPhase17}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '14px 28px',
                  borderRadius: '12px',
                  background:
                    'linear-gradient(135deg, rgba(56, 189, 248, 0.35) 0%, rgba(56, 189, 248, 0.12) 100%)',
                  border: '1px solid rgba(56, 189, 248, 0.65)',
                  color: '#F0F9FF',
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 8px 24px rgba(56, 189, 248, 0.3)',
                  fontFamily: "'Space Grotesk', sans-serif",
                }}
              >
                <span>{phase16Config.continueButtonLabel}</span>
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

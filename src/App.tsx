import { useState, useEffect } from 'react';
import { CinematicIntro } from './components/CinematicIntro';
import { DetectiveScreen } from './components/DetectiveScreen';
import { MemoryScreen } from './components/MemoryScreen';
import { SuspiciousSilenceScreen } from './components/SuspiciousSilenceScreen';
import { RoastArchiveScreen } from './components/RoastArchiveScreen';
import { IrritationDepartmentScreen } from './components/IrritationDepartmentScreen';
import { DoraemonProtocolScreen } from './components/DoraemonProtocolScreen';
import { ClassifiedIncidentScreen } from './components/ClassifiedIncidentScreen';
import { Phase9Placeholder } from './components/Phase9Placeholder';
import { GarbaChroniclesScreen } from './components/GarbaChroniclesScreen';
import { Phase10Placeholder } from './components/Phase10Placeholder';
import { MemoriesForeverScreen } from './components/MemoriesForeverScreen';
import { SilenceChangedEverythingScreen } from './components/SilenceChangedEverythingScreen';
import { FeelingsUnexplainedScreen } from './components/FeelingsUnexplainedScreen';
import { SaturationPointScreen } from './components/SaturationPointScreen';
import { LittleWorldScreen } from './components/LittleWorldScreen';
import { ChildishnessMissedScreen } from './components/ChildishnessMissedScreen';
import { CrystalPuzzleScreen } from './components/CrystalPuzzleScreen';
import { NicknamesPostcardLetterScreen } from './components/NicknamesPostcardLetterScreen';
import { DivinePauseScreen } from './components/DivinePauseScreen';
import { ThingsWeGiveScreen } from './components/ThingsWeGiveScreen';
import { ChoiceChamberScreen } from './components/ChoiceChamberScreen';
import { FinalChapterScreen } from './components/FinalChapterScreen';
import { LightSweep } from './components/LightSweep';
import { GoldenTransition } from './components/GoldenTransition';
import { soundManager } from './utils/soundManager';
import './App.css';

export type AppScreen =
  | 'LOTUS'
  | 'DETECTIVE'
  | 'MEMORY'
  | 'SUSPICIOUS_SILENCE'
  | 'ROAST_ARCHIVE'
  | 'IRRITATION_DEPARTMENT'
  | 'DORAEMON_PROTOCOL'
  | 'CLASSIFIED_INCIDENT'
  | 'GARBA_CHRONICLES'
  | 'MEMORIES_FOREVER'
  | 'SILENCE_CHANGED_EVERYTHING'
  | 'FEELINGS_UNEXPLAINED'
  | 'SATURATION_POINT'
  | 'LITTLE_WORLD'
  | 'CHILDISHNESS_MISSED'
  | 'CRYSTAL_PUZZLE'
  | 'NICKNAMES_POSTCARD_LETTER'
  | 'DIVINE_PAUSE'
  | 'THINGS_WE_GIVE'
  | 'CHOICE_CHAMBER'
  | 'FINAL_CHAPTER'
  | 'PHASE_21_PLACEHOLDER'
  | 'PHASE_20_PLACEHOLDER'
  | 'PHASE_19_PLACEHOLDER'
  | 'PHASE_18_PLACEHOLDER'
  | 'PHASE_17_PLACEHOLDER'
  | 'PHASE_16_PLACEHOLDER'
  | 'PHASE_15_PLACEHOLDER'
  | 'PHASE_14_PLACEHOLDER'
  | 'PHASE_13_PLACEHOLDER'
  | 'PHASE_12_PLACEHOLDER'
  | 'PHASE_11_PLACEHOLDER'
  | 'PHASE_10_PLACEHOLDER'
  | 'PHASE_9_PLACEHOLDER';

export function App() {
  const [screen, setScreen] = useState<AppScreen>('LOTUS');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionMode, setTransitionMode] = useState<'VIOLET_SWEEP' | 'GOLDEN_DISSOLVE'>('VIOLET_SWEEP');
  const [screenOpacity, setScreenOpacity] = useState(1);
  const [isPhase17Unlocked, setIsPhase17Unlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem('phase17_unlocked') === 'true';
    } catch {
      return false;
    }
  });

  const handleUnlockPhase17 = () => {
    setIsPhase17Unlocked(true);
    try {
      localStorage.setItem('phase17_unlocked', 'true');
    } catch {
      // Ignore storage errors
    }
  };

  // Preload and cache all soundtracks on app mount
  useEffect(() => {
    soundManager.preloadAll();
  }, []);

  // Transition: Lotus -> Detective
  const handleNavigateToDetective = () => {
    soundManager.stopAllPhaseAudio();
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('DETECTIVE');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Transition: Detective -> Memory (1.4s)
  const handleNavigateToMemory = () => {
    // Prime and play Phase 3 audio directly in the user click context
    soundManager.playPhaseAudio('MEMORY', true);
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('MEMORY');
      setScreenOpacity(1);
    }, 650);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 1450);
  };

  // Transition: Memory -> Suspicious Silence (Phase 4)
  const handleNavigateToSuspiciousSilence = () => {
    soundManager.pausePhaseAudio('MEMORY', true);
    soundManager.playPhaseAudio('SUSPICIOUS_SILENCE', true);
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('SUSPICIOUS_SILENCE');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Transition: Suspicious Silence -> Roast Archive (Phase 5)
  const handleNavigateToRoastArchive = () => {
    soundManager.pausePhaseAudio('SUSPICIOUS_SILENCE', true);
    soundManager.playPhaseAudio('ROAST_ARCHIVE', true);
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('ROAST_ARCHIVE');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Transition: Roast Archive -> Irritation Department (Phase 6)
  const handleNavigateToPhase6 = () => {
    soundManager.stopAllPhaseAudio();
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('IRRITATION_DEPARTMENT');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Transition: Irritation Department -> Doraemon Protocol (Phase 7)
  const handleNavigateToPhase7 = () => {
    soundManager.stopAllPhaseAudio();
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('DORAEMON_PROTOCOL');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Transition: Doraemon Protocol -> Classified Incident (Phase 8)
  const handleNavigateToPhase8 = () => {
    soundManager.stopAllPhaseAudio();
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('CLASSIFIED_INCIDENT');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Transition: Classified Incident -> Phase 9 (Garba Chronicles)
  const handleNavigateToPhase9 = () => {
    soundManager.playPhaseAudio('GARBA_CHRONICLES', true);
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('GARBA_CHRONICLES');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Transition: Phase 9 -> Phase 10 (Memories Forever)
  const handleNavigateToPhase10 = () => {
    soundManager.stopAllPhaseAudio();
    soundManager.playPhaseAudio('PHASE_10', true);
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('MEMORIES_FOREVER');
      setScreenOpacity(1);
    }, 500);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 1100);
  };

  // Transition: Phase 10 -> Phase 11 (The Silence That Changed Everything)
  const handleNavigateToPhase11 = () => {
    // Prime and start Phase 11 soundtrack synchronously in user click gesture
    soundManager.playPhaseAudio('PHASE_11', true);
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('SILENCE_CHANGED_EVERYTHING');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Transition: Phase 11 -> Phase 12 (Feelings I Never Knew How To Explain)
  const handleNavigateToPhase12 = () => {
    soundManager.pausePhaseAudio('PHASE_11', true);
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('FEELINGS_UNEXPLAINED');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Back navigation: Phase 12 -> Phase 11
  const handleBackToPhase11 = () => {
    soundManager.playPhaseAudio('PHASE_11', true);
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('SILENCE_CHANGED_EVERYTHING');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 850);
  };

  // Transition: Phase 12 -> Phase 13 (The Saturation Point)
  const handleNavigateToPhase13 = () => {
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('SATURATION_POINT');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Back navigation: Phase 13 -> Phase 12
  const handleBackToPhase12 = () => {
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('FEELINGS_UNEXPLAINED');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Transition: Phase 13 -> Phase 14 (The Little World)
  const handleNavigateToPhase14 = () => {
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('LITTLE_WORLD');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Back navigation: Phase 14 -> Phase 13
  const handleBackToPhase13 = () => {
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('SATURATION_POINT');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Transition: Phase 14 -> Phase 15 (The Childishness I Still Miss)
  const handleNavigateToPhase15 = () => {
    soundManager.playPhaseAudio('PHASE_15', true);
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('CHILDISHNESS_MISSED');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Back navigation: Phase 15 -> Phase 14
  const handleBackToPhase14 = () => {
    soundManager.pausePhaseAudio('PHASE_15', true);
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('LITTLE_WORLD');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Transition: Phase 15 -> Phase 16 (The Crystal Puzzle)
  const handleNavigateToPhase16 = () => {
    soundManager.pausePhaseAudio('PHASE_15', true);
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('CRYSTAL_PUZZLE');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Back navigation: Phase 16 -> Phase 15
  const handleBackToPhase15 = () => {
    soundManager.playPhaseAudio('PHASE_15', true);
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('CHILDISHNESS_MISSED');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Transition: Phase 16 -> Phase 17 (requires puzzle completion)
  const handleNavigateToPhase17 = () => {
    if (!isPhase17Unlocked) return;
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('NICKNAMES_POSTCARD_LETTER');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Transition: Phase 17 -> Phase 18 (The Divine Pause)
  const handleNavigateToPhase18 = () => {
    soundManager.pausePhaseAudio('PHASE_17', true);
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('DIVINE_PAUSE');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Transition: Phase 18 -> Phase 19 (The Things We Give, The Things We Seek)
  const handleNavigateToPhase19 = () => {
    soundManager.pausePhaseAudio('PHASE_18', true);
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('THINGS_WE_GIVE');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Transition: Phase 19 -> Phase 20 (The Choice That Matters)
  const handleNavigateToPhase20 = () => {
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('CHOICE_CHAMBER');
      setScreenOpacity(1);
    }, 450);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Transition: Phase 20 -> Phase 21 (The Final Chapter)
  const handleNavigateToPhase21 = () => {
    soundManager.stopAllPhaseAudio();
    setTransitionMode('GOLDEN_DISSOLVE');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('FINAL_CHAPTER');
      setScreenOpacity(1);
    }, 500);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 950);
  };

  // Back navigation: Phase 21 -> Phase 20
  const handleBackToPhase20 = () => {
    soundManager.stopAllPhaseAudio();
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('CHOICE_CHAMBER');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Back navigation: Phase 20 -> Phase 19
  const handleBackToPhase19 = () => {
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('THINGS_WE_GIVE');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Back navigation: Phase 19 -> Phase 18
  const handleBackToPhase18 = () => {
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('DIVINE_PAUSE');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Back navigation: Phase 18 -> Phase 17
  const handleBackToPhase17 = () => {
    soundManager.pausePhaseAudio('PHASE_18', true);
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('NICKNAMES_POSTCARD_LETTER');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Back navigation: Phase 17 -> Phase 16
  const handleBackToPhase16 = () => {
    soundManager.pausePhaseAudio('PHASE_17', true);
    setTransitionMode('VIOLET_SWEEP');
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('CRYSTAL_PUZZLE');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 900);
  };

  // Back navigation: Phase 11 -> Phase 10
  const handleBackToPhase10 = () => {
    soundManager.pausePhaseAudio('PHASE_11', true);
    soundManager.playPhaseAudio('PHASE_10', false);
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('MEMORIES_FOREVER');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 850);
  };

  // Back navigation: Phase 10 -> Phase 9
  const handleBackToPhase9 = () => {
    soundManager.stopAllPhaseAudio();
    soundManager.playPhaseAudio('GARBA_CHRONICLES', false);
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('GARBA_CHRONICLES');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 850);
  };

  // Back navigation handlers
  const handleBackToPhase8 = () => {
    soundManager.stopAllPhaseAudio();
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('CLASSIFIED_INCIDENT');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 850);
  };

  const handleBackToPhase7 = () => {
    soundManager.stopAllPhaseAudio();
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('DORAEMON_PROTOCOL');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 850);
  };

  const handleBackToPhase6 = () => {
    soundManager.stopAllPhaseAudio();
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('IRRITATION_DEPARTMENT');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 850);
  };

  const handleBackToRoastArchive = () => {
    soundManager.playPhaseAudio('ROAST_ARCHIVE', false);
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('ROAST_ARCHIVE');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 850);
  };

  const handleBackToSuspiciousSilence = () => {
    soundManager.playPhaseAudio('SUSPICIOUS_SILENCE', false);
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('SUSPICIOUS_SILENCE');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 850);
  };

  const handleBackToMemory = () => {
    soundManager.playPhaseAudio('MEMORY', false);
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('MEMORY');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 850);
  };

  const handleBackToDetective = () => {
    soundManager.stopAllPhaseAudio();
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('DETECTIVE');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 850);
  };

  const handleBackToLotus = () => {
    soundManager.stopAllPhaseAudio();
    setIsTransitioning(true);
    setScreenOpacity(0);

    setTimeout(() => {
      setScreen('LOTUS');
      setScreenOpacity(1);
    }, 400);

    setTimeout(() => {
      setIsTransitioning(false);
    }, 850);
  };

  return (
    <main className="app-container" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Cinematic Transition Effects */}
      {isTransitioning && transitionMode === 'VIOLET_SWEEP' && <LightSweep />}
      {isTransitioning && transitionMode === 'GOLDEN_DISSOLVE' && <GoldenTransition />}

      {/* Screen Wrapper with Smooth Opacity Cross-Fade */}
      <div
        style={{
          width: '100%',
          height: '100%',
          opacity: screenOpacity,
          transition: 'opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {screen === 'LOTUS' && (
          <CinematicIntro onNavigateNext={handleNavigateToDetective} />
        )}
        {screen === 'DETECTIVE' && (
          <DetectiveScreen
            onBackToLotus={handleBackToLotus}
            onVerificationSuccess={handleNavigateToMemory}
          />
        )}
        {screen === 'MEMORY' && (
          <MemoryScreen
            onBackToDetective={handleBackToDetective}
            onBackToLotus={handleBackToLotus}
            onProceedToPhase4={handleNavigateToSuspiciousSilence}
          />
        )}
        {screen === 'SUSPICIOUS_SILENCE' && (
          <SuspiciousSilenceScreen
            onProceedToShinchan={handleNavigateToRoastArchive}
            onBackToMemory={handleBackToMemory}
          />
        )}
        {screen === 'ROAST_ARCHIVE' && (
          <RoastArchiveScreen
            onProceedToPhase6={handleNavigateToPhase6}
            onBackToPrevious={handleBackToSuspiciousSilence}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {screen === 'IRRITATION_DEPARTMENT' && (
          <IrritationDepartmentScreen
            onProceedToPhase7={handleNavigateToPhase7}
            onBackToRoast={handleBackToRoastArchive}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {screen === 'DORAEMON_PROTOCOL' && (
          <DoraemonProtocolScreen
            onProceedToPhase8={handleNavigateToPhase8}
            onBackToPhase6={handleBackToPhase6}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {screen === 'CLASSIFIED_INCIDENT' && (
          <ClassifiedIncidentScreen
            onProceedToPhase9={handleNavigateToPhase9}
            onBackToPhase7={handleBackToPhase7}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {screen === 'GARBA_CHRONICLES' && (
          <GarbaChroniclesScreen
            onProceedToPhase10={handleNavigateToPhase10}
            onBackToPhase8={handleBackToPhase8}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {screen === 'MEMORIES_FOREVER' && (
          <MemoriesForeverScreen
            onProceedToPhase11={handleNavigateToPhase11}
            onBackToPhase9={handleBackToPhase9}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {(screen === 'SILENCE_CHANGED_EVERYTHING' || screen === 'PHASE_11_PLACEHOLDER') && (
          <SilenceChangedEverythingScreen
            onProceedToPhase12={handleNavigateToPhase12}
            onBackToPhase10={handleBackToPhase10}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {(screen === 'FEELINGS_UNEXPLAINED' || screen === 'PHASE_12_PLACEHOLDER') && (
          <FeelingsUnexplainedScreen
            onProceedToPhase13={handleNavigateToPhase13}
            onBackToPhase11={handleBackToPhase11}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {(screen === 'SATURATION_POINT' || screen === 'PHASE_13_PLACEHOLDER') && (
          <SaturationPointScreen
            onProceedToPhase14={handleNavigateToPhase14}
            onBackToPhase12={handleBackToPhase12}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {(screen === 'LITTLE_WORLD' || screen === 'PHASE_14_PLACEHOLDER') && (
          <LittleWorldScreen
            onProceedToPhase15={handleNavigateToPhase15}
            onBackToPhase13={handleBackToPhase13}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {(screen === 'CHILDISHNESS_MISSED' || screen === 'PHASE_15_PLACEHOLDER') && (
          <ChildishnessMissedScreen
            onProceedToPhase16={handleNavigateToPhase16}
            onBackToPhase14={handleBackToPhase14}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {(screen === 'CRYSTAL_PUZZLE' || screen === 'PHASE_16_PLACEHOLDER') && (
          <CrystalPuzzleScreen
            onProceedToPhase17={handleNavigateToPhase17}
            onBackToPhase15={handleBackToPhase15}
            onBackToLotus={handleBackToLotus}
            onUnlockPhase17={handleUnlockPhase17}
            isPhase17Unlocked={isPhase17Unlocked}
          />
        )}
        {(screen === 'NICKNAMES_POSTCARD_LETTER' || screen === 'PHASE_17_PLACEHOLDER') && (
          <NicknamesPostcardLetterScreen
            onProceedToPhase18={handleNavigateToPhase18}
            onBackToPhase16={handleBackToPhase16}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {(screen === 'DIVINE_PAUSE' || screen === 'PHASE_18_PLACEHOLDER') && (
          <DivinePauseScreen
            onProceedToPhase19={handleNavigateToPhase19}
            onBackToPhase17={handleBackToPhase17}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {(screen === 'THINGS_WE_GIVE' || screen === 'PHASE_19_PLACEHOLDER') && (
          <ThingsWeGiveScreen
            onProceedToPhase20={handleNavigateToPhase20}
            onBackToPhase18={handleBackToPhase18}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {(screen === 'CHOICE_CHAMBER' || screen === 'PHASE_20_PLACEHOLDER') && (
          <ChoiceChamberScreen
            onProceedToPhase21={handleNavigateToPhase21}
            onBackToPhase19={handleBackToPhase19}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {(screen === 'FINAL_CHAPTER' || screen === 'PHASE_21_PLACEHOLDER') && (
          <FinalChapterScreen
            onBackToPhase20={handleBackToPhase20}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {screen === 'PHASE_10_PLACEHOLDER' && (
          <Phase10Placeholder
            onBackToPhase9={handleBackToPhase9}
            onBackToLotus={handleBackToLotus}
          />
        )}
        {screen === 'PHASE_9_PLACEHOLDER' && (
          <Phase9Placeholder
            onBackToPhase8={handleBackToPhase8}
            onBackToLotus={handleBackToLotus}
          />
        )}
      </div>
    </main>
  );
}

export default App;

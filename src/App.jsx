import React, { useEffect, useRef, useState } from 'react';
import { DashboardView } from './components/DashboardView.jsx';
import { GuideView } from './components/GuideView.jsx';
import { HeroView } from './components/HeroView.jsx';
import { PracticeView } from './components/PracticeView.jsx';
import { computeMetrics, extractMistypedLetters } from './metrics.js';
import { PASSAGE_GROUPS, pickVariantIndex } from './passages.js';
import { playTypingSound } from './sound.js';
import { THEMES } from './themes.js';

const STORAGE_KEY = 'typing_coach_attempts_v3';
const LEGACY_STORAGE_KEYS = ['typing_coach_attempts_v1', 'typing_coach_attempts_v2'];
const THEME_STORAGE_KEY = 'typing_coach_theme_v2';
const SOUND_STORAGE_KEY = 'typing_coach_sound_v1';

function loadSoundEnabled() {
  try {
    const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return saved === null ? true : saved === 'true';
  } catch {
    return true;
  }
}

function loadTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved && THEMES.some((t) => t.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access issues
  }
  return 'cyber-lime';
}

function loadAttempts() {
  try {
    LEGACY_STORAGE_KEYS.forEach((k) => window.localStorage.removeItem(k));
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAttempts(attempts) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(attempts));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export default function App() {
  const [activeView, setActiveView] = useState('home'); // 'home' | 'practice' | 'dashboard'
  const [theme, setTheme] = useState(() => loadTheme());
  const [soundEnabled, setSoundEnabled] = useState(() => loadSoundEnabled());
  const [passageIndex, setPassageIndex] = useState(1); // Default: Focused Practice
  const [variantIndex, setVariantIndex] = useState(0);
  const [timerMode, setTimerMode] = useState('untimed'); // 'untimed' | '30' | '60' | '120' | 'custom'
  const [customSeconds, setCustomSeconds] = useState(45);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'active' | 'completed' | 'reset'
  const [typedText, setTypedText] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [lastAttempt, setLastAttempt] = useState(null);
  const [attempts, setAttempts] = useState(() => loadAttempts());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-view', activeView);
  }, [activeView]);

  const inputRef = useRef(null);
  const homeTabRef = useRef(null);
  const practiceTabRef = useRef(null);
  const guideTabRef = useRef(null);
  const dashboardTabRef = useRef(null);

  const activeGroup = PASSAGE_GROUPS[passageIndex] || PASSAGE_GROUPS[0];
  const passage = {
    id: activeGroup.id,
    title: activeGroup.title,
    text: activeGroup.variants[variantIndex] || activeGroup.variants[0]
  };
  const timerLimitSec =
    timerMode === 'untimed'
      ? 0
      : timerMode === 'custom'
        ? Math.max(5, Math.min(600, Number(customSeconds) || 30))
        : Number(timerMode) || 0;
  const timerLimitMs = timerLimitSec * 1000;

  const elapsedMs =
    phase === 'completed' && lastAttempt
      ? lastAttempt.elapsedMs
      : startTime !== null
        ? Math.max(0, nowMs - startTime)
        : 0;
  const remainingMs =
    timerLimitMs > 0
      ? Math.max(0, timerLimitMs - elapsedMs)
      : null;
  const liveMetrics = computeMetrics(passage.text, typedText, elapsedMs);

  function finalizeAttempt(finalText, finalElapsed) {
    const currentNow = Date.now();
    const metrics = computeMetrics(passage.text, finalText, finalElapsed);
    const mistypedLetters = extractMistypedLetters(passage.text, finalText);
    const completed = {
      id: `${currentNow}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date(currentNow).toISOString(),
      passageId: passage.id,
      passageTitle: passage.title,
      wpm: metrics.wpm,
      accuracy: metrics.accuracy,
      longestStreak: metrics.longestStreak,
      correctCount: metrics.correctCount,
      comparedCount: metrics.comparedCount,
      elapsedMs: finalElapsed,
      mistypedLetters
    };
    setPhase('completed');
    setLastAttempt(completed);
    setAttempts((prev) => {
      const updated = [completed, ...prev];
      saveAttempts(updated);
      return updated;
    });
  }

  useEffect(() => {
    if (phase !== 'active' || startTime === null) {
      return undefined;
    }
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, startTime]);

  useEffect(() => {
    if (phase === 'active' && timerLimitMs > 0 && elapsedMs >= timerLimitMs) {
      if (soundEnabled) {
        playTypingSound('complete', theme);
      }
      finalizeAttempt(typedText, timerLimitMs);
    }
  }, [phase, timerLimitMs, elapsedMs]);

  function resetSession(nextPhase) {
    setPhase(nextPhase);
    setTypedText('');
    setStartTime(null);
    setLastAttempt(null);
    window.requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.focus({ preventScroll: true });
      }
    });
  }

  function handlePrimaryAction() {
    resetSession(phase === 'idle' ? 'active' : 'reset');
  }

  function handleSelectPassage(nextIndex) {
    const nextGroup = PASSAGE_GROUPS[nextIndex] || PASSAGE_GROUPS[0];
    setPassageIndex(nextIndex);
    setVariantIndex(pickVariantIndex(nextGroup, -1));
    resetSession('idle');
  }

  function handleRandomizePassage() {
    setVariantIndex((prev) => pickVariantIndex(activeGroup, prev));
    resetSession('idle');
  }

  function handleSelectTimerMode(nextMode) {
    setTimerMode(nextMode);
    resetSession('idle');
  }

  function handleChangeCustomSeconds(val) {
    setCustomSeconds(val);
    if (timerMode === 'custom') {
      resetSession('idle');
    }
  }

  function handleStartFromHero() {
    setActiveView('practice');
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (inputRef.current && phase !== 'completed') {
        inputRef.current.focus({ preventScroll: true });
      }
    });
  }

  function handleTypingChange(rawValue) {
    if (phase === 'completed') {
      return;
    }

    const nextText =
      rawValue.length > passage.text.length ? rawValue.slice(0, passage.text.length) : rawValue;
    const currentNow = Date.now();
    let effectiveStart = startTime;

    if (nextText.length > 0 && effectiveStart === null) {
      effectiveStart = currentNow;
      setStartTime(currentNow);
      setNowMs(currentNow);
      setPhase('active');
    } else if (nextText.length === 0 && phase === 'active') {
      effectiveStart = null;
      setStartTime(null);
    } else {
      setNowMs(currentNow);
    }

    setTypedText(nextText);

    if (soundEnabled) {
      if (nextText.length === passage.text.length) {
        playTypingSound('complete', theme);
      } else if (nextText.length < typedText.length) {
        playTypingSound('backspace', theme);
      } else if (nextText.length > typedText.length) {
        const lastIdx = nextText.length - 1;
        playTypingSound(nextText[lastIdx] === passage.text[lastIdx] ? 'correct' : 'error', theme);
      }
    }

    if (nextText.length === passage.text.length) {
      const finalElapsed = effectiveStart !== null ? Math.max(0, currentNow - effectiveStart) : 0;
      finalizeAttempt(nextText, finalElapsed);
    }
  }

  function handleToggleSound() {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        playTypingSound('correct', theme);
      }
      try {
        window.localStorage.setItem(SOUND_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleClearHistory() {
    setAttempts([]);
    saveAttempts([]);
    if (phase === 'completed') {
      resetSession('idle');
    }
  }

  function handleTabKeyDown(event) {
    const order = ['home', 'practice', 'guide', 'dashboard'];
    const refs = {
      home: homeTabRef,
      practice: practiceTabRef,
      guide: guideTabRef,
      dashboard: dashboardTabRef
    };
    const idx = order.indexOf(activeView);
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const next = order[(idx + 1) % order.length];
      setActiveView(next);
      refs[next].current?.focus();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const next = order[(idx - 1 + order.length) % order.length];
      setActiveView(next);
      refs[next].current?.focus();
    }
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => setActiveView('home')}
            aria-label="Kiwi Type Home"
          >
            <span className="brand-mark" aria-hidden="true">K</span>
            <span className="brand-name">Kiwi Type</span>
          </button>

          <nav className="view-tabs" role="tablist" aria-label="Primary navigation">
            <button
              ref={homeTabRef}
              id="tab-home"
              type="button"
              className="tab-btn"
              role="tab"
              aria-selected={activeView === 'home'}
              aria-controls="hero-view"
              onClick={() => setActiveView('home')}
              onKeyDown={handleTabKeyDown}
            >
              Overview
            </button>
            <button
              ref={practiceTabRef}
              id="tab-practice"
              type="button"
              className="tab-btn"
              role="tab"
              aria-selected={activeView === 'practice'}
              aria-controls="practice-view"
              onClick={() => setActiveView('practice')}
              onKeyDown={handleTabKeyDown}
            >
              Practice
            </button>
            <button
              ref={guideTabRef}
              id="tab-guide"
              type="button"
              className="tab-btn"
              role="tab"
              aria-selected={activeView === 'guide'}
              aria-controls="guide-view"
              onClick={() => setActiveView('guide')}
              onKeyDown={handleTabKeyDown}
            >
              Guide
            </button>
            <button
              ref={dashboardTabRef}
              id="tab-dashboard"
              type="button"
              className="tab-btn"
              role="tab"
              aria-selected={activeView === 'dashboard'}
              aria-controls="dashboard-view"
              onClick={() => setActiveView('dashboard')}
              onKeyDown={handleTabKeyDown}
            >
              Dashboard
              {attempts.length > 0 && (
                <span id="dashboard-badge" className="tab-badge">
                  {attempts.length}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      <main className="page">
        {activeView === 'home' && (
          <HeroView
            theme={theme}
            themes={THEMES}
            onSelectTheme={setTheme}
            attemptsCount={attempts.length}
            onStartPractice={handleStartFromHero}
            onOpenDashboard={() => setActiveView('dashboard')}
          />
        )}

        {activeView === 'practice' && (
          <PracticeView
            passages={PASSAGE_GROUPS}
            passageIndex={passageIndex}
            passage={passage}
            themes={THEMES}
            theme={theme}
            onSelectTheme={setTheme}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
            timerMode={timerMode}
            customSeconds={customSeconds}
            remainingMs={remainingMs}
            onSelectTimerMode={handleSelectTimerMode}
            onChangeCustomSeconds={handleChangeCustomSeconds}
            onRandomizePassage={handleRandomizePassage}
            phase={phase}
            typedText={typedText}
            metrics={liveMetrics}
            lastAttempt={lastAttempt}
            attempts={attempts}
            inputRef={inputRef}
            onSelectPassage={handleSelectPassage}
            onPrimaryAction={handlePrimaryAction}
            onTypingChange={handleTypingChange}
            onOpenDashboard={() => setActiveView('dashboard')}
          />
        )}

        {activeView === 'guide' && (
          <GuideView
            theme={theme}
            themes={THEMES}
            soundEnabled={soundEnabled}
            onSelectTheme={setTheme}
            onStartPractice={handleStartFromHero}
          />
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            theme={theme}
            attempts={attempts}
            onBackToPractice={() => setActiveView('practice')}
            onClearHistory={handleClearHistory}
          />
        )}
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-brand">Kiwi Type</span>
          <span className="footer-note">
            Precision typing practice &amp; local error analytics · All data stays in your browser
          </span>
        </div>
      </footer>
    </div>
  );
}

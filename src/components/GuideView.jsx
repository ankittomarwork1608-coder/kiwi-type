import React, { useEffect, useRef, useState } from 'react';
import { playTypingSound } from '../sound.js';

const GUIDE_BY_THEME = {
  'cyber-lime': {
    eyebrow: 'CYBER LIME · SPEED PROTOCOL',
    title: 'High-Velocity Touch Typing',
    intro:
      'Lock onto the target line, trust your home-row muscle memory, and let live error telemetry eliminate your slowest keys.',
    tips: [
      {
        heading: 'Look Ahead 1–2 Words',
        body: 'Keep your eyes on the upcoming word rather than the character you just pressed so your fingers stay ahead of the cursor.'
      },
      {
        heading: 'Fix Errors Immediately',
        body: 'Backspace recomputes your score cleanly—correcting a slip right away protects both your Accuracy and Longest Streak.'
      },
      {
        heading: 'Target Weak Keys',
        body: 'After 2–3 runs, check Commonly Mistyped Letters in the Dashboard and run the Tricky Letters Drill.'
      }
    ]
  },
  'dark-mode': {
    eyebrow: 'OBSIDIAN FOCUS · CADENCE GUIDE',
    title: 'Steady Rhythm & Low-Glare Focus',
    intro:
      'Sustained speed comes from even timing between keystrokes, not frantic bursts followed by pauses.',
    tips: [
      {
        heading: 'Even Cadence Beats Bursts',
        body: 'Aim for a consistent metronome-like pace. Smooth rhythm naturally lifts WPM without spiking errors.'
      },
      {
        heading: 'Relax Shoulders & Wrists',
        body: 'Keep wrists floating slightly above the desk rather than anchored down, letting all ten fingers travel effortlessly.'
      },
      {
        heading: 'Build Mistake-Free Streaks',
        body: 'Watch your Best Streak counter during longer passages—staying calm through punctuation keeps streaks alive.'
      }
    ]
  },
  gta6: {
    eyebrow: 'VICE SUNSET · FLOW & COMBO GUIDE',
    title: 'Keep Momentum Through Every Line',
    intro:
      'Cruise through mixed case, numbers, and punctuation without losing your flow state.',
    tips: [
      {
        heading: 'Master Shift & Punctuation',
        body: 'Use the opposite hand for Shift (left Shift for right-hand capitals, right Shift for left-hand capitals) to keep flow unbroken.'
      },
      {
        heading: 'Recover Without Tilt',
        body: 'If you miss a character, tap Backspace once cleanly and lock back into the next word instead of rushing.'
      },
      {
        heading: 'Test Mixed Drills',
        body: 'Try JavaScript Snippet or Mixed Symbols & Case in Practice to sharpen pinky reach on numbers and symbols.'
      }
    ]
  },
  'vintage-brass': {
    eyebrow: 'BRASS PLATEN · MECHANICAL TECHNIQUE',
    title: 'Crisp, Deliberate Keystrokes',
    intro:
      'Inspired by mechanical brass typewriters—clean, distinct taps prevent adjacent-key mash errors.',
    tips: [
      {
        heading: 'Tap & Release Cleanly',
        body: 'Strike each key decisively and release immediately so your fingers return to the home row before the next stroke.'
      },
      {
        heading: 'Follow the Brass Key Guide',
        body: 'In Practice, the brass keyboard highlights your next expected key—glance at it when learning unfamiliar symbol keys.'
      },
      {
        heading: 'Listen to Your Rhythm',
        body: 'Turn Sound: On in Practice to hear even mechanical clicks and the carriage bell ding when you complete a sheet.'
      }
    ]
  },
  'classic-typewriter': {
    eyebrow: 'ARCHIVAL PRESS · ACCURACY FIRST',
    title: 'Classic Typewriter Discipline',
    intro:
      'Precision is the fastest path to speed. Train clean strokes first and velocity follows naturally.',
    tips: [
      {
        heading: 'Accuracy Before Speed',
        body: 'Target 97%+ accuracy on every passage. Unlearning rushed mistakes takes longer than typing cleanly from the start.'
      },
      {
        heading: 'Watch the Carriage Progress',
        body: 'Track your pace smoothly across the paper carriage rail from start to finish without peeking at your hands.'
      },
      {
        heading: 'Review Every Sheet',
        body: 'Use the Dashboard after each session to spot recurring letter slips and track your average WPM over time.'
      }
    ]
  }
};

const FULL_KEYBOARD_ROWS = [
  [
    { code: '1', label: '1', finger: 'Left Pinky', zone: 'lp' },
    { code: '2', label: '2', finger: 'Left Ring', zone: 'lr' },
    { code: '3', label: '3', finger: 'Left Middle', zone: 'lm' },
    { code: '4', label: '4', finger: 'Left Index', zone: 'li' },
    { code: '5', label: '5', finger: 'Left Index', zone: 'li' },
    { code: '6', label: '6', finger: 'Right Index', zone: 'ri' },
    { code: '7', label: '7', finger: 'Right Index', zone: 'ri' },
    { code: '8', label: '8', finger: 'Right Middle', zone: 'rm' },
    { code: '9', label: '9', finger: 'Right Ring', zone: 'rr' },
    { code: '0', label: '0', finger: 'Right Pinky', zone: 'rp' },
    { code: '-', label: '-', finger: 'Right Pinky', zone: 'rp' },
    { code: '=', label: '=', finger: 'Right Pinky', zone: 'rp' },
    { code: 'BACKSPACE', label: 'DEL', finger: 'Right Pinky', zone: 'rp', wide: 'fn' }
  ],
  [
    { code: 'Q', label: 'Q', finger: 'Left Pinky', zone: 'lp' },
    { code: 'W', label: 'W', finger: 'Left Ring', zone: 'lr' },
    { code: 'E', label: 'E', finger: 'Left Middle', zone: 'lm' },
    { code: 'R', label: 'R', finger: 'Left Index', zone: 'li' },
    { code: 'T', label: 'T', finger: 'Left Index', zone: 'li' },
    { code: 'Y', label: 'Y', finger: 'Right Index', zone: 'ri' },
    { code: 'U', label: 'U', finger: 'Right Index', zone: 'ri' },
    { code: 'I', label: 'I', finger: 'Right Middle', zone: 'rm' },
    { code: 'O', label: 'O', finger: 'Right Ring', zone: 'rr' },
    { code: 'P', label: 'P', finger: 'Right Pinky', zone: 'rp' },
    { code: '[', label: '[', finger: 'Right Pinky', zone: 'rp' },
    { code: ']', label: ']', finger: 'Right Pinky', zone: 'rp' }
  ],
  [
    { code: 'A', label: 'A', finger: 'Left Pinky', zone: 'lp' },
    { code: 'S', label: 'S', finger: 'Left Ring', zone: 'lr' },
    { code: 'D', label: 'D', finger: 'Left Middle', zone: 'lm' },
    { code: 'F', label: 'F', finger: 'Left Index', zone: 'li', anchor: true },
    { code: 'G', label: 'G', finger: 'Left Index', zone: 'li' },
    { code: 'H', label: 'H', finger: 'Right Index', zone: 'ri' },
    { code: 'J', label: 'J', finger: 'Right Index', zone: 'ri', anchor: true },
    { code: 'K', label: 'K', finger: 'Right Middle', zone: 'rm' },
    { code: 'L', label: 'L', finger: 'Right Ring', zone: 'rr' },
    { code: ';', label: ';', finger: 'Right Pinky', zone: 'rp' },
    { code: "'", label: "'", finger: 'Right Pinky', zone: 'rp' },
    { code: 'ENTER', label: 'RET', finger: 'Right Pinky', zone: 'rp', wide: 'fn' }
  ],
  [
    { code: 'SHIFT_L', label: 'SHIFT', finger: 'Left Pinky', zone: 'lp', wide: 'shift' },
    { code: 'Z', label: 'Z', finger: 'Left Pinky', zone: 'lp' },
    { code: 'X', label: 'X', finger: 'Left Ring', zone: 'lr' },
    { code: 'C', label: 'C', finger: 'Left Middle', zone: 'lm' },
    { code: 'V', label: 'V', finger: 'Left Index', zone: 'li' },
    { code: 'B', label: 'B', finger: 'Left Index', zone: 'li' },
    { code: 'N', label: 'N', finger: 'Right Index', zone: 'ri' },
    { code: 'M', label: 'M', finger: 'Right Index', zone: 'ri' },
    { code: ',', label: ',', finger: 'Right Middle', zone: 'rm' },
    { code: '.', label: '.', finger: 'Right Ring', zone: 'rr' },
    { code: '/', label: '/', finger: 'Right Pinky', zone: 'rp' },
    { code: 'SHIFT_R', label: 'SHIFT', finger: 'Right Pinky', zone: 'rp', wide: 'shift' }
  ],
  [
    { code: ' ', label: 'SPACE', finger: 'Left or Right Thumb', zone: 'thumb', wide: 'space' }
  ]
];

const TRAINER_LEVELS = [
  {
    id: 'beginner',
    rank: 'LVL 1',
    label: 'Beginner',
    subtitle: 'Home Row Anchors (A–; & Space)',
    goal: 10,
    codes: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', ' ']
  },
  {
    id: 'intermediate',
    rank: 'LVL 2',
    label: 'Intermediate',
    subtitle: 'All Alphabet Letters (A–Z & Space)',
    goal: 15,
    codes: [
      'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P',
      'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L',
      'Z', 'X', 'C', 'V', 'B', 'N', 'M', ' '
    ]
  },
  {
    id: 'advanced',
    rank: 'LVL 3',
    label: 'Advanced',
    subtitle: 'Numbers & Punctuation Reach',
    goal: 20,
    codes: [
      '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=',
      '[', ']', ';', "'", ',', '.', '/', ' '
    ]
  },
  {
    id: 'pro',
    rank: 'LVL 4',
    label: 'Pro Typer',
    subtitle: 'Full Keyboard Mastery (All Keys)',
    goal: 25,
    codes: FULL_KEYBOARD_ROWS.flat()
      .filter((k) => k.code !== 'SHIFT_L' && k.code !== 'SHIFT_R' && k.code !== 'BACKSPACE' && k.code !== 'ENTER')
      .map((k) => k.code)
  }
];

const ALL_KEYS_FLAT = FULL_KEYBOARD_ROWS.flat();

function normalizePhysicalKey(event) {
  if (event.key === 'Backspace') {
    return 'BACKSPACE';
  }
  if (event.key === 'Enter') {
    return 'ENTER';
  }
  if (event.key === 'Shift') {
    return event.location === 2 ? 'SHIFT_R' : 'SHIFT_L';
  }
  if (event.key === ' ') {
    return ' ';
  }
  if (event.key && event.key.length === 1) {
    return event.key.toUpperCase();
  }
  return null;
}

function getPoolForLevel(level) {
  return ALL_KEYS_FLAT.filter((k) => level.codes.includes(k.code));
}

function pickNextDrillKey(level, currentCode) {
  const pool = getPoolForLevel(level);
  const candidates = pool.filter((k) => k.code !== currentCode);
  return candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
}

export function GuideView({ theme, themes, soundEnabled, onSelectTheme, onStartPractice }) {
  const guide = GUIDE_BY_THEME[theme] || GUIDE_BY_THEME['cyber-lime'];
  const [levelIdx, setLevelIdx] = useState(0);
  const activeLevel = TRAINER_LEVELS[levelIdx] || TRAINER_LEVELS[0];
  const activePoolSet = new Set(activeLevel.codes);

  const [targetKey, setTargetKey] = useState(() => {
    const pool = getPoolForLevel(TRAINER_LEVELS[0]);
    return pool.find((k) => k.code === 'F') || pool[0];
  });
  const [hits, setHits] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flashKey, setFlashKey] = useState(null);
  const [statusNote, setStatusNote] = useState(
    'Level 1 (Beginner): Press F with your Left Index finger or click any key.'
  );

  const levelProgressPct = Math.min(100, Math.round((hits / activeLevel.goal) * 100));
  const levelGoalReached = hits >= activeLevel.goal;
  const accuracyPct = attempts > 0 ? Math.round((hits / attempts) * 100) : null;

  function selectLevel(nextIndex) {
    const nextLevel = TRAINER_LEVELS[nextIndex] || TRAINER_LEVELS[0];
    const pool = getPoolForLevel(nextLevel);
    const starter = pool.find((k) => k.code === 'F') || pool[0];
    setLevelIdx(nextIndex);
    setHits(0);
    setAttempts(0);
    setStreak(0);
    setFlashKey(null);
    setTargetKey(starter);
    setStatusNote(`${nextLevel.rank} (${nextLevel.label}): ${nextLevel.subtitle}. Press ${starter.label} (${starter.finger}).`);
  }

  function triggerKeyTraining(code) {
    const matchedDef = ALL_KEYS_FLAT.find((k) => k.code === code);
    if (!matchedDef) {
      return;
    }

    if (code === 'SHIFT_L' || code === 'SHIFT_R' || code === 'BACKSPACE' || code === 'ENTER') {
      if (soundEnabled) {
        playTypingSound(code === 'BACKSPACE' ? 'backspace' : 'correct', theme);
      }
      setFlashKey({ code, status: 'hit' });
      setStatusNote(
        `Utility key: ${matchedDef.label} (${matchedDef.finger}). Target remains ${targetKey.label} (${targetKey.finger}).`
      );
      return;
    }

    setAttempts((prev) => prev + 1);

    if (code === targetKey.code) {
      if (soundEnabled) {
        playTypingSound('correct', theme);
      }
      const next = pickNextDrillKey(activeLevel, targetKey.code);
      const nextHits = hits + 1;
      setHits(nextHits);
      setStreak((prev) => prev + 1);
      setFlashKey({ code, status: 'hit' });
      if (nextHits === activeLevel.goal && levelIdx < TRAINER_LEVELS.length - 1) {
        setStatusNote(
          `${activeLevel.label} goal reached (${nextHits}/${activeLevel.goal})! Advance to ${TRAINER_LEVELS[levelIdx + 1].label} or keep drilling.`
        );
      } else {
        setStatusNote(`Matched ${matchedDef.label} (${matchedDef.finger})! Next: ${next.label} (${next.finger}).`);
      }
      setTargetKey(next);
    } else {
      if (soundEnabled) {
        playTypingSound('error', theme);
      }
      setStreak(0);
      setFlashKey({ code, status: 'miss' });
      setStatusNote(
        `Pressed ${matchedDef.label} (${matchedDef.finger}) — target is ${targetKey.label} (${targetKey.finger}).`
      );
    }
  }

  const triggerRef = useRef(triggerKeyTraining);
  triggerRef.current = triggerKeyTraining;

  useEffect(() => {
    if (!flashKey) {
      return undefined;
    }
    const id = window.setTimeout(() => setFlashKey(null), 260);
    return () => window.clearTimeout(id);
  }, [flashKey]);

  useEffect(() => {
    function handleWindowKeyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const tag = event.target && event.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return;
      }
      if (tag === 'BUTTON' && (event.key === 'Enter' || event.key === ' ')) {
        return;
      }
      const code = normalizePhysicalKey(event);
      if (!code) {
        return;
      }
      if (code === ' ' || code === 'BACKSPACE') {
        event.preventDefault();
      }
      triggerRef.current(code);
    }

    window.addEventListener('keydown', handleWindowKeyDown);
    return () => window.removeEventListener('keydown', handleWindowKeyDown);
  }, []);

  return (
    <div id="guide-view" className="view-panel" role="tabpanel" aria-labelledby="tab-guide">
      <section className="panel-card guide-hero-card" aria-labelledby="guide-heading">
        <div className="section-header">
          <div>
            <p className="guide-eyebrow">{guide.eyebrow}</p>
            <h2 id="guide-heading" className="guide-title">
              {guide.title}
            </h2>
          </div>
          <button
            id="guide-start-btn"
            type="button"
            className="btn-primary"
            onClick={onStartPractice}
          >
            Start Practicing
          </button>
        </div>

        <p className="guide-intro">{guide.intro}</p>

        <div className="guide-theme-switcher" role="group" aria-label="Customize guide by theme">
          <span className="guide-switch-label">Guide Style:</span>
          {themes.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`showcase-pill${theme === item.id ? ' is-active' : ''}`}
              aria-pressed={theme === item.id}
              onClick={() => onSelectTheme(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <section className="panel-card" aria-labelledby="homerow-heading">
        <div className="section-header">
          <div>
            <h2 id="homerow-heading">Interactive Full-Keyboard Finger Trainer</h2>
            <p className="panel-caption">
              Progress from Beginner (home row) to Pro Typer (all keys) using clicks or your physical keyboard.
            </p>
          </div>
          <div className="toolbar-group">
            {levelGoalReached && levelIdx < TRAINER_LEVELS.length - 1 && (
              <button
                id="next-level-btn"
                type="button"
                className="btn-primary"
                onClick={() => selectLevel(levelIdx + 1)}
              >
                Next: {TRAINER_LEVELS[levelIdx + 1].label}
              </button>
            )}
            <button
              id="reset-trainer-btn"
              type="button"
              className="btn-secondary"
              onClick={() => selectLevel(levelIdx)}
            >
              Reset Drill
            </button>
          </div>
        </div>

        <div className="trainer-levels" role="group" aria-label="Finger trainer skill levels">
          {TRAINER_LEVELS.map((lvl, idx) => (
            <button
              key={lvl.id}
              id={`level-btn-${lvl.id}`}
              type="button"
              className={`level-pill${levelIdx === idx ? ' is-active' : ''}`}
              aria-pressed={levelIdx === idx}
              onClick={() => selectLevel(idx)}
            >
              <span className="level-rank">{lvl.rank}</span>
              <span className="level-name">{lvl.label}</span>
            </button>
          ))}
        </div>

        <div className="trainer-level-bar">
          <span className="trainer-level-desc">
            <strong>{activeLevel.label}:</strong> {activeLevel.subtitle}
          </span>
          <span className="trainer-level-goal">
            Goal: {Math.min(hits, activeLevel.goal)} / {activeLevel.goal}
          </span>
        </div>
        <div className="trainer-progress-track" aria-hidden="true">
          <div className="trainer-progress-fill" style={{ width: `${levelProgressPct}%` }} />
        </div>

        <div className="trainer-hud" aria-live="polite">
          <div className="trainer-target-box">
            <span className="trainer-target-label">TARGET KEY</span>
            <span id="trainer-target-key" className="trainer-target-key">
              {targetKey.label}
            </span>
            <span id="trainer-target-finger" className="trainer-target-finger">
              Use: {targetKey.finger}
            </span>
          </div>
          <div className="trainer-stats">
            <div>
              <span className="trainer-stat-label">HITS</span>
              <strong id="trainer-hits">{hits}</strong>
            </div>
            <div>
              <span className="trainer-stat-label">ACCURACY</span>
              <strong id="trainer-accuracy">{accuracyPct === null ? '—' : `${accuracyPct}%`}</strong>
            </div>
            <div>
              <span className="trainer-stat-label">STREAK</span>
              <strong id="trainer-streak">{streak}</strong>
            </div>
          </div>
        </div>

        <p id="trainer-feedback" className="trainer-feedback">
          {statusNote}
        </p>

        <div className="trainer-keyboard" role="group" aria-label="Interactive full QWERTY finger trainer">
          {FULL_KEYBOARD_ROWS.map((row, rowIdx) => (
            <div key={rowIdx} className="trainer-row">
              {row.map((keyDef) => {
                const isTarget = targetKey.code === keyDef.code;
                const isInPool = activePoolSet.has(keyDef.code);
                const isHit = flashKey && flashKey.code === keyDef.code && flashKey.status === 'hit';
                const isMiss = flashKey && flashKey.code === keyDef.code && flashKey.status === 'miss';
                return (
                  <button
                    key={keyDef.code}
                    type="button"
                    data-key-code={keyDef.code}
                    className={`trainer-key zone-${keyDef.zone}${keyDef.wide ? ` is-${keyDef.wide}` : ''}${keyDef.anchor ? ' is-anchor' : ''}${!isInPool ? ' is-dimmed' : ''}${isTarget ? ' is-target' : ''}${isHit ? ' is-hit' : ''}${isMiss ? ' is-miss' : ''}`}
                    title={`${keyDef.label} — ${keyDef.finger}`}
                    aria-label={`${keyDef.label}, ${keyDef.finger}`}
                    onClick={() => triggerKeyTraining(keyDef.code)}
                  >
                    <span className="trainer-key-label">{keyDef.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      <div className="guide-tips-grid">
        {guide.tips.map((tip, idx) => (
          <article key={tip.heading} className="panel-card guide-tip-card">
            <span className="guide-tip-num">0{idx + 1}</span>
            <h3>{tip.heading}</h3>
            <p>{tip.body}</p>
          </article>
        ))}
      </div>

      <section className="panel-card" aria-labelledby="scoring-heading">
        <div className="section-header">
          <h2 id="scoring-heading">How Kiwi Type Measures Your Run</h2>
        </div>
        <dl className="guide-scoring-grid">
          <div className="guide-score-item">
            <dt>Words Per Minute (WPM)</dt>
            <dd>Correctly matched characters ÷ 5 ÷ elapsed minutes. Timer starts on your first keystroke.</dd>
          </div>
          <div className="guide-score-item">
            <dt>Accuracy %</dt>
            <dd>Correct characters ÷ compared characters in your final text. Fixed backspaces do not penalize you.</dd>
          </div>
          <div className="guide-score-item">
            <dt>Error Analytics</dt>
            <dd>Counts expected letters (A–Z, case-normalized) missed in your final text across saved runs.</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}

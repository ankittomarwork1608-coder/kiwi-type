import React, { useEffect, useState } from 'react';
import { formatAccuracy, formatWpm } from '../metrics.js';
import { SpeedTrendChart } from './SpeedTrendChart.jsx';

const STATUS_LABELS = {
  idle: 'Ready to start',
  active: 'Typing in progress',
  completed: 'Attempt completed',
  reset: 'Reset — ready when you are'
};

const SHIFT_MAP = {
  '`': '~', '1': '!', '2': '@', '3': '#', '4': '$', '5': '%',
  '6': '^', '7': '&', '8': '*', '9': '(', '0': ')', '-': '_', '=': '+',
  '[': '{', ']': '}', '\\': '|', ';': ':', "'": '"', ',': '<', '.': '>', '/': '?'
};

const BRASS_KEY_ROWS = [
  [
    { id: '`', label: '`' }, { id: '1', label: '1' }, { id: '2', label: '2' }, { id: '3', label: '3' },
    { id: '4', label: '4' }, { id: '5', label: '5' }, { id: '6', label: '6' }, { id: '7', label: '7' },
    { id: '8', label: '8' }, { id: '9', label: '9' }, { id: '0', label: '0' }, { id: '-', label: '-' },
    { id: '=', label: '=' }, { id: 'DEL', label: 'DEL', kind: 'wide' }
  ],
  [
    { id: 'TAB', label: 'TAB', kind: 'wide' }, { id: 'Q', label: 'Q' }, { id: 'W', label: 'W' },
    { id: 'E', label: 'E' }, { id: 'R', label: 'R' }, { id: 'T', label: 'T' }, { id: 'Y', label: 'Y' },
    { id: 'U', label: 'U' }, { id: 'I', label: 'I' }, { id: 'O', label: 'O' }, { id: 'P', label: 'P' },
    { id: '[', label: '[' }, { id: ']', label: ']' }, { id: '\\', label: '\\' }
  ],
  [
    { id: 'CAPS', label: 'CAPS', kind: 'wide' }, { id: 'A', label: 'A' }, { id: 'S', label: 'S' },
    { id: 'D', label: 'D' }, { id: 'F', label: 'F' }, { id: 'G', label: 'G' }, { id: 'H', label: 'H' },
    { id: 'J', label: 'J' }, { id: 'K', label: 'K' }, { id: 'L', label: 'L' }, { id: ';', label: ';' },
    { id: "'", label: "'" }, { id: 'RET', label: 'RET', kind: 'wide' }
  ],
  [
    { id: 'SHIFT_L', label: 'SHIFT', kind: 'shift' }, { id: 'Z', label: 'Z' }, { id: 'X', label: 'X' },
    { id: 'C', label: 'C' }, { id: 'V', label: 'V' }, { id: 'B', label: 'B' }, { id: 'N', label: 'N' },
    { id: 'M', label: 'M' }, { id: ',', label: ',' }, { id: '.', label: '.' }, { id: '/', label: '/' },
    { id: 'SHIFT_R', label: 'SHIFT', kind: 'shift' }
  ],
  [
    { id: 'CTRL_L', label: 'CTRL', kind: 'wide' },
    { id: 'OPT_L', label: 'OPT', kind: 'wide' },
    { id: 'SPACE', label: 'SPACE', kind: 'space' },
    { id: 'OPT_R', label: 'OPT', kind: 'wide' },
    { id: 'CTRL_R', label: 'CTRL', kind: 'wide' }
  ]
];

function matchesExpectedKey(keyId, expectedChar) {
  if (!expectedChar) {
    return false;
  }
  if (keyId === 'SPACE') {
    return expectedChar === ' ';
  }
  if (SHIFT_MAP[keyId] === expectedChar) {
    return true;
  }
  return expectedChar.toUpperCase() === keyId;
}

export function PracticeView({
  passages,
  passageIndex,
  passage,
  themes,
  theme,
  onSelectTheme,
  soundEnabled,
  onToggleSound,
  timerMode,
  customSeconds,
  remainingMs,
  onSelectTimerMode,
  onChangeCustomSeconds,
  onRandomizePassage,
  phase,
  typedText,
  metrics,
  lastAttempt,
  attempts = [],
  inputRef,
  onSelectPassage,
  onPrimaryAction,
  onTypingChange,
  onOpenDashboard
}) {
  const [viState, setViState] = useState('idle'); // 'idle' | 'hit' | 'miss'
  const [shiftOn, setShiftOn] = useState(false);
  const [capsOn, setCapsOn] = useState(false);

  function handleBrassKeyClick(keyId) {
    if (isCompleted) {
      return;
    }
    if (keyId === 'SHIFT_L' || keyId === 'SHIFT_R') {
      setShiftOn((prev) => !prev);
      return;
    }
    if (keyId === 'CAPS') {
      setCapsOn((prev) => !prev);
      return;
    }
    if (keyId === 'DEL') {
      if (typedText.length > 0) {
        onTypingChange(typedText.slice(0, -1));
      }
      return;
    }
    if (keyId === 'TAB' || keyId === 'RET' || keyId.startsWith('CTRL') || keyId.startsWith('OPT')) {
      return;
    }
    let outChar = keyId === 'SPACE' ? ' ' : keyId;
    if (/^[A-Z]$/.test(outChar)) {
      const upper = shiftOn !== capsOn;
      outChar = upper ? outChar : outChar.toLowerCase();
    } else if (shiftOn && SHIFT_MAP[outChar]) {
      outChar = SHIFT_MAP[outChar];
    }
    if (shiftOn) {
      setShiftOn(false);
    }
    onTypingChange(typedText + outChar);
  }

  useEffect(() => {
    if (theme !== 'gta6' || typedText.length === 0) {
      setViState('idle');
      return undefined;
    }
    const lastIdx = typedText.length - 1;
    const isLastCorrect = typedText[lastIdx] === passage.text[lastIdx];
    setViState(isLastCorrect ? 'hit' : 'miss');
    const id = window.setTimeout(() => setViState('idle'), 240);
    return () => window.clearTimeout(id);
  }, [theme, typedText, passage.text]);

  const isCompleted = phase === 'completed';
  const primaryLabel = phase === 'idle' ? 'Start Practice' : 'Restart';
  const nextExpectedChar = !isCompleted ? passage.text[typedText.length] || '' : '';
  const progressRatio = passage.text.length > 0 ? typedText.length / passage.text.length : 0;
  const carriageLeftPct = 4 + Math.min(1, Math.max(0, progressRatio)) * 92;
  const summaryEmptyMessage =
    phase === 'reset'
      ? 'Attempt reset. Type the passage above to record a new result — your saved history is intact.'
      : 'Complete a passage to see your WPM, accuracy, and longest mistake-free streak.';

  return (
    <div id="practice-view" className="view-panel" role="tabpanel" aria-labelledby="tab-practice">
      <div id="practice-controls" className="practice-toolbar">
        <div className="toolbar-controls">
          <div className="toolbar-group">
            <label className="passage-label" htmlFor="passage-select">
              Passage
            </label>
            <select
              id="passage-select"
              className="passage-select"
              aria-label="Select practice passage"
              value={passageIndex}
              onChange={(e) => onSelectPassage(Number(e.target.value) || 0)}
            >
              {passages.map((item, index) => (
                <option key={item.id} value={index}>
                  {item.title}
                </option>
              ))}
            </select>
            <button
              id="randomize-passage-btn"
              type="button"
              className="btn-secondary"
              title="Load a new random paragraph in this category"
              onClick={onRandomizePassage}
            >
              Randomize
            </button>
          </div>

          <div className="toolbar-group">
            <label className="passage-label" htmlFor="timer-select">
              Timer
            </label>
            <select
              id="timer-select"
              className="passage-select"
              aria-label="Select practice timer"
              value={timerMode}
              onChange={(e) => onSelectTimerMode(e.target.value)}
            >
              <option value="untimed">Full Passage</option>
              <option value="30">30s</option>
              <option value="60">60s</option>
              <option value="120">120s</option>
              <option value="custom">Custom</option>
            </select>
            {timerMode === 'custom' && (
              <input
                id="custom-timer-input"
                type="number"
                min={5}
                max={600}
                className="custom-timer-input"
                aria-label="Custom timer seconds"
                value={customSeconds}
                onChange={(e) => onChangeCustomSeconds(e.target.value)}
              />
            )}
          </div>

          <div className="toolbar-group">
            <label className="passage-label" htmlFor="theme-select">
              Theme
            </label>
            <select
              id="theme-select"
              className="passage-select"
              aria-label="Select typing theme"
              value={theme}
              onChange={(e) => onSelectTheme(e.target.value)}
            >
              {themes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="toolbar-group">
          <button
            id="sound-toggle-btn"
            type="button"
            className="btn-secondary"
            aria-pressed={soundEnabled}
            onClick={onToggleSound}
          >
            {soundEnabled ? 'Sound: On' : 'Sound: Off'}
          </button>
          <button id="primary-action-btn" type="button" className="btn-primary" onClick={onPrimaryAction}>
            {primaryLabel}
          </button>
        </div>
      </div>

      <section className="practice-card" aria-labelledby="practice-heading">
        <div className="status-bar" aria-live="polite">
          <h2 id="practice-heading" className="sr-only">
            Typing Practice Area
          </h2>
          <div className="status-left-group">
            <div className="status-pill" id="session-status" data-state={phase}>
              {STATUS_LABELS[phase] || STATUS_LABELS.idle}
            </div>
            {theme === 'gta6' && (
              <div
                className={`gta-vi-badge${viState === 'hit' ? ' is-hit' : ''}${viState === 'miss' ? ' is-miss' : ''}${isCompleted ? ' is-complete' : ''}`}
                aria-hidden="true"
              >
                <span className="gta-vi-letters">VI</span>
                <span className="gta-vi-tag">
                  {isCompleted ? 'PASSED' : viState === 'miss' ? 'MISS' : viState === 'hit' ? 'SYNC' : 'VICE'}
                </span>
                <span
                  className="gta-vi-progress"
                  style={{ width: `${Math.round(progressRatio * 100)}%` }}
                />
              </div>
            )}
          </div>
          <dl className="live-metrics">
            <div className="metric-item">
              <dt>WPM</dt>
              <dd id="live-wpm">{formatWpm(metrics.wpm)}</dd>
            </div>
            <div className="metric-item">
              <dt>Accuracy</dt>
              <dd id="live-accuracy">{formatAccuracy(metrics.accuracy)}</dd>
            </div>
            <div className="metric-item">
              <dt>Best Streak</dt>
              <dd id="live-streak">{metrics.longestStreak}</dd>
            </div>
            <div className="metric-item">
              <dt>Progress</dt>
              <dd id="live-progress">
                {metrics.comparedCount} / {passage.text.length}
              </dd>
            </div>
            {remainingMs !== null && (
              <div className="metric-item">
                <dt>Time Left</dt>
                <dd id="live-timer">{Math.ceil(remainingMs / 1000)}s</dd>
              </div>
            )}
          </dl>
        </div>

        {(theme === 'vintage-brass' || theme === 'classic-typewriter') && (
          <div className="carriage-assembly" aria-hidden="true">
            <div className="carriage-bar">
              <span className={`carriage-lever${isCompleted ? ' is-pulled' : ''}`} />
              <span className="carriage-knob carriage-knob-l" />
              <span className="carriage-rail">
                <span className="carriage-scale" />
                <span className="carriage-ribbon" />
                <span
                  className="carriage-guide"
                  style={{ left: `${carriageLeftPct}%` }}
                />
              </span>
              <span className="carriage-knob carriage-knob-r" />
            </div>
            <div className="carriage-bail">
              <span className="bail-rod" />
              <span className="bail-roller bail-roller-l" />
              <span className="bail-roller bail-roller-r" />
            </div>
          </div>
        )}

        <div
          className="passage-sheet-wrap"
          onClick={() => {
            if (!isCompleted && inputRef.current) {
              inputRef.current.focus();
            }
          }}
        >
          <textarea
            ref={inputRef}
            id="typing-input"
            className="typing-overlay-input"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            maxLength={passage.text.length}
            disabled={isCompleted}
            value={typedText}
            onChange={(e) => onTypingChange(e.target.value)}
            onPaste={(e) => e.preventDefault()}
            onFocus={(e) => {
              const len = e.target.value.length;
              e.target.setSelectionRange(len, len);
            }}
            onClick={(e) => {
              const len = e.target.value.length;
              e.target.setSelectionRange(len, len);
            }}
            onKeyDown={(e) => {
              if (
                e.key === 'Enter' ||
                e.key === 'ArrowLeft' ||
                e.key === 'ArrowUp' ||
                e.key === 'ArrowDown' ||
                e.key === 'Home'
              ) {
                e.preventDefault();
              }
            }}
            aria-label="Type directly on the target passage"
            aria-describedby="input-help"
          />

          <div
            id="passage-display"
            className="passage-display"
            role="region"
            aria-label="Target passage"
          >
            {Array.from(passage.text).map((char, idx) => {
              let stateClass = 'char-pending';
              let tailClass = '';
              if (idx < typedText.length) {
                stateClass = typedText[idx] === char ? 'char-correct' : 'char-incorrect';
                const dist = typedText.length - idx;
                if (!isCompleted && dist >= 1 && dist <= 5) {
                  tailClass = ` char-tail-${dist}`;
                }
              } else if (idx === typedText.length && !isCompleted) {
                stateClass = 'char-current';
              }
              return (
                <span key={idx} className={`char ${stateClass}${tailClass}`}>
                  {char}
                </span>
              );
            })}
          </div>
        </div>

        <p id="input-help" className="input-help">
          Click anywhere on the text above (or press Start Practice) and type directly — Backspace updates your score live.
        </p>

        {theme === 'vintage-brass' && (
          <div className="brass-keyboard" role="group" aria-label="Interactive Vintage Brass Typewriter Keyboard">
            {BRASS_KEY_ROWS.map((row, rowIdx) => (
              <div key={rowIdx} className="brass-row">
                {row.map((keyDef) => {
                  const isModActive =
                    ((keyDef.id === 'SHIFT_L' || keyDef.id === 'SHIFT_R') && shiftOn) ||
                    (keyDef.id === 'CAPS' && capsOn);
                  const isNext = matchesExpectedKey(keyDef.id, nextExpectedChar);
                  return (
                    <button
                      key={keyDef.id}
                      type="button"
                      disabled={isCompleted}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleBrassKeyClick(keyDef.id)}
                      className={`brass-key${keyDef.kind ? ` brass-key-${keyDef.kind}` : ''}${isNext ? ' is-next' : ''}${isModActive ? ' is-mod-active' : ''}`}
                    >
                      {keyDef.label}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="summary-card" aria-labelledby="summary-heading">
        <div className="section-header">
          <h2 id="summary-heading">Attempt Summary</h2>
          <span className="formula-note">WPM = (correct chars / 5) / min · Accuracy = correct / compared</span>
        </div>

        {!isCompleted || !lastAttempt ? (
          <div id="summary-empty" className="empty-state">
            {summaryEmptyMessage}
          </div>
        ) : (
          <div id="summary-results" className="summary-results">
            <dl className="summary-grid">
              <div className="summary-stat">
                <dt>WPM</dt>
                <dd id="final-wpm">{formatWpm(lastAttempt.wpm)}</dd>
              </div>
              <div className="summary-stat">
                <dt>Accuracy</dt>
                <dd id="final-accuracy">{formatAccuracy(lastAttempt.accuracy)}</dd>
              </div>
              <div className="summary-stat">
                <dt>Longest Streak</dt>
                <dd id="final-streak">{lastAttempt.longestStreak}</dd>
              </div>
            </dl>
            <div className="summary-footer">
              <p id="summary-detail" className="summary-detail">
                Completed "{lastAttempt.passageTitle}" — {lastAttempt.correctCount} of{' '}
                {lastAttempt.comparedCount} characters matched.
              </p>
              <button
                id="open-dashboard-btn"
                type="button"
                className="btn-secondary"
                onClick={onOpenDashboard}
              >
                View Analytics Dashboard
              </button>
            </div>
          </div>
        )}
      </section>

      <SpeedTrendChart theme={theme} attempts={attempts} compact />
    </div>
  );
}

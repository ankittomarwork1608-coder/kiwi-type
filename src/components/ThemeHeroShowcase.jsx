import React, { useEffect, useState } from 'react';

const THEME_SHOWCASE_META = {
  'cyber-lime': {
    label: 'CYBER LIME ENGINE',
    status: 'NEURAL SYNC · LIVE',
    caption: 'Real-time keystroke telemetry with sub-millisecond diffing.'
  },
  'dark-mode': {
    label: 'OBSIDIAN FOCUS',
    status: 'CADENCE LOCKED · 98%',
    caption: 'Low-glare focus mode tuned for sustained speed.'
  },
  gta6: {
    label: 'VICE SUNSET DRIVE',
    status: 'VICE NIGHTS · CRUISING',
    caption: 'Midnight neon cadence through Ocean Drive telemetry.'
  },
  'vintage-brass': {
    label: 'BRASS TYPEWRITER',
    status: 'CARRIAGE · TYPING',
    caption: 'Tactile brass keycaps and sliding platen rhythm.'
  },
  'classic-typewriter': {
    label: 'ARCHIVAL PRESS',
    status: 'INK RIBBON · TYPING',
    caption: 'Ruled paper carriage feed with crisp burgundy ink.'
  }
};

const CYBER_LINE = 'kiwi.coach({ wpm: 84, accuracy: "99.1%" });';
const BRASS_LINES = ['Kiwi Type · Brass', 'Precision rhythm'];
const CLASSIC_LINES = [
  'Steady rhythm beats raw speed.',
  'Accuracy builds lasting cadence.'
];

export function ThemeHeroShowcase({ theme, themes, onSelectTheme }) {
  const [tick, setTick] = useState(0);
  const meta = THEME_SHOWCASE_META[theme] || THEME_SHOWCASE_META['cyber-lime'];

  useEffect(() => {
    setTick(0);
    const intervalMs =
      theme === 'cyber-lime'
        ? 110
        : theme === 'classic-typewriter' || theme === 'vintage-brass'
          ? 140
          : 450;
    const id = window.setInterval(() => {
      setTick((prev) => (prev + 1) % 72);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [theme]);

  const cyberText = CYBER_LINE.slice(0, Math.min(CYBER_LINE.length, (tick % (CYBER_LINE.length + 8)) + 1));
  const brassFull = `${BRASS_LINES[0]}\n${BRASS_LINES[1]}`;
  const brassTotal = brassFull.length + 6;
  const brassCount = (tick % brassTotal) + 1;
  const brassText = brassFull.slice(0, Math.min(brassFull.length, brassCount));
  const brassLineIdx = brassText.includes('\n') ? 1 : 0;
  const brassLineLen = brassLineIdx === 0 ? brassText.length : brassText.split('\n')[1].length;
  const brassIsTyping = brassCount <= brassFull.length;
  const brassReturning = brassCount === BRASS_LINES[0].length + 1;
  const carriageShiftPx = Math.round(10 - Math.min(18, brassLineLen) * 1.1);
  const classicFull = `${CLASSIC_LINES[0]}\n${CLASSIC_LINES[1]}`;
  const classicCount = (tick % (classicFull.length + 10)) + 1;
  const classicDisplay = classicFull.slice(0, Math.min(classicFull.length, classicCount));
  const activeKeyIdx = tick % 5;

  return (
    <aside
      className={`hero-preview showcase-card showcase-${theme}`}
      aria-label="Theme animation showcase"
    >
      <div className="preview-header">
        <span className="preview-label">{meta.label}</span>
        <span className="preview-status showcase-status" data-theme-status={theme}>
          <span className="status-beacon" aria-hidden="true" />
          {meta.status}
        </span>
      </div>

      <div className="showcase-stage" aria-hidden="true">
        {theme === 'cyber-lime' && (
          <div className="anim-cyber">
            <div className="cyber-terminal">
              <span className="cyber-prompt">&gt;_</span>
              <span className="cyber-typed">{cyberText}</span>
              <span className="cyber-cursor" />
            </div>
            <div className="cyber-bars">
              {[0, 1, 2, 3, 4, 5, 6, 7].map((bar) => (
                <span
                  key={bar}
                  className="cyber-bar"
                  style={{ animationDelay: `${bar * 0.11}s` }}
                />
              ))}
            </div>
          </div>
        )}

        {theme === 'dark-mode' && (
          <div className="anim-dark">
            <svg viewBox="0 0 280 76" className="dark-wave-svg" role="presentation">
              <polyline
                className="dark-wave-bg"
                points="0,42 42,42 58,42 70,18 82,62 94,30 106,42 156,42 170,22 182,58 194,34 206,42 280,42"
              />
              <polyline
                className="dark-wave-pulse"
                points="0,42 42,42 58,42 70,18 82,62 94,30 106,42 156,42 170,22 182,58 194,34 206,42 280,42"
              />
            </svg>
            <div className="dark-rhythm-keys">
              {['F', 'O', 'C', 'U', 'S'].map((letter, idx) => (
                <span
                  key={letter}
                  className={`dark-rhythm-key${tick % 5 === idx ? ' is-lit' : ''}`}
                >
                  {letter}
                </span>
              ))}
            </div>
          </div>
        )}

        {theme === 'gta6' && (
          <div className="anim-gta6">
            <div className="gta-sky">
              <div className="gta-sun" />
              <div className="gta-hero-vi">VI</div>
              <div className="gta-palm gta-palm-left" />
              <div className="gta-palm gta-palm-right" />
            </div>
            <div className="gta-grid-floor">
              <div className="gta-grid-lines" />
              <div className="gta-speed-streak streak-a" />
              <div className="gta-speed-streak streak-b" />
            </div>
          </div>
        )}

        {theme === 'vintage-brass' && (
          <div className="anim-brass-tw">
            <div
              className={`btw-carriage${brassReturning ? ' is-returning' : ''}`}
              style={{ transform: `translateX(${carriageShiftPx}px)` }}
            >
              <span className={`btw-lever${brassReturning ? ' is-pulled' : ''}`} />
              <span className="btw-knob" />
              <div className="btw-paper">
                <span className="btw-paper-rule" />
                <pre className="btw-paper-text">
                  {brassText}
                  <span className="btw-cursor" />
                </pre>
              </div>
              <span className="btw-knob" />
            </div>
            <div className="btw-platen">
              <span className={`btw-spool btw-spool-l${brassIsTyping ? ' is-spinning' : ''}`} />
              <span className="btw-basket">
                <span className={`btw-arm btw-arm-l${brassIsTyping && tick % 2 === 0 ? ' is-swing' : ''}`} />
                <span className={`btw-arm btw-arm-r${brassIsTyping && tick % 2 === 1 ? ' is-swing' : ''}`} />
              </span>
              <span className={`btw-striker${brassIsTyping ? (tick % 2 === 0 ? ' is-up' : ' is-mid') : ''}`} />
              <span className={`btw-spool btw-spool-r${brassIsTyping ? ' is-spinning' : ''}`} />
            </div>
            <div className="btw-body">
              <span className="btw-rivet btw-rivet-l" />
              <span className="btw-nameplate">KIWI</span>
              <span className="btw-rivet btw-rivet-r" />
              <div className="btw-keyrow">
                {['Q', 'W', 'E', 'R', 'T', 'Y'].map((ch, idx) => (
                  <span
                    key={ch}
                    className={`btw-key${brassIsTyping && activeKeyIdx === idx % 5 ? ' is-pressed' : ''}`}
                  >
                    {ch}
                  </span>
                ))}
              </div>
              <div className="btw-keyrow">
                {['A', 'S', 'D', 'F', 'G'].map((ch, idx) => (
                  <span
                    key={ch}
                    className={`btw-key${brassIsTyping && (activeKeyIdx + 2) % 5 === idx ? ' is-pressed' : ''}`}
                  >
                    {ch}
                  </span>
                ))}
              </div>
              <div className="btw-keyrow btw-keyrow-bottom">
                <span className="btw-key btw-key-fn">DEL</span>
                <span className={`btw-key btw-key-space${brassIsTyping && tick % 7 === 0 ? ' is-pressed' : ''}`}>
                  SPACE
                </span>
                <span className={`btw-key btw-key-fn${brassReturning ? ' is-pressed' : ''}`}>RET</span>
              </div>
            </div>
          </div>
        )}

        {theme === 'classic-typewriter' && (
          <div className="anim-classic">
            <div className="classic-paper-feed">
              <pre className="classic-ink-text">
                {classicDisplay}
                <span className="classic-ink-cursor" />
              </pre>
            </div>
            <div className="classic-ribbon-strip">
              <span className="classic-spool" />
              <span className="classic-hammer" />
              <span className="classic-spool" />
            </div>
          </div>
        )}
      </div>

      <p className="showcase-caption">{meta.caption}</p>

      <div className="showcase-theme-pills" role="group" aria-label="Preview theme animations">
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
    </aside>
  );
}

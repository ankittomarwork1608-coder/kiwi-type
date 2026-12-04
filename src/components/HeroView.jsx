import React from 'react';
import { ThemeHeroShowcase } from './ThemeHeroShowcase.jsx';

export function HeroView({ theme, themes, onSelectTheme, attemptsCount, onStartPractice, onOpenDashboard }) {
  return (
    <div id="hero-view" className="view-panel hero-layout" role="tabpanel" aria-labelledby="tab-home">
      <section className="hero-grid" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <p className="hero-kicker">Kiwi Type</p>
          <h1 id="hero-heading" className="hero-title">
            Precision typing, <span className="hero-accent">measured per key.</span>
          </h1>
          <p className="hero-subtitle">
            Real-time character feedback, mistake-free streak tracking, and letter-level error
            analytics—built to pinpoint the exact keys holding back your speed.
          </p>

          <div className="hero-actions">
            <button
              id="hero-start-btn"
              type="button"
              className="btn-primary btn-lg"
              onClick={onStartPractice}
            >
              Start Typing
            </button>
            <button
              id="hero-dashboard-btn"
              type="button"
              className="btn-secondary btn-lg"
              onClick={onOpenDashboard}
            >
              {attemptsCount > 0 ? `Dashboard (${attemptsCount})` : 'Open Dashboard'}
            </button>
          </div>
        </div>

        <ThemeHeroShowcase theme={theme} themes={themes} onSelectTheme={onSelectTheme} />
      </section>

      <section className="spec-strip" aria-label="Core capabilities">
        <div className="spec-item">
          <h2>Keystroke-level diff</h2>
          <p>Instant correct/incorrect highlighting with backspace-safe score recomputation.</p>
        </div>
        <div className="spec-item">
          <h2>Expected-letter ranking</h2>
          <p>Normalizes case and filters out punctuation to surface your true weak keys.</p>
        </div>
        <div className="spec-item">
          <h2>Zero-friction persistence</h2>
          <p>All attempts and analytics save locally in your browser—no login required.</p>
        </div>
      </section>
    </div>
  );
}

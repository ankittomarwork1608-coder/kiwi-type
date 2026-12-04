import React, { useState } from 'react';
import {
  aggregateMistypedLetters,
  computeDashboardSummary,
  formatAccuracy,
  formatWpm
} from '../metrics.js';
import { SpeedTrendChart } from './SpeedTrendChart.jsx';

function formatTimestamp(isoString) {
  try {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function DashboardView({ theme, attempts, onBackToPractice, onClearHistory }) {
  const [passageFilter, setPassageFilter] = useState('all');

  const passageOptions = Array.from(
    new Map(attempts.map((a) => [a.passageId || a.passageTitle, a.passageTitle || 'Practice'])).entries()
  );

  const filteredAttempts =
    passageFilter === 'all'
      ? attempts
      : attempts.filter((a) => (a.passageId || a.passageTitle) === passageFilter);

  const summary = computeDashboardSummary(filteredAttempts);
  const rankedLetters = aggregateMistypedLetters(filteredAttempts).slice(0, 8);
  const maxMisses = rankedLetters.length > 0 ? rankedLetters[0].count : 1;
  const recentAttempts = filteredAttempts.slice(0, 15);

  return (
    <div id="dashboard-view" className="view-panel" role="tabpanel" aria-labelledby="tab-dashboard">
      <section className="panel-card" aria-labelledby="kpi-heading">
        <div className="section-header">
          <div>
            <h2 id="kpi-heading">Progress Overview</h2>
            <p className="panel-caption">
              Overall metrics aggregated from your locally saved attempts.
            </p>
          </div>
          <div className="toolbar-group">
            {attempts.length > 0 && (
              <select
                id="dashboard-passage-filter"
                className="passage-select"
                aria-label="Filter record by passage"
                value={passageFilter}
                onChange={(e) => setPassageFilter(e.target.value)}
              >
                <option value="all">All Passages ({attempts.length})</option>
                {passageOptions.map(([id, title]) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            )}
            <button
              id="back-to-practice-btn"
              type="button"
              className="btn-secondary"
              onClick={onBackToPractice}
            >
              Back to Practice
            </button>
          </div>
        </div>

        {summary.totalAttempts === 0 ? (
          <div id="dashboard-empty" className="empty-state">
            No completed attempts yet. Finish a practice passage to unlock your overall KPIs and error
            analytics.
          </div>
        ) : (
          <dl id="kpi-grid" className="kpi-grid">
            <div className="kpi-card">
              <dt>Total Attempts</dt>
              <dd id="kpi-attempts">{summary.totalAttempts}</dd>
            </div>
            <div className="kpi-card">
              <dt>Average WPM</dt>
              <dd id="kpi-avg-wpm">{formatWpm(summary.avgWpm)}</dd>
            </div>
            <div className="kpi-card">
              <dt>Average Accuracy</dt>
              <dd id="kpi-avg-accuracy">{formatAccuracy(summary.avgAccuracy)}</dd>
            </div>
            <div className="kpi-card">
              <dt>Best WPM</dt>
              <dd id="kpi-best-wpm">{formatWpm(summary.bestWpm)}</dd>
            </div>
            <div className="kpi-card">
              <dt>Best Streak</dt>
              <dd id="kpi-best-streak">{summary.bestStreak}</dd>
            </div>
          </dl>
        )}
      </section>

      <SpeedTrendChart theme={theme} attempts={filteredAttempts} />

      <div className="insights-grid">
        <section className="panel-card" aria-labelledby="letters-heading">
          <div className="section-header">
            <h2 id="letters-heading">Commonly Mistyped Letters</h2>
          </div>
          <p className="panel-caption">
            Expected letters missed across saved attempts (case-normalized, letters only).
          </p>

          {rankedLetters.length === 0 ? (
            <div id="letters-empty" className="empty-state">
              {filteredAttempts.length === 0
                ? 'No letter errors recorded yet. Complete an attempt to analyze your tricky keys.'
                : 'Zero letter errors across your saved attempts. Great accuracy!'}
            </div>
          ) : (
            <ol id="letters-list" className="letters-list">
              {rankedLetters.map((item) => (
                <li key={item.letter} className="letter-row">
                  <span className="letter-badge">{item.letter}</span>
                  <div className="letter-bar-track">
                    <div
                      className="letter-bar-fill"
                      style={{ width: `${Math.max(8, Math.round((item.count / maxMisses) * 100))}%` }}
                    />
                  </div>
                  <span className="letter-count">
                    {item.count} {item.count === 1 ? 'miss' : 'misses'}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="panel-card" aria-labelledby="history-heading">
          <div className="section-header">
            <h2 id="history-heading">Saved Attempts</h2>
            {attempts.length > 0 && (
              <button
                id="clear-history-btn"
                type="button"
                className="btn-secondary"
                onClick={onClearHistory}
              >
                Clear history
              </button>
            )}
          </div>
          <p className="panel-caption">
            Stored locally in your browser. Restarting practice keeps your history.
          </p>

          {recentAttempts.length === 0 ? (
            <div id="history-empty" className="empty-state">
              No saved attempts yet. Finish your first run to start tracking progress.
            </div>
          ) : (
            <ul id="history-list" className="history-list">
              {recentAttempts.map((attempt) => (
                <li key={attempt.id} className="history-item">
                  <div>
                    <div className="history-title">{attempt.passageTitle}</div>
                    <div className="history-meta">
                      {formatTimestamp(attempt.timestamp)} · Streak {attempt.longestStreak}
                    </div>
                  </div>
                  <div className="history-stats">
                    {formatWpm(attempt.wpm)} WPM · {formatAccuracy(attempt.accuracy)}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

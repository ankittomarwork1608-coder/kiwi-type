import React, { useEffect, useState } from 'react';
import { formatAccuracy, formatWpm } from '../metrics.js';

const CHART_META_BY_THEME = {
  'cyber-lime': { title: 'Neural Speed Trace', mode: 'line-sharp' },
  'dark-mode': { title: 'Cadence Curve', mode: 'area-smooth' },
  gta6: { title: 'Vice Velocity Graph', mode: 'vice-bars' },
  'vintage-brass': { title: 'Platen Speed Record', mode: 'brass-bars' },
  'classic-typewriter': { title: 'Ink Log · Speed Trend', mode: 'ink-plot' }
};

function formatShortTime(isoString) {
  try {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function formatDuration(elapsedMs) {
  if (typeof elapsedMs !== 'number' || !Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return '—';
  }
  return (elapsedMs / 1000).toFixed(1) + 's';
}

export function SpeedTrendChart({ theme, attempts, compact = false }) {
  const [metric, setMetric] = useState('wpm'); // 'wpm' | 'accuracy'
  const [selectedId, setSelectedId] = useState(null);
  const meta = CHART_META_BY_THEME[theme] || CHART_META_BY_THEME['cyber-lime'];

  const pointsData = attempts
    .slice(0, 20)
    .reverse()
    .map((a, idx) => {
      const wpmVal = typeof a.wpm === 'number' && Number.isFinite(a.wpm) ? Math.round(a.wpm) : 0;
      const accVal =
        typeof a.accuracy === 'number' && Number.isFinite(a.accuracy)
          ? Number(a.accuracy.toFixed(1))
          : 0;
      return {
        raw: a,
        id: a.id || String(idx),
        indexLabel: `#${idx + 1}`,
        title: a.passageTitle || 'Practice',
        time: formatShortTime(a.timestamp),
        duration: formatDuration(a.elapsedMs),
        wpm: wpmVal,
        accuracy: accVal,
        streak: a.longestStreak || 0,
        matched: `${a.correctCount || 0}/${a.comparedCount || 0}`,
        value: metric === 'accuracy' ? accVal : wpmVal
      };
    });

  useEffect(() => {
    if (pointsData.length === 0) {
      setSelectedId(null);
      return;
    }
    const stillExists = pointsData.some((p) => p.id === selectedId);
    if (!stillExists) {
      setSelectedId(pointsData[pointsData.length - 1].id);
    }
  }, [attempts, selectedId]);

  const metricUnit = metric === 'accuracy' ? '%' : 'WPM';
  const headingId = compact ? 'practice-speed-chart-heading' : 'speed-chart-heading';

  if (pointsData.length === 0) {
    return (
      <section className="panel-card speed-chart-card" aria-labelledby={headingId}>
        <div className="section-header">
          <h2 id={headingId}>{meta.title}</h2>
        </div>
        <div className="empty-state">
          Complete a practice passage to see your WPM, speed graph, and per-session breakdown for every practice run.
        </div>
      </section>
    );
  }

  const width = 640;
  const height = compact ? 172 : 200;
  const padX = 42;
  const padTop = 24;
  const padBottom = 32;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const peakVal = Math.max(...pointsData.map((p) => p.value));
  const latestVal = pointsData[pointsData.length - 1].value;
  const yMax = metric === 'accuracy' ? 100 : Math.ceil(Math.max(40, peakVal) / 10) * 10;

  const isBars = meta.mode === 'vice-bars' || meta.mode === 'brass-bars';
  const barWidth = Math.min(34, Math.max(12, Math.floor((plotW / Math.max(3, pointsData.length)) * 0.52)));
  const xInset = isBars ? Math.ceil(barWidth / 2) + 12 : 10;
  const usablePlotW = plotW - xInset * 2;
  const gradSuffix = compact ? 'practice' : 'dash';

  const coords = pointsData.map((p, idx) => {
    const x =
      pointsData.length === 1
        ? padX + plotW / 2
        : padX + xInset + (idx / (pointsData.length - 1)) * usablePlotW;
    const y = padTop + plotH - (Math.min(yMax, p.value) / yMax) * plotH;
    const isBest = p.value === peakVal && peakVal > 0;
    const isLatest = idx === pointsData.length - 1;
    const isSelected = p.id === selectedId;
    return { ...p, x, y, isBest, isLatest, isSelected };
  });

  const selectedSession =
    coords.find((c) => c.id === selectedId) || coords[coords.length - 1];

  const polyPoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPath =
    coords.length > 0
      ? `M ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} ` +
        coords.map((c) => `L ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ') +
        ` L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  return (
    <section
      className={`panel-card speed-chart-card chart-mode-${meta.mode}${compact ? ' is-compact' : ''}`}
      aria-labelledby={headingId}
    >
      <div className="section-header">
        <div>
          <h2 id={headingId}>{meta.title}</h2>
          <span className="formula-note">
            {pointsData.length} {pointsData.length === 1 ? 'session' : 'sessions'} · Latest {latestVal}
            {metric === 'accuracy' ? '%' : ' WPM'} · Best {peakVal}
            {metric === 'accuracy' ? '%' : ' WPM'}
          </span>
        </div>

        <div className="chart-metric-toggle" role="group" aria-label="Chart metric">
          <button
            type="button"
            className={`showcase-pill${metric === 'wpm' ? ' is-active' : ''}`}
            aria-pressed={metric === 'wpm'}
            onClick={() => setMetric('wpm')}
          >
            WPM
          </button>
          <button
            type="button"
            className={`showcase-pill${metric === 'accuracy' ? ' is-active' : ''}`}
            aria-pressed={metric === 'accuracy'}
            onClick={() => setMetric('accuracy')}
          >
            Accuracy %
          </button>
        </div>
      </div>

      <div className="speed-chart-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="speed-chart-svg"
          role="img"
          aria-label={`${meta.title} (${metricUnit}) across ${pointsData.length} saved practice sessions`}
        >
          <defs>
            <linearGradient id={`darkOrangeArea-${gradSuffix}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fb923c" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id={`viceBarGrad-${gradSuffix}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff3b9a" />
              <stop offset="55%" stopColor="#ff8a5b" />
              <stop offset="100%" stopColor="#00e5ff" />
            </linearGradient>
            <linearGradient id={`brassBarGrad-${gradSuffix}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fffbe8" />
              <stop offset="45%" stopColor="#ebd68a" />
              <stop offset="100%" stopColor="#b59236" />
            </linearGradient>
          </defs>

          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const val = Math.round(yMax * ratio);
            return (
              <g key={ratio}>
                <line x1={padX} y1={y} x2={width - padX} y2={y} className="chart-grid-line" />
                <text x={padX - 8} y={y + 4} textAnchor="end" className="chart-axis-text">
                  {metric === 'accuracy' ? `${val}%` : val}
                </text>
              </g>
            );
          })}

          {meta.mode === 'area-smooth' && coords.length > 1 && (
            <path d={areaPath} fill={`url(#darkOrangeArea-${gradSuffix})`} />
          )}

          {isBars &&
            coords.map((c) => {
              const barH = Math.max(4, padTop + plotH - c.y);
              return (
                <rect
                  key={c.id}
                  x={c.x - barWidth / 2}
                  y={c.y}
                  width={barWidth}
                  height={barH}
                  rx={meta.mode === 'brass-bars' ? 3 : 2}
                  fill={
                    meta.mode === 'vice-bars'
                      ? `url(#viceBarGrad-${gradSuffix})`
                      : `url(#brassBarGrad-${gradSuffix})`
                  }
                  className={`chart-bar${c.isSelected ? ' is-selected' : ''}`}
                  onClick={() => setSelectedId(c.id)}
                >
                  <title>{`${c.indexLabel} ${c.title} (${c.time}): ${c.wpm} WPM · ${c.accuracy}%`}</title>
                </rect>
              );
            })}

          {(!isBars || meta.mode === 'vice-bars') && coords.length > 1 && (
            <polyline fill="none" points={polyPoints} className="chart-line" />
          )}

          {coords.map((c) => (
            <g
              key={c.id}
              className="chart-point-group"
              onClick={() => setSelectedId(c.id)}
              style={{ cursor: 'pointer' }}
            >
              {c.isBest && <circle cx={c.x} cy={c.y} r="8.5" className="chart-best-ring" />}
              {meta.mode === 'line-sharp' ? (
                <rect
                  x={c.x - 4.5}
                  y={c.y - 4.5}
                  width="9"
                  height="9"
                  className={`chart-node${c.isLatest ? ' is-latest' : ''}${c.isSelected ? ' is-selected' : ''}`}
                >
                  <title>{`${c.indexLabel} ${c.title} (${c.time}): ${c.wpm} WPM · ${c.accuracy}%`}</title>
                </rect>
              ) : (
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={c.isSelected ? '6' : c.isLatest ? '5.2' : '4.2'}
                  className={`chart-node${c.isLatest ? ' is-latest' : ''}${c.isSelected ? ' is-selected' : ''}`}
                >
                  <title>{`${c.indexLabel} ${c.title} (${c.time}): ${c.wpm} WPM · ${c.accuracy}%`}</title>
                </circle>
              )}
              <text x={c.x} y={c.y - 11} textAnchor="middle" className="chart-value-text">
                {metric === 'accuracy' ? `${c.value}%` : c.value}
              </text>
              <text x={c.x} y={height - 10} textAnchor="middle" className="chart-axis-text">
                {c.indexLabel}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {selectedSession && (
        <div className="session-inspector" aria-live="polite">
          <div className="session-inspector-title">
            <span className="session-pill">{selectedSession.indexLabel}</span>
            <strong>{selectedSession.title}</strong>
            <span className="session-time">{selectedSession.time}</span>
          </div>
          <dl className="session-inspector-metrics">
            <div>
              <dt>Speed</dt>
              <dd>{formatWpm(selectedSession.raw.wpm)} WPM</dd>
            </div>
            <div>
              <dt>Accuracy</dt>
              <dd>{formatAccuracy(selectedSession.raw.accuracy)}</dd>
            </div>
            <div>
              <dt>Streak</dt>
              <dd>{selectedSession.streak}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{selectedSession.duration}</dd>
            </div>
            <div>
              <dt>Matched</dt>
              <dd>{selectedSession.matched}</dd>
            </div>
          </dl>
        </div>
      )}

      <div className="session-log-wrap">
        <div className="session-log-header">
          <span>Every Practice Session</span>
          <span className="formula-note">Click any session to inspect it on the graph</span>
        </div>
        <ul className="session-log-list">
          {coords
            .slice()
            .reverse()
            .map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`session-log-row${item.isSelected ? ' is-selected' : ''}`}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span className="session-log-left">
                    <span className="session-pill">{item.indexLabel}</span>
                    <span className="session-log-title">{item.title}</span>
                    <span className="session-time">{item.time}</span>
                  </span>
                  <span className="session-log-right">
                    <span>{formatWpm(item.raw.wpm)} WPM</span>
                    <span>{formatAccuracy(item.raw.accuracy)}</span>
                    <span>{item.duration}</span>
                    <span>Streak {item.streak}</span>
                  </span>
                </button>
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}

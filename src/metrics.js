/**
 * Computes live or final typing metrics from the target passage,
 * current typed text, and elapsed time in milliseconds.
 */
export function computeMetrics(passage, typedText, elapsedMs) {
  const safePassage = typeof passage === 'string' ? passage : '';
  const safeTyped = typeof typedText === 'string' ? typedText : '';
  const comparedCount = Math.min(safeTyped.length, safePassage.length);

  let correctCount = 0;
  let currentStreak = 0;
  let longestStreak = 0;

  for (let i = 0; i < comparedCount; i++) {
    if (safeTyped[i] === safePassage[i]) {
      correctCount++;
      currentStreak++;
      if (currentStreak > longestStreak) {
        longestStreak = currentStreak;
      }
    } else {
      currentStreak = 0;
    }
  }

  const accuracy = comparedCount > 0 ? (correctCount / comparedCount) * 100 : null;
  const wpm =
    comparedCount > 0 && elapsedMs > 0
      ? correctCount / 5 / (elapsedMs / 60000)
      : null;

  return {
    comparedCount,
    correctCount,
    longestStreak,
    accuracy,
    wpm
  };
}

/**
 * Counts mistyped expected letters (a-z, case-normalized) for a single attempt.
 * Punctuation, whitespace, and numbers are excluded.
 */
export function extractMistypedLetters(passage, typedText) {
  const safePassage = typeof passage === 'string' ? passage : '';
  const safeTyped = typeof typedText === 'string' ? typedText : '';
  const comparedCount = Math.min(safeTyped.length, safePassage.length);
  const counts = {};

  for (let i = 0; i < comparedCount; i++) {
    if (safeTyped[i] !== safePassage[i]) {
      const expectedChar = safePassage[i];
      if (/^[a-zA-Z]$/.test(expectedChar)) {
        const normalized = expectedChar.toLowerCase();
        counts[normalized] = (counts[normalized] || 0) + 1;
      }
    }
  }

  return counts;
}

/**
 * Aggregates mistyped letter counts across an array of saved attempts,
 * returning entries sorted by descending count then alphabetically.
 */
export function aggregateMistypedLetters(attempts) {
  const totals = {};
  if (!Array.isArray(attempts)) {
    return [];
  }

  for (let i = 0; i < attempts.length; i++) {
    const letterMap = attempts[i] && attempts[i].mistypedLetters;
    if (!letterMap || typeof letterMap !== 'object') {
      continue;
    }
    for (const letter of Object.keys(letterMap)) {
      const count = Number(letterMap[letter]) || 0;
      if (count > 0 && /^[a-z]$/.test(letter)) {
        totals[letter] = (totals[letter] || 0) + count;
      }
    }
  }

  return Object.keys(totals)
    .map((letter) => ({ letter, count: totals[letter] }))
    .sort((a, b) => (b.count !== a.count ? b.count - a.count : a.letter.localeCompare(b.letter)));
}

export function formatWpm(wpm) {
  if (wpm === null || !Number.isFinite(wpm)) {
    return '—';
  }
  return String(Math.round(wpm));
}

export function formatAccuracy(accuracy) {
  if (accuracy === null || !Number.isFinite(accuracy)) {
    return '—';
  }
  return accuracy.toFixed(1).replace(/\.0$/, '') + '%';
}

/**
 * Computes overall dashboard KPIs across saved attempts.
 */
export function computeDashboardSummary(attempts) {
  if (!Array.isArray(attempts) || attempts.length === 0) {
    return {
      totalAttempts: 0,
      avgWpm: null,
      avgAccuracy: null,
      bestWpm: null,
      bestStreak: 0
    };
  }

  let wpmSum = 0;
  let wpmCount = 0;
  let bestWpm = null;
  let accSum = 0;
  let accCount = 0;
  let bestStreak = 0;

  for (const a of attempts) {
    if (!a || typeof a !== 'object') {
      continue;
    }
    if (typeof a.wpm === 'number' && Number.isFinite(a.wpm)) {
      wpmSum += a.wpm;
      wpmCount++;
      if (bestWpm === null || a.wpm > bestWpm) {
        bestWpm = a.wpm;
      }
    }
    if (typeof a.accuracy === 'number' && Number.isFinite(a.accuracy)) {
      accSum += a.accuracy;
      accCount++;
    }
    if (typeof a.longestStreak === 'number' && a.longestStreak > bestStreak) {
      bestStreak = a.longestStreak;
    }
  }

  return {
    totalAttempts: attempts.length,
    avgWpm: wpmCount > 0 ? wpmSum / wpmCount : null,
    avgAccuracy: accCount > 0 ? accSum / accCount : null,
    bestWpm,
    bestStreak
  };
}

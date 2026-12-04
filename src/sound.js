let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') {
    return null;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) {
    return null;
  }
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playMechanicalNoiseClick(ctx, startTime, durationSec, centerHz, qVal, gainLevel) {
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.32));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(centerHz, startTime);
  filter.Q.setValueAtTime(qVal, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(gainLevel, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(startTime);
}

function playBodyThump(ctx, startTime, startHz, endHz, durationSec, gainLevel) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(startHz, startTime);
  osc.frequency.exponentialRampToValueAtTime(endHz, startTime + durationSec);
  gain.gain.setValueAtTime(gainLevel, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + durationSec + 0.005);
}

/**
 * Plays an authentic vintage mechanical typewriter clack & bell ding,
 * or cyber/focus keystroke click depending on active theme.
 * @param {'correct' | 'error' | 'backspace' | 'complete'} type
 * @param {string} theme
 */
export function playTypingSound(type, theme) {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const now = ctx.currentTime;
  const isTypewriter = theme === 'classic-typewriter' || theme === 'vintage-brass';

  if (isTypewriter) {
    if (type === 'complete') {
      // Quick carriage return zip + classic two-harmonic brass bell "DING!"
      playMechanicalNoiseClick(ctx, now, 0.06, 1300, 1.2, 0.08);
      const bellAt = now + 0.05;
      [2093, 4186].forEach((freq, idx) => {
        const bell = ctx.createOscillator();
        const gain = ctx.createGain();
        bell.type = 'sine';
        bell.frequency.setValueAtTime(freq, bellAt);
        gain.gain.setValueAtTime(idx === 0 ? 0.12 : 0.045, bellAt);
        gain.gain.exponentialRampToValueAtTime(0.0006, bellAt + (idx === 0 ? 0.65 : 0.35));
        bell.connect(gain);
        gain.connect(ctx.destination);
        bell.start(bellAt);
        bell.stop(bellAt + 0.68);
      });
      return;
    }

    if (type === 'error') {
      playMechanicalNoiseClick(ctx, now, 0.048, 700, 1.1, 0.14);
      playBodyThump(ctx, now, 145, 72, 0.06, 0.08);
      return;
    }

    if (type === 'backspace') {
      playMechanicalNoiseClick(ctx, now, 0.026, 1180, 1.5, 0.09);
      playBodyThump(ctx, now, 310, 175, 0.028, 0.04);
      return;
    }

    // Two-stage vintage mechanical keystroke: ribbon strike + escapement ratchet tick
    playMechanicalNoiseClick(ctx, now, 0.032, 1950, 1.3, 0.15);
    playBodyThump(ctx, now, 225, 88, 0.03, 0.07);
    playMechanicalNoiseClick(ctx, now + 0.017, 0.015, 2900, 1.8, 0.055);
    return;
  }

  if (type === 'complete') {
    const notes = [523.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      gain.gain.setValueAtTime(0.07, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.17);
    });
    return;
  }

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  if (type === 'error') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.06);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
    return;
  }

  if (type === 'backspace') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(480, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.025);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);
    return;
  }

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1150, now);
  osc.frequency.exponentialRampToValueAtTime(360, now + 0.022);
  gain.gain.setValueAtTime(0.06, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.03);
}

/**
 * Optional lightweight Web Audio cues for the Race Broadcast.
 * Always fails silently when audio context is blocked or unavailable.
 */

let cachedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!cachedCtx) cachedCtx = new Ctor();
    if (cachedCtx.state === 'suspended') {
      cachedCtx.resume().catch(() => undefined);
    }
    return cachedCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.08,
  delaySec = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // ignore audio playback restrictions
  }
}

export function playGatesOpenCue() {
  playTone(587.33, 0.14, 'square', 0.045, 0);
  playTone(880, 0.24, 'triangle', 0.065, 0.08);
}

export function playSkillActivationCue(isEvolved = false) {
  if (isEvolved) {
    playTone(523.25, 0.18, 'triangle', 0.055, 0);
    playTone(659.25, 0.18, 'triangle', 0.055, 0.07);
    playTone(783.99, 0.22, 'triangle', 0.06, 0.14);
    playTone(1046.5, 0.34, 'sine', 0.07, 0.21);
  } else {
    playTone(587.33, 0.16, 'triangle', 0.045, 0);
    playTone(880, 0.26, 'sine', 0.055, 0.07);
  }
}

export function playFinishBellCue(isWin = false) {
  if (isWin) {
    playTone(523.25, 0.22, 'triangle', 0.06, 0);
    playTone(659.25, 0.22, 'triangle', 0.06, 0.12);
    playTone(783.99, 0.28, 'triangle', 0.065, 0.24);
    playTone(1046.5, 0.5, 'sine', 0.075, 0.36);
  } else {
    playTone(659.25, 0.22, 'triangle', 0.05, 0);
    playTone(523.25, 0.32, 'sine', 0.045, 0.14);
  }
}

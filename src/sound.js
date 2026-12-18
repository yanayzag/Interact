let ctx;
export function quack() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime;
    for (const [d, f] of [[0, 1], [0.18, 0.9]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), bp = ctx.createBiquadFilter();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(620 * f, t + d);
      o.frequency.exponentialRampToValueAtTime(340 * f, t + d + 0.14);
      bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 2.5;
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.35, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.16);
      o.connect(bp).connect(g).connect(ctx.destination);
      o.start(t + d); o.stop(t + d + 0.18);
    }
  } catch { /* audio not available */ }
}
export const buzz = (p = [40, 60, 40]) => navigator.vibrate?.(p);

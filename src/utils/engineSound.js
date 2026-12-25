// Web Audio API Synthesizer for Porsche 911 GT3 4.0L Flat-6 Boxer Engine Rev
// Reuses a single shared AudioContext so repeated clicks never hit browser context limits.
let sharedAudioCtx = null;

function getAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playEngineRev() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const subOsc = ctx.createOscillator();

    const mainGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = 'sawtooth';
    osc2.type = 'square';
    subOsc.type = 'triangle';

    const now = ctx.currentTime;

    // Flat-6 harmonic sweep: Idle -> 9,000 RPM redline -> settle back down
    osc1.frequency.setValueAtTime(95, now);
    osc1.frequency.exponentialRampToValueAtTime(520, now + 1.15);
    osc1.frequency.exponentialRampToValueAtTime(110, now + 2.4);

    osc2.frequency.setValueAtTime(142, now);
    osc2.frequency.exponentialRampToValueAtTime(780, now + 1.15);
    osc2.frequency.exponentialRampToValueAtTime(165, now + 2.4);

    subOsc.frequency.setValueAtTime(47, now);
    subOsc.frequency.exponentialRampToValueAtTime(260, now + 1.15);
    subOsc.frequency.exponentialRampToValueAtTime(55, now + 2.4);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(3400, now + 1.15);
    filter.frequency.exponentialRampToValueAtTime(500, now + 2.4);

    mainGain.gain.setValueAtTime(0.01, now);
    mainGain.gain.linearRampToValueAtTime(0.32, now + 0.28);
    mainGain.gain.linearRampToValueAtTime(0.40, now + 1.15);
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + 2.45);

    osc1.connect(filter);
    osc2.connect(filter);
    subOsc.connect(filter);
    filter.connect(mainGain);
    mainGain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    subOsc.start(now);

    osc1.stop(now + 2.48);
    osc2.stop(now + 2.48);
    subOsc.stop(now + 2.48);

    // Cleanly disconnect nodes after playback completes
    osc1.onended = () => {
      try {
        osc1.disconnect();
        osc2.disconnect();
        subOsc.disconnect();
        filter.disconnect();
        mainGain.disconnect();
      } catch {
        // Ignore already disconnected nodes
      }
    };
  } catch (err) {
    console.log('Audio playback error:', err);
  }
}

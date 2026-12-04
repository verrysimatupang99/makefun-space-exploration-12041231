// Procedural audio for the Purnama: no sampled or borrowed music, only small
// WebAudio voices shaped in-session. The melodic cells use an original five-tone
// survey motif inspired by archipelagic bell timbres rather than any existing piece.

export function createAudio() {
  let ctx = null;
  let master = null;
  let ambientTimer = 0;
  let thrustOsc = null;
  let thrustGain = null;
  let scanOsc = null;
  let scanGain = null;

  const scale = [196, 220.5, 261.6, 294, 343];

  function ensure() {
    if (ctx) return true;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);
    return true;
  }

  function tone(freq, duration = 0.18, type = 'sine', volume = 0.12, when = 0) {
    if (!ensure()) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(volume, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(master);
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  function noise(duration = 0.16, volume = 0.05) {
    if (!ensure()) return;
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = volume;
    src.buffer = buffer;
    src.connect(gain).connect(master);
    src.start();
  }

  function setLoop(kind, active, frequency, volume) {
    if (!ensure()) return;
    let osc = kind === 'thrust' ? thrustOsc : scanOsc;
    let gain = kind === 'thrust' ? thrustGain : scanGain;
    if (active && !osc) {
      osc = ctx.createOscillator();
      gain = ctx.createGain();
      osc.type = kind === 'thrust' ? 'sawtooth' : 'sine';
      osc.frequency.value = frequency;
      gain.gain.value = 0;
      osc.connect(gain).connect(master);
      osc.start();
      if (kind === 'thrust') {
        thrustOsc = osc;
        thrustGain = gain;
      } else {
        scanOsc = osc;
        scanGain = gain;
      }
    }
    if (osc && gain) {
      osc.frequency.setTargetAtTime(frequency, ctx.currentTime, 0.08);
      gain.gain.setTargetAtTime(active ? volume : 0, ctx.currentTime, 0.06);
      if (!active) {
        const oldOsc = osc;
        const oldGain = gain;
        setTimeout(() => {
          try { oldOsc.stop(); oldOsc.disconnect(); oldGain.disconnect(); } catch { /* already stopped */ }
        }, 180);
        if (kind === 'thrust') {
          thrustOsc = null;
          thrustGain = null;
        } else {
          scanOsc = null;
          scanGain = null;
        }
      }
    }
  }

  return {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume();
    },
    event(name) {
      if (!ensure()) return;
      if (name === 'click') tone(392, 0.07, 'triangle', 0.05);
      if (name === 'open') {
        tone(scale[2], 0.13, 'sine', 0.08);
        tone(scale[3], 0.16, 'sine', 0.055, 0.06);
      }
      if (name === 'discovery') {
        tone(scale[0], 0.22, 'sine', 0.12);
        tone(scale[2], 0.28, 'triangle', 0.1, 0.09);
        tone(scale[4], 0.34, 'sine', 0.085, 0.18);
      }
      if (name === 'feat') {
        tone(scale[4], 0.16, 'triangle', 0.1);
        tone(scale[3], 0.2, 'triangle', 0.08, 0.08);
      }
      if (name === 'error') tone(98, 0.18, 'square', 0.055);
      if (name === 'impact') noise(0.22, 0.09);
      if (name === 'complete') {
        for (let i = 0; i < 5; i += 1) tone(scale[i], 0.25, 'sine', 0.08, i * 0.07);
      }
    },
    update(dt, run) {
      if (!ctx || ctx.state !== 'running') return;
      const thrusting = run.mode === 'playing' && !run.overlay && run.ship.burn > 0.05;
      setLoop('thrust', thrusting, 48 + Math.min(80, Math.hypot(run.ship.vx, run.ship.vy) * 0.25), 0.025);
      setLoop('scan', run.scanning.active, 510 + Math.sin(performance.now() / 180) * 80, 0.018);
      ambientTimer -= dt;
      if (ambientTimer <= 0 && run.mode === 'playing') {
        ambientTimer = 5.5 + Math.random() * 4;
        const base = scale[Math.floor(Math.random() * scale.length)];
        tone(base / 2, 1.1, 'sine', 0.025);
        tone(base, 0.85, 'triangle', 0.018, 0.22);
      }
    },
  };
}

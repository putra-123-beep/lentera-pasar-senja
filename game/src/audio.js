// Every sound the game makes is synthesised here with WebAudio: no audio files, no
// network. A soft pentatonic pluck (a gamelan whisper) drifts through the market, and
// each action answers at once — a footstep, a chime, a pour, a spark, a win.
const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

/** Create the sound engine. It stays silent until the first pointer gesture wakes it. */
export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let pluckTimer = 0;
  let nextPluckAt = 0;
  let pluckIndex = 0;

  function ensure() {
    if (ctx) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  /** Call from any pointer or key gesture: the browser only lets sound start after one. */
  function wake() {
    if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function tone(freq, when, dur, type, vol, slideTo) {
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, when + dur);
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(vol, when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  function noise(when, dur, vol, filterFreq) {
    if (!ctx || muted) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(when);
    src.stop(when + dur);
  }

  function now() {
    return ctx ? ctx.currentTime : 0;
  }

  return {
    wake,
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },

    /** The market's own music: one soft pentatonic pluck every couple of seconds. */
    ambient(dt) {
      if (!ctx || muted) return;
      pluckTimer += dt;
      if (pluckTimer < nextPluckAt) return;
      pluckTimer = 0;
      nextPluckAt = 1.8 + Math.random() * 1.6;
      const t = now();
      const note = PENTATONIC[pluckIndex % PENTATONIC.length];
      pluckIndex += 1;
      tone(note, t, 1.4, 'sine', 0.05);
      tone(note * 2, t, 0.7, 'triangle', 0.02);
    },

    click() {
      if (!ensure()) return;
      tone(660, now(), 0.07, 'triangle', 0.12);
    },
    footstep() {
      if (!ensure()) return;
      noise(now(), 0.06, 0.05, 300 + Math.random() * 120);
    },
    pickup() {
      if (!ensure()) return;
      const t = now();
      tone(523.25, t, 0.18, 'sine', 0.14);
      tone(783.99, t + 0.09, 0.3, 'sine', 0.14);
    },
    unlock() {
      if (!ensure()) return;
      const t = now();
      tone(220, t, 0.06, 'square', 0.08);
      tone(330, t + 0.1, 0.09, 'square', 0.08);
    },
    pour() {
      if (!ensure()) return;
      noise(now(), 0.7, 0.09, 900);
    },
    ignite() {
      if (!ensure()) return;
      const t = now();
      noise(t, 0.5, 0.16, 2400);
      tone(180, t, 0.9, 'sine', 0.1, 90);
      tone(523.25, t + 0.15, 0.5, 'sine', 0.08);
    },
    meow() {
      if (!ensure()) return;
      const t = now();
      tone(620, t, 0.28, 'sine', 0.12, 880);
      tone(880, t + 0.3, 0.2, 'sine', 0.08, 700);
    },
    denied() {
      if (!ensure()) return;
      tone(196, now(), 0.14, 'triangle', 0.1);
    },
    win() {
      if (!ensure()) return;
      const t = now();
      PENTATONIC.slice(0, 6).forEach((freq, i) => {
        tone(freq, t + i * 0.13, 0.6, 'sine', 0.13);
        tone(freq / 2, t + i * 0.13, 0.9, 'triangle', 0.05);
      });
      tone(1046.5, t + 0.85, 1.4, 'sine', 0.12);
    },
  };
}

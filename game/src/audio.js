// Tiny WebAudio synth: engine hum, hoop chime, graze thud, delivery bell.
"use strict";
AMR.audio = (() => {
  let ctx = null, engine = null, muted = false;
  function ensure() {
    if (ctx || muted) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = "sawtooth"; osc.frequency.value = 58; gain.gain.value = 0.015;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass"; filter.frequency.value = 320;
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start(); engine = { osc, gain };
    } catch (e) { ctx = null; }
  }
  function tone(freq, dur, type, vol, slide) {
    if (!ctx || muted) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(vol || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  }
  return {
    unlock: ensure,
    setEngine(speed01, on) {
      if (!engine) return;
      engine.osc.frequency.value = 48 + speed01 * 66;
      engine.gain.gain.value = on && !muted ? 0.012 + speed01 * 0.02 : 0;
    },
    hoop(combo) { tone(660 + combo * 60, 0.22, "sine", 0.09, 990 + combo * 60); },
    bell() { tone(1180, 0.5, "triangle", 0.1); tone(1770, 0.35, "sine", 0.05); },
    thud() { tone(90, 0.3, "square", 0.12, 45); },
    stall() { tone(440, 0.16, "square", 0.05); },
    toggleMute() { muted = !muted; if (engine) engine.gain.gain.value = 0; return muted; },
    get muted() { return muted; }
  };
})();

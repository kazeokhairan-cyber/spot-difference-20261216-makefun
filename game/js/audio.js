// audio.js — every sound is synthesised with WebAudio; no audio files.
// A soft pentatonic chime climbs with the streak, misclicks thud, the
// hint shimmers, and clearing a scene plays a little lantern festival.
"use strict";

LR.Audio = class GameAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }
  // Browsers require a user gesture before audio may start.
  wake() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
  tone(freq, at, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol || 0.22, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
  // Pentatonic ladder: each streak step rings one note higher.
  found(streak) {
    this.wake();
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    const base = scale[Math.min(streak, scale.length - 1)];
    this.tone(base, 0, 0.34, "triangle", 0.3);
    this.tone(base * 1.5, 0.07, 0.4, "sine", 0.22);
    this.tone(base * 2, 0.14, 0.5, "sine", 0.14);
  }
  misclick() {
    this.wake();
    this.tone(150, 0, 0.22, "square", 0.12, 82);
    this.tone(96, 0.02, 0.26, "triangle", 0.2, 64);
  }
  hint() {
    this.wake();
    [1567.98, 2093, 2637].forEach((f, i) => this.tone(f, i * 0.09, 0.42, "sine", 0.1));
  }
  tick() {
    this.tone(1174.66, 0, 0.07, "square", 0.05);
  }
  sceneClear() {
    this.wake();
    [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
      this.tone(f, i * 0.11, 0.55, "triangle", 0.26));
    this.tone(1567.98, 0.58, 0.9, "sine", 0.18);
  }
  gameOver() {
    this.wake();
    [392, 349.23, 311.13, 261.63].forEach((f, i) =>
      this.tone(f, i * 0.2, 0.5, "triangle", 0.22));
  }
  click() {
    this.wake();
    this.tone(740, 0, 0.06, "triangle", 0.1);
  }
};

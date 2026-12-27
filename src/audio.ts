import type { Settings } from './game';

let context: AudioContext | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;
let musicIndex = 0;
let currentSettings: Settings = { sound: true, music: false, volume: .55, motion: true };
function getContext(): AudioContext | null {
  try { if (!context) context = new AudioContext(); if (context.state === 'suspended') void context.resume(); return context; } catch { return null; }
}
function tone(frequency: number, duration: number, delay = 0, type: OscillatorType = 'sine', volume = .12) {
  const ctx = getContext(); if (!ctx) return;
  const oscillator = ctx.createOscillator(); const gain = ctx.createGain();
  const start = ctx.currentTime + delay;
  oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(volume * currentSettings.volume, start + .012); gain.gain.exponentialRampToValueAtTime(.001, start + duration);
  oscillator.connect(gain); gain.connect(ctx.destination); oscillator.start(start); oscillator.stop(start + duration + .03);
}
function noise(duration: number, delay = 0) {
  const ctx = getContext(); if (!ctx) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate); const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource(); source.buffer = buffer; const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 600;
  const gain = ctx.createGain(); gain.gain.value = .15 * currentSettings.volume; source.connect(filter); filter.connect(gain); gain.connect(ctx.destination); source.start(ctx.currentTime + delay);
}
export function playSound(kind: 'click' | 'operation' | 'card' | 'correct' | 'wrong' | 'rocket' | 'meteor' | 'win') {
  if (!currentSettings.sound) return;
  if (kind === 'click') { tone(660, .09, 0, 'sine', .08); return; }
  if (kind === 'operation') { [220, 330, 440, 550, 660].forEach((n, i) => tone(n, .09, i * .08, 'triangle', .1)); return; }
  if (kind === 'card') { tone(440, .15, 0, 'triangle', .12); tone(880, .2, .1, 'sine', .1); return; }
  if (kind === 'correct') { [523, 659, 784, 1047].forEach((n, i) => tone(n, .23, i * .09, 'sine', .14)); return; }
  if (kind === 'wrong') { tone(300, .2, 0, 'triangle', .13); tone(220, .3, .15, 'triangle', .13); return; }
  if (kind === 'rocket') { [150, 220, 330, 440, 660, 880, 1320].forEach((n, i) => tone(n, .3, i * .08, 'sawtooth', .035)); noise(.6, .1); return; }
  if (kind === 'meteor') { noise(.6); tone(90, .5, 0, 'sawtooth', .12); return; }
  if (kind === 'win') { [523, 659, 784, 1047, 784, 1047, 1319].forEach((n, i) => tone(n, .45, i * .15, 'triangle', .14)); return; }
}
export function configureAudio(settings: Settings) {
  currentSettings = settings;
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  if (settings.music) {
    const melody = [261.63, 392, 523.25, 659.25, 587.33, 392, 329.63, 440, 261.63, 392, 523.25, 784, 659.25, 523.25, 440, 392];
    const tick = () => { tone(melody[musicIndex % melody.length], 1.3, 0, 'sine', .045); if (musicIndex % 4 === 0) tone(melody[musicIndex % melody.length] / 2, 2, 0, 'triangle', .025); musicIndex++; };
    tick(); musicTimer = setInterval(tick, 700);
  }
}
export function stopAudio() { if (musicTimer) clearInterval(musicTimer); musicTimer = null; }

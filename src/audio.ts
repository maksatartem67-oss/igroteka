import type { Sound } from './types';

// Звуки синтезируются в браузере — никаких mp3 качать не нужно.
let ac: AudioContext | null = null;
let muted = localStorage.getItem('igroteka:muted') === '1';

export const isMuted = () => muted;
export function setMuted(v: boolean) {
  muted = v;
  localStorage.setItem('igroteka:muted', v ? '1' : '0');
  if (v) window.speechSynthesis?.cancel();
}

function tone(freq: number, delay: number, dur: number, type: OscillatorType = 'sine', vol = 0.16) {
  if (muted) return;
  try {
    ac ??= new AudioContext();
    if (ac.state === 'suspended') void ac.resume();
    const t = ac.currentTime + delay;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  } catch {
    /* звук недоступен — играем без него */
  }
}

export const sound: Sound = {
  click: () => tone(660, 0, 0.07, 'triangle', 0.1),
  correct: () => {
    tone(523, 0, 0.14);
    tone(784, 0.1, 0.22);
  },
  // мягкий низкий звук, не пугающий
  wrong: () => {
    tone(260, 0, 0.18, 'triangle', 0.12);
    tone(220, 0.14, 0.22, 'triangle', 0.1);
  },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.3, 'triangle', 0.14)),
};

export function speak(text: string) {
  if (muted || !('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ru-RU';
  u.rate = 0.9;
  const ru = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith('ru'));
  if (ru) u.voice = ru;
  synth.speak(u);
}

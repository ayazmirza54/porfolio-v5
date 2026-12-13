// Ambient lofi, generated live with Web Audio: electric-piano chords, bass, swung drums,
// vinyl crackle and tape wobble. 75 BPM, an 8-bar loop whose details vary on every pass.
import { audioContext, unlock } from "./sfx";

const BEAT = 60 / 75;
const BAR = BEAT * 4;
const SWING = 0.18 * BEAT; // late off-beats give the lazy lofi feel
const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

// Fmaj9 – Em7 – Dm9 – Cmaj9, two bars each; [bass, ...chord]
const CHORDS = [
  [41, 53, 57, 60, 64, 67],
  [40, 52, 55, 59, 62],
  [38, 50, 53, 57, 60, 64],
  [36, 48, 52, 55, 59, 62],
];
const MELODY = [72, 74, 76, 79, 81, 84]; // F major pentatonic, upper octave

type Engine = {
  ctx: BaseAudioContext;
  out: AudioNode;
  keys: AudioNode;
  wobble: AudioNode;
  noise: AudioBuffer;
  loops: AudioScheduledSourceNode[];
};

export function createEngine(ctx: BaseAudioContext, out: AudioNode): Engine {
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  // Keys bus: tremolo, then a dark low-pass for the warm, slightly muffled tone
  const tone = ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 2600;
  tone.connect(out);
  const keys = ctx.createGain();
  keys.gain.value = 0.85;
  keys.connect(tone);
  const trem = ctx.createOscillator();
  const tremDepth = ctx.createGain();
  trem.frequency.value = 4.2;
  tremDepth.gain.value = 0.12;
  trem.connect(tremDepth).connect(keys.gain);
  trem.start();
  const loops: AudioScheduledSourceNode[] = [trem];

  // Tape wow: a slow pitch drift fed into every pitched oscillator's detune
  const wow = ctx.createOscillator();
  const wobble = ctx.createGain();
  wow.frequency.value = 0.35;
  wobble.gain.value = 9; // cents
  wow.connect(wobble);
  wow.start();
  loops.push(wow);

  // Vinyl: quiet hiss plus sparse crackle clicks, both looping
  const crackle = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const cd = crackle.getChannelData(0);
  for (let i = 0; i < cd.length; i++)
    if (Math.random() < 0.0004) cd[i] = (Math.random() * 2 - 1) * (Math.random() < 0.2 ? 1 : 0.4);
  for (const [buf, gain, hp] of [
    [noise, 0.012, 2500],
    [crackle, 0.18, 900],
  ] as const) {
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const level = ctx.createGain();
    src.buffer = buf;
    src.loop = true;
    filter.type = "highpass";
    filter.frequency.value = hp;
    level.gain.value = gain;
    src.connect(filter).connect(level).connect(out);
    src.start();
    loops.push(src);
  }
  return { ctx, out, keys, wobble, noise, loops };
}

function note(e: Engine, freq: number, t: number, dur: number, vol: number, type: OscillatorType, dest: AudioNode) {
  const osc = e.ctx.createOscillator();
  const gain = e.ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  e.wobble.connect(osc.detune);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(vol * 0.35, t + dur * 0.4);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(dest);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

// Electric piano: a sine with a faint bell partial
function rhodes(e: Engine, n: number, t: number, dur: number, vol: number) {
  note(e, midi(n), t, dur, vol, "sine", e.keys);
  note(e, midi(n) * 2, t, dur * 0.4, vol * 0.3, "sine", e.keys);
}

function hit(e: Engine, t: number, dur: number, vol: number, type: BiquadFilterType, freq: number) {
  const src = e.ctx.createBufferSource();
  const filter = e.ctx.createBiquadFilter();
  const gain = e.ctx.createGain();
  src.buffer = e.noise;
  filter.type = type;
  filter.frequency.value = freq;
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(e.out);
  src.start(t, Math.random());
  src.stop(t + dur);
}

function kick(e: Engine, t: number) {
  const osc = e.ctx.createOscillator();
  const gain = e.ctx.createGain();
  osc.frequency.setValueAtTime(110, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.14);
  gain.gain.setValueAtTime(0.28, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  osc.connect(gain).connect(e.out);
  osc.start(t);
  osc.stop(t + 0.4);
}

export function scheduleBar(e: Engine, bar: number, t0: number) {
  const chord = CHORDS[Math.floor(bar / 2) % CHORDS.length];
  const eighth = (i: number) => t0 + i * (BEAT / 2) + (i % 2 ? SWING : 0);
  const human = () => (Math.random() - 0.5) * 0.02;

  // Chord on the downbeat, strummed upward; on the second bar a softer push on the "and" of 4
  chord.slice(1).forEach((n, i) => rhodes(e, n, t0 + i * 0.018 + human(), BAR * 1.1, 0.16));
  if (bar % 2 && Math.random() < 0.7)
    chord.slice(2).forEach((n, i) => rhodes(e, n, eighth(7) + i * 0.015, BEAT * 1.6, 0.09));

  note(e, midi(chord[0]), t0, BEAT * 1.8, 0.11, "triangle", e.out);
  note(e, midi(chord[0] + 7), eighth(5), BEAT * 0.9, 0.06, "triangle", e.out);

  for (const i of [0, 3, 5]) if (i !== 5 || Math.random() < 0.6) kick(e, eighth(i) + human());
  for (const i of [2, 6]) hit(e, eighth(i) + human(), 0.2, 0.22, "bandpass", 1700);
  for (let i = 0; i < 8; i++) hit(e, eighth(i) + human(), 0.045, i % 2 ? 0.035 : 0.05, "highpass", 7000);

  // A few sparse melody notes so the loop never sounds identical
  for (let i = 0; i < 8; i++)
    if (Math.random() < 0.13) rhodes(e, MELODY[Math.floor(Math.random() * MELODY.length)], eighth(i), BEAT * 1.5, 0.08);
}

// ---- Live player: off by default, remembers the choice, pauses while the tab is hidden ----
const KEY = "music";
let wanted = readWanted();
let live: { gain: GainNode; timer: number; engine: Engine } | null = null;
const listeners = new Set<() => void>();

function readWanted() {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

function start() {
  const ctx = audioContext();
  if (live || !wanted || !ctx || ctx.state !== "running" || document.hidden) return;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.6, ctx.currentTime + 2);
  gain.connect(ctx.destination);
  const engine = createEngine(ctx, gain);
  let bar = 0;
  let next = ctx.currentTime + 0.1;
  // Schedule bars a little ahead so timer jitter never causes gaps
  const tick = () => {
    while (next < ctx.currentTime + 0.8) {
      scheduleBar(engine, bar++, next);
      next += BAR;
    }
  };
  tick();
  live = { gain, engine, timer: window.setInterval(tick, 250) };
}

function stop() {
  const ctx = audioContext();
  if (!live || !ctx) return;
  const { gain, timer, engine } = live;
  live = null;
  clearInterval(timer);
  gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
  setTimeout(() => {
    engine.loops.forEach((src) => src.stop());
    gain.disconnect();
  }, 1500);
}

export function isPlaying() {
  return wanted;
}

export function setPlaying(on: boolean) {
  wanted = on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Storage unavailable: the choice lasts for this visit
  }
  if (on) {
    unlock();
    void audioContext()?.resume().then(start);
  } else stop();
  listeners.forEach((fn) => fn());
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

// Called on the first gesture (browsers need one before audio) and when the tab is shown or hidden
export function syncMusic() {
  if (!wanted || document.hidden) return stop();
  void audioContext()?.resume().then(start);
}

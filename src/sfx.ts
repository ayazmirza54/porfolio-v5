// 8-bit sound effects synthesised with Web Audio: no audio files to download.
const STORAGE_KEY = "sfx";
// C major pentatonic from C5, so any sweep across the name sounds like a tune
const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let enabled = readEnabled();
const listeners = new Set<() => void>();

function readEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true; // No storage (or prerendering): default on
  }
}

// Browsers only start audio after a user gesture, so this runs on pointerdown/keydown
export function unlock() {
  if (!ctx) {
    if (!window.AudioContext) return;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.3;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
}

// Shared with the lofi player so music and effects use one AudioContext
export const audioContext = () => ctx;

function ready() {
  return enabled && ctx?.state === "running" ? ctx : null;
}

type Tone = { type?: OscillatorType; vol?: number; to?: number; at?: number };

function tone(freq: number, dur: number, { type = "square", vol = 0.1, to, at = 0 }: Tone = {}) {
  const c = ready();
  if (!c) return;
  const t = c.currentTime + at;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master!);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur: number, from: number, to: number, vol: number) {
  const c = ready();
  if (!c) return;
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const t = c.currentTime;
  const src = c.createBufferSource();
  const filter = c.createBiquadFilter();
  const gain = c.createGain();
  src.buffer = noiseBuf;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(master!);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.02);
}

export const sfx = {
  hover: () => tone(1320, 0.025, { vol: 0.025 }),
  click: () => tone(880, 0.07, { vol: 0.07, to: 330 }),
  select: () => tone(988, 0.05, { vol: 0.06 }),
  key: () => noise(0.03, 3000, 2500, 0.05),
  whoosh: () => noise(0.3, 400, 3000, 0.1),
  open: () => {
    tone(523, 0.06, { vol: 0.06 });
    tone(784, 0.08, { vol: 0.06, at: 0.06 });
  },
  close: () => {
    tone(784, 0.06, { vol: 0.06 });
    tone(523, 0.08, { vol: 0.06, at: 0.06 });
  },
  // Classic coin pickup: B5 then a held E6
  coin: () => {
    tone(988, 0.08, { vol: 0.07 });
    tone(1319, 0.3, { vol: 0.07, at: 0.08 });
  },
  // Victory jingle: a rising arpeggio that lands on a held high C
  fanfare: () => {
    [523, 659, 784].forEach((f, i) => tone(f, 0.09, { vol: 0.06, at: i * 0.09 }));
    tone(1047, 0.45, { vol: 0.07, at: 0.27 });
    tone(1319, 0.45, { type: "triangle", vol: 0.03, at: 0.27 });
  },
  flip: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.08, { vol: 0.05, at: i * 0.04 })),
  // Game-style "voice": one random-pitched blip per syllable-ish chunk of the line
  talk: (line: string) => {
    for (let i = 0; i < Math.min(Math.ceil(line.length / 4), 12); i++)
      tone(260 + Math.random() * 260, 0.045, { vol: 0.05, at: i * 0.065 });
  },
  note: (i: number) => {
    const f = 523.25 * 2 ** (PENTATONIC[i % PENTATONIC.length] / 12);
    tone(f, 0.22, { vol: 0.06 });
    tone(f * 2, 0.12, { type: "triangle", vol: 0.03 });
  },
};

export type SfxName = Exclude<keyof typeof sfx, "note" | "talk">;

export function isEnabled() {
  return enabled;
}

export function setEnabled(value: boolean) {
  enabled = value;
  try {
    localStorage.setItem(STORAGE_KEY, value ? "on" : "off");
  } catch {
    // Storage unavailable: the choice lasts for this visit only
  }
  listeners.forEach((fn) => fn());
}

export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

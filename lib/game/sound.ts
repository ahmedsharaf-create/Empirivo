/**
 * Tiny synthesized sound effects with the Web Audio API — no audio files to download.
 * Sounds only play after a user gesture (browser autoplay rules) and when enabled in settings.
 */
export type SoundName = "success" | "error" | "coins" | "fanfare" | "tap";

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx ??= new Ctor();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(ac: AudioContext, freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.12) {
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + start);
  gain.gain.setValueAtTime(0.0001, ac.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(vol, ac.currentTime + start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + start);
  osc.stop(ac.currentTime + start + dur + 0.02);
}

const PATTERNS: Record<SoundName, [number, number, number, OscillatorType?][]> = {
  tap: [[660, 0, 0.06, "triangle"]],
  success: [
    [660, 0, 0.1, "triangle"],
    [990, 0.08, 0.14, "triangle"],
  ],
  error: [
    [220, 0, 0.12, "square"],
    [180, 0.1, 0.16, "square"],
  ],
  coins: [
    [1320, 0, 0.07, "square"],
    [1760, 0.06, 0.12, "square"],
  ],
  fanfare: [
    [523, 0, 0.12, "triangle"],
    [659, 0.1, 0.12, "triangle"],
    [784, 0.2, 0.12, "triangle"],
    [1047, 0.3, 0.3, "triangle"],
  ],
};

export function playSound(name: SoundName): void {
  const ac = audio();
  if (!ac) return;
  for (const [f, s, d, t] of PATTERNS[name]) tone(ac, f, s, d, t, name === "error" || name === "coins" ? 0.05 : 0.1);
}

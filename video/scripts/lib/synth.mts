// 영상 음향 합성 도구 — 외부 음원 없이 코드로 만든다(저작권 걱정 없음). 모노 16비트 WAV.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const SR = 44100;
const TAU = Math.PI * 2;

export const createMix = (seconds: number, seed = 12345) => {
  const N = Math.ceil(seconds * SR);
  const buf = new Float32Array(N);
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
  const span = (t0: number, dur: number, fn: (t: number, i: number) => number) => {
    const start = Math.max(0, Math.floor(t0 * SR));
    const len = Math.floor(dur * SR);
    for (let i = 0; i < len && start + i < N; i++) buf[start + i] += fn(i / SR, start + i);
  };

  /** 종: 비조화 배음 + 지수 감쇠 */
  const bell = (t0: number, f: number, amp: number, decay = 2.2) => {
    const partials: [number, number, number][] = [[1, 1, 1], [2, 0.5, 0.7], [2.76, 0.35, 0.5], [5.4, 0.15, 0.3], [0.5, 0.25, 1.4]];
    span(t0, decay * 4, (t) => {
      let v = 0;
      for (const [m, a, d] of partials) v += a * Math.sin(TAU * f * m * t) * Math.exp(-t / (decay * d));
      return amp * Math.min(1, t / 0.004) * v;
    });
  };

  /** 오래 끄는 화음(살짝 어긋난 두 줄로 따뜻하게) */
  const chord = (t0: number, dur: number, freqs: number[], amp: number, attack = 1.5, release = 2) =>
    span(t0, dur + release, (t) => {
      const env = Math.min(1, t / attack) * (t > dur ? Math.max(0, 1 - (t - dur) / release) : 1);
      let v = 0;
      for (const f of freqs) v += Math.sin(TAU * f * t) + 0.6 * Math.sin(TAU * f * 1.003 * t) + 0.15 * Math.sin(TAU * f * 2 * t);
      return (amp * env * (1 + 0.12 * Math.sin(TAU * 0.13 * t)) * v) / freqs.length;
    });

  /** 위로 미끄러지는 반짝임 */
  const shimmer = (t0: number, dur: number, amp: number) => {
    const bases = [587.33, 880, 1174.66, 1318.5, 1760];
    const ph = bases.map(() => 0);
    span(t0, dur, (t) => {
      const u = t / dur;
      let v = 0;
      bases.forEach((b, k) => {
        ph[k] += (TAU * b * (1 + u)) / SR;
        v += Math.sin(ph[k]) * (0.6 + 0.4 * Math.sin(TAU * (3 + k) * t));
      });
      return (amp * Math.sin(Math.PI * Math.min(1, u)) ** 1.5 * v) / bases.length;
    });
  };

  /**
   * 잡음 소리(빗소리·물소리·바람·천둥). cutoff 0~1(낮을수록 어둡다), env 는 절대 시각(초)을 받아 0~1 을 낸다.
   * highpass 면 저역을 뺀 쉬쉬 소리(빗소리).
   */
  const noise = (t0: number, dur: number, amp: number, cutoff: number, env: (abs: number) => number, highpass = false) => {
    let a = 0;
    let b = 0;
    span(t0, dur, (t) => {
      const x = rnd();
      a += cutoff * (x - a);
      b += cutoff * (a - b);
      return amp * env(t0 + t) * (highpass ? x - b : b * (1 / Math.sqrt(cutoff)));
    });
  };

  /** 음높이가 변하는 단순 음(새 소리 등). wave: sine | saw */
  const tone = (t0: number, dur: number, f: (t: number) => number, amp: number, wave: 'sine' | 'saw' = 'sine') => {
    let ph = 0;
    span(t0, dur, (t) => {
      ph += f(t) / SR;
      const env = Math.min(1, t / 0.01) * Math.min(1, (dur - t) / 0.05);
      const v = wave === 'sine' ? Math.sin(TAU * ph) : 2 * (ph - Math.floor(ph + 0.5));
      return amp * env * v;
    });
  };

  /** 정규화 · 부드러운 제한 · 끝 페이드 → WAV 저장 */
  const save = (file: string) => {
    let peak = 0;
    for (const v of buf) peak = Math.max(peak, Math.abs(v));
    const gain = 0.85 / (peak || 1);
    const fadeStart = N - Math.floor(1.2 * SR);
    const out = Buffer.alloc(44 + N * 2);
    for (let i = 0; i < N; i++) {
      let v = Math.tanh(buf[i] * gain * 1.1);
      if (i > fadeStart) v *= 1 - (i - fadeStart) / (N - fadeStart);
      out.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
    }
    out.write('RIFF', 0);
    out.writeUInt32LE(36 + N * 2, 4);
    out.write('WAVEfmt ', 8);
    out.writeUInt32LE(16, 16);
    out.writeUInt16LE(1, 20);
    out.writeUInt16LE(1, 22);
    out.writeUInt32LE(SR, 24);
    out.writeUInt32LE(SR * 2, 28);
    out.writeUInt16LE(2, 32);
    out.writeUInt16LE(16, 34);
    out.write('data', 36);
    out.writeUInt32LE(N * 2, 40);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, out);
    console.log(`✓ ${file} (${(N / SR).toFixed(1)}초)`);
  };

  return { bell, chord, shimmer, noise, tone, save };
};

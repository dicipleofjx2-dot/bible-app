// 「AI에게 물었다」 효과음·바탕 화음을 코드로 만든다. 시간표는 영상과 같은 script.ts.
// 배경음악 파일을 넣으면(narration.json 의 music) 바탕 화음은 빼고 효과음만 남긴다.
import path from 'node:path';
import { createMix } from './lib/synth.mts';
import { DUR, FPS, NARRATION, SCENES, START, TOTAL, TRANS } from '../src/aifaith/script';

const sec = (f: number) => f / FPS;
const end = sec(TOTAL);
const mix = createMix(end, 777);
const { bell, shimmer, noise, tone, save } = mix;
const chord: typeof mix.chord = NARRATION.music ? () => {} : mix.chord;

/** 쉭 — 장면 전환 */
const whoosh = (t: number, amp = 0.22) =>
  noise(t - 0.25, 0.7, amp, 0.25, (x) => Math.sin(Math.min(1, Math.max(0, (x - (t - 0.25)) / 0.7)) * Math.PI), true);
/** 딸깍 — 타자·체크 */
const click = (t: number, amp = 0.12) => noise(t, 0.03, amp, 0.6, () => 1, true);
/** 쿵 — 도장 */
const thud = (t: number) => {
  tone(t, 0.35, (x) => 120 - x * 160, 0.5);
  noise(t, 0.12, 0.25, 0.08, (x) => Math.max(0, 1 - (x - t) / 0.12));
};

// 바탕: C 장조 I–V–vi–IV 를 장면 길이에 맞춰 천천히(2부부터는 한 옥타브 밝게)
const prog = [[130.81, 164.81, 196], [98, 123.47, 146.83], [110, 130.81, 164.81], [87.31, 110, 130.81]];
for (let t = 0, k = 0; t < end - 4; t += 8, k++) {
  const bright = t > sec(START[SCENES.findIndex((s) => s.id === 'p2')]) ? 2 : 1;
  chord(t, 8, prog[k % 4].map((f) => f * bright), 0.09, 2.5, 3);
}

SCENES.forEach((s, i) => {
  const t0 = sec(START[i]);
  if (i > 0) whoosh(t0 + sec(TRANS) / 2, s.kind === 'point' ? 0.16 : 0.24);
  switch (s.kind) {
    case 'chat': {
      const qDone = 14 + s.q.length / 0.9;
      for (let f = 14; f < qDone; f += 3) click(t0 + sec(f), 0.07 + 0.04 * Math.random());
      bell(t0 + sec(qDone + 40), 880, 0.12, 0.8);
      break;
    }
    case 'title':
      bell(t0 + 0.1, 261.63, 0.4, 3);
      shimmer(t0 + 0.1, 2.5, 0.25);
      noise(t0, 0.6, 0.35, 0.05, (x) => Math.max(0, 1 - (x - t0) / 0.6));
      break;
    case 'chapter':
    case 'book':
      bell(t0 + 0.3, s.kind === 'book' ? 523.25 : 392, 0.3, 3);
      if (s.kind === 'book') shimmer(t0 + 1, 3, 0.25);
      break;
    case 'glitch':
      for (let f = 0; f < DUR[i] - TRANS; f++) if (f % 46 === 0 || (f > 70 && f % 23 === 0)) tone(t0 + sec(f), 0.25, (x) => 60 + Math.sin(x * 400) * 40, 0.12, 'saw');
      break;
    case 'network':
      bell(t0 + sec(DUR[i] * 0.66), 329.63, 0.25, 2.5);
      break;
    case 'morph':
      noise(t0 + sec(40), 0.6, 0.18, 0.3, () => 1, true); // 지우는 소리
      [0, 1].forEach((k) => bell(t0 + sec(76 + k * 14), 659.25 + k * 120, 0.22, 1.4));
      break;
    case 'stamps':
      s.items.forEach((_, k) => thud(t0 + sec(20 + k * 26 + 20)));
      break;
    case 'bars':
      tone(t0 + sec(30), sec(80), (x) => 220 + x * 180, 0.05);
      break;
    case 'swap':
      noise(t0 + sec(70), 0.9, 0.12, 0.05, (x) => Math.max(0, 1 - (x - t0 - sec(70)) / 0.9));
      bell(t0 + sec(DUR[i] * 0.5), 523.25, 0.28, 2.5);
      break;
    case 'point':
      bell(t0 + 0.15, [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77][s.n - 1], 0.26, 2.2);
      break;
    case 'checklist': {
      const n = NARRATION.seconds[i];
      const [a, b] = n ? [12, 12 + n * FPS] : [12, DUR[i] - TRANS - 10];
      s.items.forEach((_, k) => {
        const at = a + (k * (b - a)) / s.items.length;
        click(t0 + sec(at + 14), 0.18);
        bell(t0 + sec(at + 16), 1046.5, 0.08, 0.5);
      });
      break;
    }
    case 'growth':
      shimmer(t0 + sec(DUR[i] * 0.6), 3, 0.18);
      break;
    case 'verse':
      shimmer(t0 + 0.5, 4, 0.15);
      bell(t0 + sec(DUR[i] * 0.55), 261.63, 0.3, 4);
      break;
    case 'outro':
      chord(t0, end - t0 - 1.5, [130.81, 196, 261.63, 329.63], 0.14, 1, 1.5);
      bell(t0 + 0.2, 523.25, 0.3, 4);
      break;
  }
});

save(path.resolve(import.meta.dirname, '../public/aifaith.wav'));

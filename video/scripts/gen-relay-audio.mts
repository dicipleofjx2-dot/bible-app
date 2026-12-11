// 증언 릴레이(쇼츠) 음향 — 시간표는 src/relay/data.ts
import path from 'node:path';
import { createMix } from './lib/synth.mts';
import { FINALE, FLOOD_YEAR, FPS, HOOK_END, JUMPS, PEOPLE, TOTAL, frameOfYear } from '../src/relay/data';

const sec = (f: number) => f / FPS;
const end = sec(TOTAL);
const { bell, chord, shimmer, noise, tone, save } = createMix(end, 777);

const D = 73.42;
// 질문(훅): 낮게 울리는 두 음 → 물음표 같은 올림
bell(0.1, D * 2, 0.5, 3);
tone(0.9, 0.9, (t) => 440 + 220 * t, 0.12);
// 바닥 패드
chord(sec(HOOK_END), end - sec(HOOK_END) - 1, [D, D * 1.5, D * 2], 0.14, 2, 2);
// 이야기 공의 웅웅거림(아주 작게, 계속)
tone(sec(HOOK_END), sec(FINALE) - sec(HOOK_END), (t) => 293.66 + 4 * Math.sin(t * 5), 0.05);
// 사람이 태어날 때마다 작은 종(열 세대)
PEOPLE.forEach((p, i) => {
  if (p.birth > 0) bell(sec(frameOfYear(p.birth)), [0, 330, 370, 392, 440, 494, 523, 587, 659, 740][i], 0.12, 1.2);
});
// 건네줌: 휙(잡음이 올라감) → 받는 종
for (const [k, j] of JUMPS.entries()) {
  const t0 = sec(j.f0);
  const dur = sec(j.f1 - j.f0);
  noise(t0, dur + 0.2, 0.35, 0.2, (t) => Math.sin(Math.PI * Math.min(1, (t - t0) / dur)) ** 2, true);
  tone(t0, dur, (t) => 300 + 600 * (t / dur), 0.08);
  bell(sec(j.f1), k === 0 ? 587.33 : 739.99, 0.45, 2.8);
  bell(sec(j.f1) + 0.12, k === 0 ? 880 : 1108.7, 0.25, 2.2);
}
// 홍수
const tf = sec(frameOfYear(FLOOD_YEAR));
tone(tf, 2, (t) => 60 - 15 * t, 0.5);
noise(tf, 4, 0.45, 0.03, (t) => Math.min(1, (t - tf) / 0.4) * Math.exp(-(t - tf) / 1.6));
// 마지막: 이름 셋에 종 셋 → 해결 화음
[0, 25, 50].forEach((d, k) => bell(sec(FINALE + d), [440, 587.33, 739.99][k], 0.4, 2.5));
shimmer(sec(FINALE + 110), 3, 0.25);
chord(sec(FINALE + 110), end - sec(FINALE + 110) - 1, [146.83, 220, 293.66, 369.99], 0.2, 1, 1.5);

save(path.resolve(import.meta.dirname, '../public/relay.wav'));

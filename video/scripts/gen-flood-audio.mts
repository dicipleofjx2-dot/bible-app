// 노아 홍수 370일 음향 — 시간표는 영상과 같은 src/flood/data.ts
import path from 'node:path';
import { createMix } from './lib/synth.mts';
import { DAYS, FPS, LIGHTNING, RAINBOW_FROM, TOTAL, dayAt, frameOfDay, rainAt, waterLevel, windAt } from '../src/flood/data';

const sec = (frame: number) => frame / FPS;
const at = (day: number) => sec(frameOfDay(day));
const dayOfSec = (t: number) => dayAt(t * FPS);
const end = sec(TOTAL);
const { bell, chord, shimmer, noise, tone, save } = createMix(end);

const D = 73.42; // D2
// 바닥: 처음엔 D 단조(D·F·A), 물이 걷히면 D 장조로 바뀐다
chord(0, at(314) + 1, [D, D * 1.19, D * 1.5], 0.15, 3, 4);
chord(at(314), end - at(314), [D, D * 1.26, D * 1.5, D * 2], 0.15, 4, 2);
bell(0.4, D * 4, 0.3, 3);

// 빗소리: 비의 세기를 그대로 따른다(7:12)
noise(at(-1), at(41) - at(-1), 0.32, 0.5, (t) => rainAt(dayOfSec(t)), true);
// 깊음의 샘이 터짐(7:11): 낮은 쿵
tone(at(0), 2.5, (t) => 55 - 20 * t, 0.6);
noise(at(0), 3, 0.5, 0.02, (t) => Math.exp(-(t - at(0)) / 0.8));
// 천둥: 번개와 같은 프레임, 빛보다 조금 늦게
for (const f of LIGHTNING) {
  const t0 = sec(f) + 0.25;
  noise(t0, 4, 0.75, 0.015, (t) => Math.exp(-(t - t0) / 1.1) * (1 + 0.6 * Math.sin((t - t0) * 9)));
}
// 물결: 물이 있는 동안 낮은 출렁임(수위 비례)
noise(at(0), at(314) - at(0), 0.28, 0.03, (t) => {
  const d = dayOfSec(t);
  return Math.min(1, waterLevel(d) / 300) * (0.65 + 0.35 * Math.sin(t * 2.1) * Math.sin(t * 0.7 + 1));
});
// 바람(8:1)
noise(at(138), at(232) - at(138), 0.3, 0.08, (t) => windAt(dayOfSec(t)) * (0.6 + 0.4 * Math.sin(t * 1.3)));
// 아라랏에 닿음(8:4): 나무가 바위에 닿는 쿵
tone(at(150) + 0.4, 1.2, (t) => 70 - 25 * t, 0.7);
noise(at(150) + 0.4, 1.2, 0.4, 0.05, (t) => Math.exp(-(t - at(150) - 0.4) / 0.25));
bell(at(150) + 0.6, D * 2, 0.35, 3.5);
// 봉우리가 보임(8:5)
bell(at(224), 587.33, 0.3, 3);
bell(at(224) + 0.5, 880, 0.22, 3);

// 까마귀: 거친 소리 세 번
for (let k = 0; k < 3; k++) tone(at(DAYS.raven) + 0.6 + k * 0.45, 0.28, (t) => 420 - 300 * t + 30 * Math.sin(t * 90), 0.16, 'saw');
// 비둘기 구구(나갈 때 · 돌아올 때)
const coo = (t0: number, amp = 0.22) => {
  tone(t0, 0.35, (t) => 520 - 60 * t, amp);
  tone(t0 + 0.42, 0.55, (t) => 470 - 50 * t, amp);
};
coo(at(DAYS.dove1));
coo(at(DAYS.dove2) - 0.6);
coo(at(DAYS.dove2));
// 올리브 잎을 물고 돌아옴: 밝은 종
bell(at(DAYS.dove2) + (at(DAYS.dove3) - at(DAYS.dove2)) * 0.5, 1174.66, 0.3, 3);
coo(at(DAYS.dove3));
// 돌아오지 않음: 멀어지는 구구
coo(at(DAYS.dove3) + 2.2, 0.08);

// 물이 걷힘(8:13) · 땅이 마름(8:14)
bell(at(314), 293.66, 0.35, 4);
chord(at(370) - 2, 6, [146.83, 220, 293.66, 369.99], 0.16, 2, 3);
// 무지개(9:13)
shimmer(sec(RAINBOW_FROM), 4.5, 0.3);
chord(sec(RAINBOW_FROM) + 1, end - sec(RAINBOW_FROM) - 2, [146.83, 185, 220, 293.66, 440], 0.2, 1.5, 1.5);
[587.33, 739.99, 880].forEach((f, k) => bell(sec(RAINBOW_FROM) + 1.5 + k * 0.6, f, 0.25, 3));

save(path.resolve(import.meta.dirname, '../public/flood.wav'));

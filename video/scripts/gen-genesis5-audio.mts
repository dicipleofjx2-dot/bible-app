// 창세기 5장 영상의 음향을 코드로 합성한다(저작권 걱정 없는 원음). 시간표는 영상과 같은 data.ts.
// 구성: 낮은 D 화음 패드(전체) · 세대마다 오르는 종소리 · 에녹 상승 반짝임 · 므두셀라 낮은 종 ·
//       홍수 물소리 · 노아 장조 화음 · 마지막 카드 종 세 번 + 해결 화음
import path from 'node:path';
import { createMix } from './lib/synth.mts';
import { EVT, FPS, GROW, NARRATION, PEOPLE, SEG_START, TITLE, TOTAL } from '../src/genesis5/data';

const sec = (frame: number) => frame / FPS;
const end = sec(TOTAL);
const mix = createMix(end);
const { bell, shimmer, noise, save } = mix;
// 배경음악을 넣으면 화음(패드)은 빼고 종·반짝임·물소리 같은 효과음만 남긴다 — 조성이 부딪히지 않게
const chord: typeof mix.chord = NARRATION.music ? () => {} : mix.chord;

// ── 배치 ───────────────────────────────────────────────
const D = 73.42; // D2

// 바닥 패드: D·A·D (전체를 받친다)
chord(0, end - 3, [D, D * 1.5, D * 2], 0.16, 3, 3);
// 제목: 낮은 종 하나
bell(0.3, D * 4, 0.35, 3);
bell(sec(TITLE - 30), D * 6, 0.2, 2.5);

// 세대마다 오르는 종(D 장조 오음계), 특별한 세 사람은 따로
const scale = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880, 987.77];
PEOPLE.forEach((p, i) => {
  const t = sec(SEG_START[i] + 8);
  if (p.special === 'methuselah') {
    bell(t, 98, 0.55, 4.5); // G2 낮고 긴 종
    chord(t, sec(GROW(p) + 60), [98, 146.83, 196], 0.14, 1.2, 3);
  } else if (p.special === 'noah') {
    bell(t, scale[i] / 2, 0.4, 3);
    chord(t + 0.5, 3, [146.83, 185, 220, 293.66], 0.12, 1.5, 2); // D 장조
  } else {
    bell(t, scale[i], p.special ? 0.42 : 0.3, p.special ? 3 : 2);
  }
  // 아버지와 잇는 순간 아주 작은 딸깍
  if (i > 0) bell(sec(SEG_START[i]), scale[i] * 2, 0.06, 0.3);
});

// 에녹: 들려 올라감
shimmer(sec(EVT.enochRise), 4.2, 0.32);
bell(sec(EVT.enochRise) + 3.2, 1174.66, 0.22, 3.5);
chord(sec(EVT.enochRise), 4, [293.66, 369.99, 440, 587.33], 0.1, 1.5, 2.5);

// 홍수: 예고 때 낮은 울림, 본 장면에서 물소리 + 어두운 화음
bell(sec(EVT.floodPreview), 61.74, 0.4, 3); // B1
noise(sec(EVT.flood), 9, 0.55, 0.035, (t) => Math.min(1, (t - sec(EVT.flood)) / 2.5) * Math.min(1, (sec(EVT.flood) + 9 - t) / 3) * (0.65 + 0.35 * Math.sin(t * 2.2)));
chord(sec(EVT.flood), 5, [D, D * 1.2, D * 1.5], 0.16, 2, 3); // D 단조 쪽

// 마지막: 카드 종 셋 → 해결 화음
[[587.33, 0.35], [440, 0.38], [369.99, 0.4]].forEach(([f, a], k) => bell(sec(EVT.cards[k]), f, a, 2.8));
chord(sec(EVT.resolve), end - sec(EVT.resolve) - 2, [146.83, 220, 293.66, 369.99, 440], 0.2, 1.2, 2);
bell(sec(EVT.resolve), 587.33, 0.3, 4);

save(path.resolve(import.meta.dirname, '../public/genesis5.wav'));

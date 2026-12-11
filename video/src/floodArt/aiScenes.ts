// AI(Gemini) 장면판 — 시간표는 명화판과 같고, 그림만 장면에 맞춰 새로 만든 것.
import type { Scene } from './FloodArt';

export type AiScene = Scene & { prompt: string };

const C = 'AI 생성 이미지(Gemini)';
export const AI_SCENES: AiScene[] = [
  {
    from: -99, file: 'ai-01-boarding.png', credit: `${C} · 창 7:7–9`, zoom: [1.04, 1.16], origin: '50% 60%',
    prompt: 'The ark stands finished on a dry plain at dusk under dark gathering storm clouds; pairs of animals (elephants, lions, deer, birds) walk in a long line up a wooden ramp into the side door.',
  },
  {
    from: 0, file: 'ai-02-fountains.png', credit: `${C} · 창 7:11`, zoom: [1.0, 1.12], origin: '50% 45%',
    prompt: 'The day the flood begins: torrential rain pours from black skies split by lightning, water bursts up violently from cracks in the ground in great fountains, the closed ark sits on the plain as the first floodwater surges around its base.',
  },
  {
    from: 25, file: 'ai-03-rising.png', credit: `${C} · 창 7:17–18`, zoom: [1.12, 1.0], origin: '50% 50%',
    prompt: 'The ark is lifted and floating on a rising, churning brown-grey flood in heavy rain; tops of trees and distant hills are disappearing under the water.',
  },
  {
    from: 60, file: 'ai-04-ocean.png', credit: `${C} · 창 7:19–20`, zoom: [1.0, 1.15], origin: '45% 50%',
    prompt: 'Total desolation: the ark floats alone on an endless dark storm ocean with huge waves under a heavy overcast sky; no land anywhere, only water to the horizon.',
  },
  {
    from: 150, file: 'ai-05-ararat.png', credit: `${C} · 창 8:4`, zoom: [1.15, 1.0], origin: '55% 45%',
    prompt: 'The rain has stopped; the ark has come to rest on a rocky high mountain ridge just above the calm water, grey morning light breaking through clouds, a strong wind rippling the water surface. No rainbow, no people.',
  },
  {
    from: 224, file: 'ai-06-peaks.png', credit: `${C} · 창 8:5`, zoom: [1.0, 1.12], origin: '50% 40%',
    prompt: 'High aerial view: the ark resting on a mountain while the waters recede; many other mountain peaks now emerge from the shrinking sea, golden sunlight, mist.',
  },
  {
    from: 264, file: 'ai-07-dove.png', credit: `${C} · 창 8:6–11`, zoom: [1.1, 1.0], origin: '45% 40%',
    prompt: 'Close view from outside the ark: an old bearded man (Noah) in simple woven robes leans out of the high window of the ark and holds out his hand as a white dove returns carrying a fresh green olive leaf in its beak, soft evening light.',
  },
  {
    from: 314, file: 'ai-08-rainbow.png', credit: `${C} · 창 8:18–9:13`, zoom: [1.0, 1.14], origin: '50% 55%',
    prompt: 'The earth is dry and green again; Noah and his family of eight stand beside a simple stone altar with rising smoke, animals spreading out over the valley, the ark resting on the mountain behind, a vivid full rainbow arching across the sky.',
  },
];

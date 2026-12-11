// 창세기 5장 AI 장면판 — 계보 막대 뒤에 깔리는 배경. at 은 장면이 바뀌는 프레임(data.ts 의 시간표에 묶는다).
import { EVT, SEG_START, CHART_END } from './data';

export type Backdrop = { at: number; file: string; prompt: string; zoom: [number, number]; origin: string };

export const G5_SCENES: Backdrop[] = [
  {
    at: 0, file: 'g5-01-dawn.png', zoom: [1.0, 1.12], origin: '50% 45%',
    prompt: 'Dawn over a pristine primeval world: a vast fertile valley with rivers, lush ancient trees and mist, first golden sunlight breaking over distant mountains.',
  },
  {
    at: SEG_START[0], file: 'g5-02-adam.png', zoom: [1.12, 1.0], origin: '45% 50%',
    prompt: 'An ancient man and woman (Adam and Eve) in simple animal-skin garments work the stony soil with a primitive wooden tool outside a lush garden far behind them, warm late-afternoon light, seen from behind at a distance.',
  },
  {
    at: SEG_START[2], file: 'g5-03-calling.png', zoom: [1.0, 1.1], origin: '50% 40%',
    prompt: 'A small group of early people in simple robes gather around a rough stone altar on a hillside at dusk, smoke rising to the sky, worshipping; tents in the valley below.',
  },
  {
    at: SEG_START[3], file: 'g5-04-generations.png', zoom: [1.1, 1.0], origin: '55% 55%',
    prompt: 'A growing pastoral settlement of goat-hair tents and flocks across a wide valley, several generations of families — children, parents, white-bearded elders — evening light, smoke from cooking fires.',
  },
  {
    at: SEG_START[6], file: 'g5-05-enoch.png', zoom: [1.0, 1.15], origin: '50% 35%',
    prompt: 'A lone man in a simple robe (Enoch) walks up a mountain path toward a radiant shaft of heavenly light breaking through clouds, seen from behind, peaceful and awe-inspiring.',
  },
  {
    at: SEG_START[7], file: 'g5-06-methuselah.png', zoom: [1.12, 1.0], origin: '50% 40%',
    prompt: 'Portrait of an extremely old patriarch (Methuselah) with a very long white beard and deeply lined face, sitting at the entrance of a tent, leaning on a staff, gazing at a darkening sky, dramatic side light.',
  },
  {
    at: SEG_START[8], file: 'g5-07-lamech.png', zoom: [1.0, 1.1], origin: '50% 45%',
    prompt: 'A weathered middle-aged father (Lamech) in work-worn robes lifts a newborn baby up toward the evening sky in a stony, thorny field, hopeful expression.',
  },
  {
    at: SEG_START[9], file: 'g5-08-noah-builds.png', zoom: [1.1, 1.0], origin: '50% 50%',
    prompt: 'A white-bearded man (Noah) and his sons build a colossal rectangular box-shaped wooden ark from dark planks on a dry plain, scaffolding and timber everywhere, onlookers mocking at a distance, dusty golden light.',
  },
  {
    at: EVT.flood - 30, file: 'g5-09-flood.png', zoom: [1.0, 1.15], origin: '50% 50%',
    prompt: 'Torrential rain and lightning over a flooding world, the huge rectangular wooden ark rising on churning dark water, hills disappearing beneath the waves.',
  },
  {
    at: CHART_END, file: 'g5-10-hope.png', zoom: [1.12, 1.0], origin: '50% 40%',
    prompt: 'After the storm: soft golden sunrise over calm water and green mountains, a faint rainbow, rays of light, a sense of peace and new beginning, no people.',
  },
];

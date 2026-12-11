import { loadFont } from '@remotion/google-fonts/NotoSansKR';
import type { Section } from './schedule';

export const { fontFamily } = loadFont('normal', { weights: ['400', '700', '900'], ignoreTooManyRequestsWarning: true });

export const CHANNEL = '성경통독365';

export const C = {
  bg: '#16110E',
  bgGlow: '#3A2418',
  ink: '#F6EDE4',
  inkSoft: 'rgba(246,237,228,0.62)',
  accent: '#E8915F', // 데이빗바이블 살구빛을 어두운 바탕용으로 밝힘
  track: 'rgba(246,237,228,0.10)',
} as const;

/** 9갈래 색 — 성경 전체 띠에서 어디쯤인지 색으로 읽힌다 */
export const SECTION_COLOR: Record<Section, string> = {
  율법서: '#E9B872',
  역사서: '#E07A5F',
  시가서: '#81B29A',
  대선지서: '#6FA8DC',
  소선지서: '#9DB4E0',
  복음서: '#F2CC8F',
  바울서신: '#C58FC5',
  일반서신: '#D8A7C8',
  예언서: '#F28F8F',
};

export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

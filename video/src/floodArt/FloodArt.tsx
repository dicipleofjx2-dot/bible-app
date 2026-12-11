// 노아 홍수 370일 — 명화판. 저작권이 끝난 그림(퍼블릭 도메인) 위에 카메라 움직임·비·번개·자막을 얹는다.
// 시간표·음향·자막은 2D/3D 판과 같다(flood/data.ts, flood.wav, Hud).
import React from 'react';
import { AbsoluteFill, Audio, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { LIGHTNING, TOTAL, dayAt, frameOfDay, rainAt, waterLevel, MAX_WATER } from '../flood/data';
import { Hud } from '../flood/Flood';
import { fontFamily } from '../theme';

export type Scene = {
  from: number; // 시작 날
  file: string;
  credit: string;
  portrait?: boolean; // 세로 그림: 위에서 아래로 훑는다
  zoom: [number, number];
  origin: string; // 확대 중심
};
export const SCENES: Scene[] = [
  { from: -99, file: 'hicks-ark.jpg', credit: '에드워드 힉스, 「노아의 방주」(1846)', zoom: [1.05, 1.18], origin: '55% 60%' },
  { from: 0, file: 'dore-deluge.jpg', credit: '귀스타브 도레, 「대홍수」(1866)', portrait: true, zoom: [1.0, 1.08], origin: '50% 50%' },
  { from: 40, file: 'aivazovsky-deluge.jpg', credit: '이반 아이바좁스키, 「대홍수」(1864)', zoom: [1.0, 1.2], origin: '45% 40%' },
  { from: 150, file: 'cole-subsiding.jpg', credit: '토머스 콜, 「물이 줄어드는 홍수」(1829)', zoom: [1.15, 1.0], origin: '60% 45%' },
  { from: 264, file: 'dore-dove.jpg', credit: '귀스타브 도레, 「방주에서 내보낸 비둘기」(1866)', portrait: true, zoom: [1.0, 1.1], origin: '50% 40%' },
  { from: 314, file: 'koch-offering.jpg', credit: '요제프 안톤 코흐, 「노아의 감사 제사」(1803)', zoom: [1.2, 1.0], origin: '50% 35%' },
];
const FADE = 24;

const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const Painting: React.FC<{ s: Scene; dir: string; f0: number; f1: number; frame: number }> = ({ s, dir, f0, f1, frame }) => {
  if (frame < f0 - FADE || frame > f1 + FADE) return null;
  const p = interpolate(frame, [f0 - FADE, f1 + FADE], [0, 1], cl);
  const opacity = interpolate(frame, [f0 - FADE, f0, f1, f1 + FADE], [0, 1, 1, 0], cl);
  const z = s.zoom[0] + (s.zoom[1] - s.zoom[0]) * p;
  return (
    <AbsoluteFill style={{ opacity }}>
      <Img
        src={staticFile(`${dir}/${s.file}`)}
        style={{
          width: '100%', height: '100%', objectFit: 'cover',
          objectPosition: s.portrait ? `50% ${10 + 80 * p}%` : 'center',
          transform: `scale(${z})`, transformOrigin: s.origin,
        }}
      />
    </AbsoluteFill>
  );
};

const RainLayer: React.FC<{ frame: number; amount: number }> = ({ frame, amount }) => {
  if (amount <= 0) return null;
  const n = Math.floor(220 * amount);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute' }}>
      <g stroke="rgba(220,230,245,0.45)" strokeWidth={1.6} strokeLinecap="round">
        {Array.from({ length: n }, (_, k) => {
          const y = ((frame * (34 + hash(k) * 14) + hash(k + 1) * 1160) % 1160) - 80;
          const x = hash(k + 2) * 2120 - 100 + y * 0.16;
          const len = 18 + hash(k + 3) * 22;
          return <line key={k} x1={x} y1={y} x2={x - len * 0.16} y2={y - len} />;
        })}
      </g>
    </svg>
  );
};

/** 오른쪽 아래 작은 수위 그래프 — 그림 위에 데이터 한 겹 */
const LevelGraph: React.FC<{ day: number }> = ({ day }) => {
  const w = 300;
  const h = 90;
  const pts = Array.from({ length: 75 }, (_, i) => {
    const d = (i / 74) * 370;
    return `${(d / 370) * w},${h - (waterLevel(d) / MAX_WATER) * h}`;
  }).join(' ');
  const px = (Math.min(370, Math.max(0, day)) / 370) * w;
  const py = h - (waterLevel(day) / MAX_WATER) * h;
  return (
    <div style={{ position: 'absolute', right: 110, top: 150, padding: '14px 16px', borderRadius: 14, background: 'rgba(10,14,20,0.55)', fontFamily }}>
      <div style={{ fontSize: 18, color: 'rgba(246,237,228,0.75)', marginBottom: 6 }}>물의 높이 (창 7–8장)</div>
      <svg width={w} height={h}>
        <polyline points={`0,${h} ${pts} ${w},${h}`} fill="rgba(79,143,216,0.35)" stroke="#6FA8DC" strokeWidth={2} />
        <line x1={px} x2={px} y1={0} y2={h} stroke="#F6EDE4" strokeWidth={1.5} opacity={0.7} />
        <circle cx={px} cy={py} r={5} fill="#F6EDE4" />
      </svg>
    </div>
  );
};

type GalleryProps = { scenes: Scene[]; dir: string; licence: string };

export const Gallery: React.FC<GalleryProps> = ({ scenes: SCENES, dir, licence }) => {
  const frame = useCurrentFrame();
  const day = dayAt(frame);
  const bounds = SCENES.map((s, i) => [
    s.from <= -7 ? 0 : frameOfDay(s.from),
    i + 1 < SCENES.length ? frameOfDay(SCENES[i + 1].from) : TOTAL,
  ]);
  const cur = SCENES[bounds.findIndex(([a, b]) => frame >= a && frame < b)] ?? SCENES[SCENES.length - 1];
  const flash = Math.max(0, ...LIGHTNING.map((f) => (frame >= f && frame < f + 8 ? 1 - (frame - f) / 8 : 0)));

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Audio src={staticFile('flood.wav')} />
      {SCENES.map((s, i) => (
        <Painting key={s.file} s={s} dir={dir} f0={bounds[i][0]} f1={bounds[i][1]} frame={frame} />
      ))}
      {/* 폭풍 동안 그림을 어둡게, 번개 때 밝게 */}
      <AbsoluteFill style={{ background: '#05080d', opacity: rainAt(day) * 0.35 }} />
      <RainLayer frame={frame} amount={rainAt(day)} />
      {flash > 0 && <AbsoluteFill style={{ background: '#E6ECFF', opacity: flash * 0.45 }} />}
      {/* 가장자리 어둡게 */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)' }} />
      <LevelGraph day={day} />
      <Hud day={day} frame={frame} />
      <div style={{ position: 'absolute', right: 110, top: 312, textAlign: 'right', fontFamily, fontSize: 17, textShadow: '0 1px 3px #000, 0 0 10px rgba(0,0,0,0.9)', color: 'rgba(246,237,228,0.92)' }}>
        그림: {cur.credit}{licence}
      </div>
    </AbsoluteFill>
  );
};

export const FloodArt: React.FC = () => <Gallery scenes={SCENES} dir="art" licence=" · 퍼블릭 도메인(위키미디어 공용)" />;

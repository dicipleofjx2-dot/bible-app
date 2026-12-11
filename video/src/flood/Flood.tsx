import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { C, CHANNEL, fontFamily } from '../theme';
import {
  ARK_H, ARK_LEN, CAPTIONS, CELL, DAYS, GROUND_Y, HEIGHT, LIGHTNING, MARKS, NX, RAINBOW_FROM, TERRAIN, TOTAL, WIDTH,
  cloudAt, dateOf, dayAt, fountainAt, frameOfDay, rainAt, waterLevel, windAt,
} from './data';
import { getSim } from './sim';

const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * Math.min(1, Math.max(0, t))).toString(16).padStart(2, '0')).join('')}`;
};
const sy = (h: number) => GROUND_Y - h; // 높이 → 화면 y

const Sky: React.FC<{ day: number; frame: number }> = ({ day, frame }) => {
  const cloud = cloudAt(day);
  const clear = interpolate(day, [300, 370], [0, 1], cl);
  const top = mix(mix('#4E6F9A', '#151A24', cloud), '#6FA3D8', clear);
  const bottom = mix(mix('#C9A57E', '#2C3442', cloud), '#E9D9B8', clear);
  const flash = Math.max(0, ...LIGHTNING.map((f) => (frame >= f && frame < f + 8 ? 1 - (frame - f) / 8 : 0)));
  return (
    <>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3F7FBF" stopOpacity="0.82" />
          <stop offset="1" stopColor="#0E2A4F" stopOpacity="0.96" />
        </linearGradient>
        <filter id="blur"><feGaussianBlur stdDeviation="28" /></filter>
        <filter id="soft"><feGaussianBlur stdDeviation="3" /></filter>
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill="url(#sky)" />
      {/* 구름 */}
      <g filter="url(#blur)" opacity={cloud * 0.9}>
        {Array.from({ length: 9 }, (_, k) => (
          <ellipse
            key={k}
            cx={((hash(k) * WIDTH + frame * (0.4 + hash(k + 9) * 0.6)) % (WIDTH + 600)) - 300}
            cy={80 + hash(k + 3) * 180}
            rx={260 + hash(k + 5) * 200}
            ry={70 + hash(k + 7) * 50}
            fill={k % 2 ? '#0D1018' : '#262C38'}
          />
        ))}
      </g>
      {flash > 0 && <rect width={WIDTH} height={HEIGHT} fill="#DDE6FF" opacity={flash * 0.55} />}
    </>
  );
};

const Rain: React.FC<{ day: number; frame: number; front: boolean }> = ({ day, frame, front }) => {
  const r = rainAt(day);
  if (r <= 0) return null;
  const n = Math.floor(160 * r);
  return (
    <g stroke={front ? 'rgba(220,232,255,0.55)' : 'rgba(200,215,240,0.28)'} strokeWidth={front ? 2 : 1.2} strokeLinecap="round">
      {Array.from({ length: n }, (_, k) => {
        const id = k * 2 + (front ? 1 : 0);
        const speed = front ? 46 : 30;
        const y = ((frame * speed + hash(id) * (HEIGHT + 80)) % (HEIGHT + 80)) - 80;
        const x = hash(id + 0.5) * (WIDTH + 200) - 100 + y * 0.14;
        const len = front ? 34 : 20;
        return <line key={k} x1={x} y1={y} x2={x - len * 0.14} y2={y - len} />;
      })}
    </g>
  );
};

const Terrain: React.FC<{ day: number }> = ({ day }) => {
  const wet = interpolate(day, [0, 20, 314, 370], [0, 1, 1, 0], cl);
  const fill = mix('#4F6B3A', '#3B3026', wet);
  const pts = Array.from({ length: NX }, (_, i) => `${i * CELL + CELL / 2},${sy(TERRAIN[i])}`).join(' ');
  return <polygon points={`0,${HEIGHT} 0,${sy(TERRAIN[0])} ${pts} ${WIDTH},${sy(TERRAIN[NX - 1])} ${WIDTH},${HEIGHT}`} fill={fill} />;
};

const Water: React.FC<{ day: number; wave: Float32Array }> = ({ day, wave }) => {
  const W = waterLevel(day);
  if (W <= 0) return null;
  const pts = Array.from({ length: NX }, (_, i) => `${i * CELL + CELL / 2},${sy(W + wave[i])}`).join(' ');
  return (
    <>
      <polygon points={`0,${HEIGHT} 0,${sy(W + wave[0])} ${pts} ${WIDTH},${sy(W + wave[NX - 1])} ${WIDTH},${HEIGHT}`} fill="url(#water)" />
      <polyline points={pts} fill="none" stroke="rgba(220,236,255,0.55)" strokeWidth={2.5} />
    </>
  );
};

const Ark: React.FC<{ x: number; y: number; angle: number }> = ({ x, y, angle }) => {
  const L = ARK_LEN / 2;
  return (
    <g transform={`translate(${x},${sy(y)}) rotate(${(-angle * 180) / Math.PI})`}>
      <path d={`M ${-L} ${-ARK_H} L ${L} ${-ARK_H} L ${L - 6} 0 L ${-L + 6} 0 Z`} fill="#7A4E28" stroke="#3E2610" strokeWidth={2} />
      {[-0.66, -0.33].map((r) => (
        <line key={r} x1={-L + 4} x2={L - 4} y1={ARK_H * r} y2={ARK_H * r} stroke="#5A3818" strokeWidth={1.5} />
      ))}
      <path d={`M ${-L + 10} ${-ARK_H} L ${-L + 26} ${-ARK_H - 12} L ${L - 26} ${-ARK_H - 12} L ${L - 10} ${-ARK_H} Z`} fill="#6A4222" stroke="#3E2610" strokeWidth={2} />
      <rect x={-L + 40} y={-ARK_H - 9} width={ARK_LEN - 80} height={5} fill="#2A1A0A" opacity={0.8} />
    </g>
  );
};

const Fountains: React.FC<{ day: number; frame: number }> = ({ day, frame }) => {
  const f = fountainAt(day);
  if (f <= 0) return null;
  const W = waterLevel(day);
  return (
    <g fill="rgba(200,225,255,0.8)">
      {[40, 95, 170, 215].flatMap((cell, c) => {
        const x0 = cell * CELL;
        const base = sy(Math.max(W, TERRAIN[cell]));
        return Array.from({ length: 26 }, (_, j) => {
          const id = c * 100 + j;
          const l = (frame * 0.035 + hash(id)) % 1;
          const vx = (hash(id + 1) - 0.5) * 120;
          const vy = 260 + hash(id + 2) * 160;
          const px = x0 + vx * l;
          const py = base - (vy * l - 0.5 * 520 * l * l);
          return <circle key={id} cx={px} cy={py} r={2.5 + hash(id + 3) * 2.5} opacity={f * (1 - l)} />;
        });
      })}
    </g>
  );
};

const Wind: React.FC<{ day: number; frame: number }> = ({ day, frame }) => {
  const w = windAt(day);
  if (w <= 0) return null;
  return (
    <g stroke="rgba(255,255,255,0.35)" strokeWidth={2} strokeLinecap="round" opacity={w}>
      {Array.from({ length: 16 }, (_, k) => {
        const y = 140 + hash(k + 40) * 280;
        const x = ((frame * (14 + hash(k) * 10) + hash(k + 20) * WIDTH) % (WIDTH + 400)) - 200;
        return <path key={k} d={`M ${x} ${y} q 60 -${8 + hash(k) * 10} 140 0`} fill="none" />;
      })}
    </g>
  );
};

const Bird: React.FC<{ x: number; y: number; frame: number; color: string; leaf?: boolean }> = ({ x, y, frame, color, leaf }) => {
  const flap = Math.sin(frame * 0.6);
  return (
    <g transform={`translate(${x},${y}) scale(1.7)`}>
      <path d={`M -18 0 Q -9 ${-14 * flap} 0 0 Q 9 ${-14 * flap} 18 0`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />
      {leaf && <ellipse cx={8} cy={4} rx={7} ry={3.5} fill="#7FB04A" transform="rotate(-20 8 4)" />}
    </g>
  );
};

const Birds: React.FC<{ frame: number; ark: { x: number; y: number } }> = ({ frame, ark }) => {
  const wx = ark.x + 70;
  const wy = sy(ark.y) - ARK_H - 14;
  const out: React.ReactNode[] = [];
  // 까마귀: 왕래한다(8:7)
  const r0 = frameOfDay(DAYS.raven);
  const r1 = frameOfDay(314);
  if (frame >= r0 && frame < r1) {
    const t = frame - r0;
    const k = interpolate(t, [0, 30], [0, 1], cl);
    out.push(<Bird key="raven" frame={frame} color="#111" x={wx + k * 380 * Math.sin(t * 0.025)} y={wy - k * (140 + 50 * Math.sin(t * 0.04))} />);
  }
  // 비둘기 셋: 나갔다 돌아옴 · 잎을 물고 돌아옴 · 돌아오지 않음
  const dove = (d0: number, d1: number, kind: 'back' | 'leaf' | 'away') => {
    const f0 = frameOfDay(d0);
    const f1 = frameOfDay(d1);
    if (frame < f0 || frame >= f1) return;
    const p = (frame - f0) / (f1 - f0);
    if (kind === 'away') {
      out.push(<Bird key={d0} frame={frame} color="#F4F4F4" x={wx + p * 1400} y={wy - Math.sin(p * Math.PI * 0.5) * 360} />);
    } else {
      const s = Math.sin(p * Math.PI);
      out.push(<Bird key={d0} frame={frame} color="#F4F4F4" leaf={kind === 'leaf' && p > 0.5} x={wx + s * 560} y={wy - s * 220} />);
    }
  };
  dove(DAYS.dove1, DAYS.dove2, 'back');
  dove(DAYS.dove2, DAYS.dove3, 'leaf');
  dove(DAYS.dove3, 314, 'away');
  return <>{out}</>;
};

const Rainbow: React.FC<{ frame: number }> = ({ frame }) => {
  const p = interpolate(frame, [RAINBOW_FROM, RAINBOW_FROM + 75], [0, 1], cl);
  if (p <= 0) return null;
  const colors = ['#E8504A', '#F0954A', '#F2D45C', '#7CC46A', '#4E9CD8', '#7A6AD0'];
  const cx = 1180;
  const cyy = GROUND_Y + 160;
  return (
    <g opacity={0.75} filter="url(#soft)">
      {colors.map((c, k) => {
        const r = 980 - k * 22;
        const len = Math.PI * r;
        return (
          <path key={c} d={`M ${cx - r} ${cyy} A ${r} ${r} 0 0 1 ${cx + r} ${cyy}`} fill="none" stroke={c} strokeWidth={22}
            strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
        );
      })}
    </g>
  );
};

export const Hud: React.FC<{ day: number; frame: number }> = ({ day, frame }) => {
  const d = Math.floor(day);
  const dt = dateOf(Math.max(-7, d));
  const cap = CAPTIONS.find((c) => day >= c.day && day < c.until) ?? (day >= 370 ? CAPTIONS[CAPTIONS.length - 1] : null);
  const capStart = cap ? frameOfDay(cap.day) : 0;
  const capIn = interpolate(frame, [capStart, capStart + 14], [0, 1], cl);
  const finale = frame >= RAINBOW_FROM + 40;
  const finIn = interpolate(frame, [RAINBOW_FROM + 40, RAINBOW_FROM + 70], [0, 1], cl);
  const titleIn = interpolate(frame, [0, 20, 80, 100], [0, 1, 1, 0], cl);
  const x0 = 140;
  const w = WIDTH - 280;
  const px = (dd: number) => x0 + (Math.min(370, Math.max(0, dd)) / 370) * w;
  const out = interpolate(frame, [TOTAL - 20, TOTAL], [1, 0], cl);

  return (
    <AbsoluteFill style={{ fontFamily, color: C.ink, opacity: out }}>
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, transparent 18%, transparent 68%, rgba(0,0,0,0.75) 100%)' }} />
      {frame < 100 && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: titleIn, background: 'rgba(10,12,18,0.55)' }}>
          <div style={{ fontSize: 40, letterSpacing: 8, color: C.accent, fontWeight: 700 }}>창세기 7–8장</div>
          <div style={{ fontSize: 140, fontWeight: 900, marginTop: 8 }}>노아 홍수 370일</div>
          <div style={{ fontSize: 34, color: C.inkSoft, marginTop: 16 }}>본문에 적힌 날짜 그대로 · 물결은 물리 계산</div>
        </AbsoluteFill>
      )}
      <div style={{ position: 'absolute', left: 110, top: 56, fontSize: 32, fontWeight: 900 }}>
        노아 홍수 <span style={{ color: C.accent }}>· 370일</span>
      </div>
      <div style={{ position: 'absolute', right: 110, top: 46, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
        <div style={{ fontSize: 46, fontWeight: 900 }}>
          {dt.year}년 {dt.month}월 {dt.date}일
        </div>
        <div style={{ fontSize: 28, color: C.inkSoft, fontWeight: 700 }}>
          {day < 0 ? `비 오기 ${Math.ceil(-day)}일 전` : `노아 ${dt.year}세 · 홍수 ${d}일째`}
        </div>
      </div>

      {cap && !finale && (
        <div style={{ position: 'absolute', left: x0, right: 140, top: 836, opacity: capIn, transform: `translateY(${(1 - capIn) * 16}px)` }}>
          <div style={{ fontSize: 44, fontWeight: 900, textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>{cap.text}</div>
          <div style={{ fontSize: 26, color: C.inkSoft, marginTop: 8 }}>
            {cap.ref}
            {cap.note ? ` · ${cap.note}` : ''}
          </div>
        </div>
      )}
      {finale && (
        <div style={{ position: 'absolute', left: x0, right: 140, top: 820, opacity: finIn }}>
          <div style={{ fontSize: 48, fontWeight: 900, textShadow: '0 2px 12px rgba(0,0,0,0.6)' }}>
            무지개 — 다시는 홍수로 모든 생명을 멸하지 않으리라
          </div>
          <div style={{ fontSize: 30, color: C.inkSoft, marginTop: 10 }}>
            창 9:13–15 · 600년 2월 17일 → 601년 2월 27일, 1년 10일 · {CHANNEL}
          </div>
        </div>
      )}

      {/* 370일 띠 */}
      <div style={{ position: 'absolute', left: x0, width: w, top: 1000, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.18)' }}>
        <div style={{ width: px(day) - x0, height: 8, borderRadius: 4, background: C.accent }} />
      </div>
      {MARKS.map(([dd, label], k) => {
        const above = k % 2 === 1; // 가까운 표시끼리 겹치지 않게 위·아래로 번갈아
        return (
          <div key={dd} style={{ position: 'absolute', left: px(dd) - 60, width: 120, top: above ? 970 : 1016, textAlign: 'center', fontSize: 18, color: day >= dd ? C.ink : C.inkSoft }}>
            {dd}일 {label}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 110, top: 104, fontSize: 18, color: C.inkSoft }}>그림의 산 높이는 축척이 아님 · 방주는 300×30규빗 비율</div>
    </AbsoluteFill>
  );
};

export const Flood: React.FC = () => {
  const frame = useCurrentFrame();
  const sim = getSim();
  const f = Math.min(frame, sim.ark.length - 1);
  const day = dayAt(frame);
  const ark = sim.ark[f];
  return (
    <AbsoluteFill>
      <Audio src={staticFile('flood.wav')} />
      <svg width={WIDTH} height={HEIGHT} style={{ position: 'absolute' }}>
        <Sky day={day} frame={frame} />
        <Rainbow frame={frame} />
        <Rain day={day} frame={frame} front={false} />
        <Wind day={day} frame={frame} />
        <Terrain day={day} />
        <Ark {...ark} />
        <Fountains day={day} frame={frame} />
        <Water day={day} wave={sim.waves[f]} />
        <Birds frame={frame} ark={ark} />
        <Rain day={day} frame={frame} front />
      </svg>
      <Hud day={day} frame={frame} />
    </AbsoluteFill>
  );
};

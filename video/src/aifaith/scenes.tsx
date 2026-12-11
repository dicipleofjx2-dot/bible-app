// 「AI에게 물었다」 장면들. 각 장면은 자기 시간(0부터) 안에서 움직인다.
import React from 'react';
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Scene } from './script';
import { Bg, Highlight, K, Photo, Pop, Words, cl, ease, fontFamily, hash, typed, useIn } from './kit';

type P<T extends Scene['kind']> = { s: Extract<Scene, { kind: T }> };
// isolation: 배경(Bg·Photo, zIndex -1)이 위치 지정 없는 글자를 덮지 않게 이 장면 안에서 층을 가둔다
const center: React.CSSProperties = { justifyContent: 'center', alignItems: 'center', fontFamily, color: K.ink, isolation: 'isolate' };

// ── 1. 대화창 ───────────────────────────────────────────
export const Chat: React.FC<P<'chat'>> = ({ s }) => {
  const f = useCurrentFrame();
  const qStart = 14;
  const q = typed(s.q, f, qStart, 0.9);
  const qDone = qStart + s.q.length / 0.9;
  const thinkEnd = qDone + 40;
  const a = typed(s.a, f, thinkEnd, 1.1);
  const card = useIn(0, 18);
  const cursor = Math.floor(f / 15) % 2 === 0 ? '▍' : ' ';
  return (
    <AbsoluteFill style={center}>
      <Bg />
      <div style={{ width: 1200, padding: '36px 44px', borderRadius: 32, background: K.glass, border: `1px solid ${K.ai}33`, boxShadow: `0 0 80px ${K.ai}22`, transform: `translateY(${(1 - card) * 80}px) scale(${0.94 + 0.06 * card})`, opacity: card }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 26 }}>
          {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
          <div style={{ marginLeft: 18, fontSize: 22, color: K.soft }}>AI 와의 대화</div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 28 }}>
          <div style={{ maxWidth: 820, fontSize: 42, fontWeight: 700, lineHeight: 1.45, padding: '20px 28px', borderRadius: '26px 26px 6px 26px', background: K.warm, color: '#1B1206', minHeight: 60 }}>
            {q}{f < qDone ? cursor : ''}
          </div>
        </div>
        {f > qDone + 6 && (
          <div style={{ display: 'flex', gap: 18, alignItems: 'flex-start' }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, flexShrink: 0, background: `conic-gradient(from ${f * 4}deg, ${K.ai}, #9B8CFF, ${K.ai})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 900, color: K.bg0 }}>AI</div>
            <div style={{ maxWidth: 900, fontSize: 40, lineHeight: 1.5, padding: '20px 28px', borderRadius: '6px 26px 26px 26px', background: 'rgba(111,211,255,0.12)', border: `1px solid ${K.ai}44` }}>
              {f < thinkEnd ? (
                <span style={{ letterSpacing: 8 }}>
                  {[0, 1, 2].map((k) => <span key={k} style={{ opacity: 0.3 + 0.7 * Math.abs(Math.sin((f - k * 6) * 0.15)) }}>●</span>)}
                </span>
              ) : (
                <>{a}{a.length < s.a.length ? cursor : ''}</>
              )}
            </div>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ── 2. 제목 ─────────────────────────────────────────────
export const Title: React.FC<P<'title'>> = ({ s }) => {
  const f = useCurrentFrame();
  const sweep = interpolate(f, [20, 60], [-30, 130], cl);
  const sub = useIn(28);
  return (
    <AbsoluteFill style={center}>
      <Bg tint={K.warm} />
      <svg width={1920} height={1080} style={{ position: 'absolute' }}>
        {Array.from({ length: 36 }, (_, i) => {
          const p = interpolate(f, [4, 50], [0, 1], { ...cl, easing: ease });
          const a = (i / 36) * Math.PI * 2;
          const r = 80 + p * (380 + hash(i) * 380);
          return <circle key={i} cx={960 + Math.cos(a) * r} cy={520 + Math.sin(a) * r * 0.6} r={3 + hash(i + 2) * 4} fill={i % 2 ? K.ai : K.warm} opacity={(1 - p) * 0.9} />;
        })}
      </svg>
      <div style={{ position: 'relative' }}>
        <Pop text={s.title} size={170} stagger={3} />
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(100deg, transparent ${sweep - 12}%, rgba(255,255,255,0.55) ${sweep}%, transparent ${sweep + 12}%)`, mixBlendMode: 'overlay' }} />
      </div>
      <div style={{ marginTop: 26, fontSize: 52, fontWeight: 700, color: K.warm, letterSpacing: 10, opacity: sub, transform: `translateY(${(1 - sub) * 20}px)` }}>{s.sub}</div>
    </AbsoluteFill>
  );
};

// ── 3. 부(部) 표지 ─────────────────────────────────────
export const Chapter: React.FC<P<'chapter'>> = ({ s }) => {
  const f = useCurrentFrame();
  const n = useIn(0, 12);
  const icons = s.icons ?? [];
  return (
    <AbsoluteFill style={center}>
      <Bg tint={K.warm} />
      {icons.map((ic, i) => {
        const a = (i / icons.length) * Math.PI * 2 + f * 0.012;
        const p = spring({ frame: f - 10 - i * 4, fps: 30, config: { damping: 14 } });
        return <div key={i} style={{ position: 'absolute', left: 960 + Math.cos(a) * 700 * p - 50, top: 540 + Math.sin(a) * 360 * p - 50, fontSize: 84, opacity: p }}>{ic}</div>;
      })}
      <div style={{ fontSize: 60, fontWeight: 900, color: K.warm, transform: `scale(${2.4 - 1.4 * n})`, opacity: n, letterSpacing: 8 }}>{s.no}</div>
      <Pop text={s.title} delay={10} size={110} />
    </AbsoluteFill>
  );
};

// ── 4. 진짜와 가짜(글리치) ─────────────────────────────
export const Glitch: React.FC<P<'glitch'>> = ({ s }) => {
  const f = useCurrentFrame();
  const burst = f % 46 < 9 || (f > 70 && f % 23 < 4);
  const seed = Math.floor(f / 3);
  const slices = 14;
  const shift = (k: number) => (burst ? (hash(seed * 31 + k) - 0.5) * 120 : 0);
  const rgb = burst ? 14 : 3;
  const img = s.img ? `url(${staticFile(`ai/${s.img}`)})` : '';
  const head = useIn(6);
  const foot = useIn(60);
  return (
    <AbsoluteFill style={center}>
      <Bg tint={K.no} />
      <div style={{ position: 'absolute', left: 260, top: 190, width: 560, height: 700, overflow: 'hidden', borderRadius: 24, boxShadow: `0 0 60px ${K.ai}33` }}>
        {Array.from({ length: slices }, (_, k) => (
          <div key={k} style={{ position: 'absolute', left: 0, right: 0, top: `${(k / slices) * 100}%`, height: `${100 / slices + 0.3}%`, overflow: 'hidden' }}>
            {[['#ff0040', -rgb], ['#00e5ff', rgb], ['', 0]].map(([c, dx], j) => (
              <div key={j} style={{ position: 'absolute', left: shift(k) + (dx as number), top: `${-(k / slices) * 700}px`, width: 560, height: 700, backgroundImage: img, backgroundSize: 'cover', mixBlendMode: c ? 'screen' : 'normal', opacity: c ? 0.6 : 1, filter: c ? `drop-shadow(0 0 0 ${c}) sepia(1) hue-rotate(${c === '#ff0040' ? 300 : 150}deg) saturate(4)` : 'none' }} />
            ))}
          </div>
        ))}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 5px)' }} />
        <div style={{ position: 'absolute', left: 20, top: 20, fontSize: 30, fontWeight: 900, padding: '6px 16px', borderRadius: 10, background: burst ? K.no : K.ok, color: '#111' }}>{burst ? '가짜?' : '진짜?'}</div>
      </div>
      <div style={{ position: 'absolute', left: 900, top: 330, width: 820 }}>
        <div style={{ fontSize: 30, color: K.ai, fontWeight: 700, letterSpacing: 4, opacity: head }}>01 · 사회·문화</div>
        <div style={{ fontSize: 86, fontWeight: 900, lineHeight: 1.2, marginTop: 12, transform: `translateX(${burst ? (hash(seed) - 0.5) * 16 : 0}px)`, opacity: head, textShadow: burst ? `-4px 0 ${K.no}, 4px 0 ${K.ai}` : 'none' }}>{s.head}</div>
        <div style={{ marginTop: 40, fontSize: 44, fontWeight: 700, color: K.warm, opacity: foot, transform: `translateY(${(1 - foot) * 30}px)` }}>{s.foot}</div>
      </div>
    </AbsoluteFill>
  );
};

// ── 5. 연결망 → 고립 → 공동체 ─────────────────────────
export const Network: React.FC<P<'network'>> = ({ s }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const N = 34;
  const apart = interpolate(f, [D * 0.18, D * 0.45], [0, 1], { ...cl, easing: ease });
  const gather = interpolate(f, [D * 0.6, D * 0.82], [0, 1], { ...cl, easing: ease });
  const pos = (i: number) => {
    const bx = 960 + (hash(i) - 0.5) * 900;
    const by = 520 + (hash(i + 50) - 0.5) * 520;
    const fx = 960 + (hash(i + 7) - 0.5) * 1700;
    const fy = 520 + (hash(i + 70) - 0.5) * 860;
    const a = (i / N) * Math.PI * 2;
    const gx = 960 + Math.cos(a) * (120 + (i % 3) * 70);
    const gy = 520 + Math.sin(a) * (90 + (i % 3) * 50);
    const x = bx + (fx - bx) * apart;
    const y = by + (fy - by) * apart;
    return [x + (gx - x) * gather, y + (gy - y) * gather] as const;
  };
  const P = Array.from({ length: N }, (_, i) => pos(i));
  const linkO = (1 - apart) * 0.5 + gather * 0.6;
  const warm = gather;
  const head = useIn(4);
  const foot = spring({ frame: f - D * 0.66, fps: 30, config: { damping: 16 } });
  return (
    <AbsoluteFill style={center}>
      <Bg tint={warm > 0.5 ? K.warm : K.ai} grid={false} />
      <svg width={1920} height={1080} style={{ position: 'absolute' }}>
        {warm > 0 && <circle cx={960} cy={520} r={330} fill={`${K.warm}`} opacity={0.12 * warm} />}
        {P.map(([x, y], i) =>
          P.slice(i + 1).map(([x2, y2], j) => {
            const d = Math.hypot(x - x2, y - y2);
            return d < 260 ? <line key={`${i}-${j}`} x1={x} y1={y} x2={x2} y2={y2} stroke={warm > 0.5 ? K.warm : K.ai} strokeWidth={1.5} opacity={linkO * (1 - d / 260)} /> : null;
          }),
        )}
        {P.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={14} fill={warm > 0.5 ? K.warm : K.ai} opacity={0.25 + 0.2 * Math.sin(f * 0.1 + i)} />
            <circle cx={x} cy={y} r={7} fill={warm > 0.5 ? K.warm : K.ink} />
          </g>
        ))}
      </svg>
      <div style={{ position: 'absolute', top: 90, fontSize: 30, color: K.ai, fontWeight: 700, letterSpacing: 4, opacity: head }}>02 · 관계</div>
      <div style={{ position: 'absolute', top: 140, fontSize: 70, fontWeight: 900, opacity: head }}>{s.head}</div>
      <div style={{ position: 'absolute', bottom: 170, fontSize: 52, fontWeight: 900, color: K.warm, opacity: foot, transform: `scale(${0.8 + 0.2 * foot})` }}>{s.foot}</div>
    </AbsoluteFill>
  );
};

// ── 6. 낱말 바꾸기(외우기 → 묻기) ──────────────────────
export const Morph: React.FC<P<'morph'>> = ({ s }) => {
  const f = useCurrentFrame();
  const strike = interpolate(f, [40, 58], [0, 100], { ...cl, easing: ease });
  const old = interpolate(f, [64, 84], [1, 0], cl);
  const foot = useIn(120);
  return (
    <AbsoluteFill style={center}>
      <Photo file={s.img} dim={0.72} />
      <div style={{ position: 'absolute', top: 120, fontSize: 30, color: K.ai, fontWeight: 700, letterSpacing: 4 }}>03 · 학습</div>
      <div style={{ position: 'relative', height: 200, opacity: old, transform: `scale(${1 - (1 - old) * 0.3}) translateY(${(1 - old) * -80}px)`, filter: `blur(${(1 - old) * 8}px)` }}>
        <Pop text={s.from} size={170} color={K.soft} />
        <div style={{ position: 'absolute', left: -20, top: '52%', height: 14, width: `calc(${strike}% + 40px)`, background: K.no, borderRadius: 7 }} />
      </div>
      <div style={{ display: 'flex', gap: 80, marginTop: -120 }}>
        {s.to.map((w, i) => (
          <div key={w} style={{ position: 'relative' }}>
            <Pop text={w} delay={76 + i * 14} size={150} color={i ? K.warm : K.ai} />
            {[0, 1, 2].map((k) => {
              const p = interpolate(f, [80 + i * 14 + k * 6, 130 + i * 14 + k * 6], [0, 1], cl);
              return <div key={k} style={{ position: 'absolute', left: 40 + k * 90, top: -30 - p * 140, fontSize: 60, fontWeight: 900, color: i ? K.warm : K.ai, opacity: p > 0 ? 1 - p : 0 }}>?</div>;
            })}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', bottom: 190, fontSize: 48, fontWeight: 700, opacity: foot, transform: `translateY(${(1 - foot) * 30}px)` }}>{s.foot}</div>
    </AbsoluteFill>
  );
};

// ── 7. 도장(시험) ──────────────────────────────────────
export const Stamps: React.FC<P<'stamps'>> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={center}>
      <Bg tint={K.ai} />
      <div style={{ position: 'absolute', top: 110, fontSize: 30, color: K.ai, fontWeight: 700, letterSpacing: 4 }}>04 · 시험</div>
      <Pop text={s.head} size={80} style={{ position: 'absolute', top: 160 }} />
      <div style={{ display: 'flex', gap: 36, marginTop: 120 }}>
        {s.items.map((it, i) => {
          const d = 20 + i * 26;
          const card = spring({ frame: f - d, fps, config: { damping: 15 } });
          const st = spring({ frame: f - d - 20, fps, config: { damping: 9, mass: 0.5 } });
          return (
            <div key={i} style={{ position: 'relative', width: 340, height: 380, borderRadius: 26, background: K.glass, border: `2px solid ${it.ok ? K.ok : K.no}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 30, fontSize: 40, fontWeight: 700, lineHeight: 1.35, transform: `translateY(${(1 - card) * 300}px) rotate(${(1 - card) * (i % 2 ? 8 : -8)}deg)`, opacity: card }}>
              {it.t}
              <div style={{ position: 'absolute', right: -24, top: -34, width: 120, height: 120, borderRadius: 60, border: `8px solid ${it.ok ? K.ok : K.no}`, color: it.ok ? K.ok : K.no, fontSize: 78, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${st < 0.01 ? 0 : 2.2 - 1.2 * st}) rotate(-14deg)`, opacity: Math.min(1, st * 2), background: 'rgba(11,16,32,0.85)' }}>
                {it.ok ? '✓' : '✗'}
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── 8. 막대(일터) ──────────────────────────────────────
export const Bars: React.FC<P<'bars'>> = ({ s }) => {
  const f = useCurrentFrame();
  const g = interpolate(f, [30, 110], [0, 1], { ...cl, easing: ease });
  const row = (label: string, v0: number, v1: number, color: string, i: number, up: boolean) => {
    const v = v0 + (v1 - v0) * g;
    const inn = spring({ frame: f - 6 - i * 5, fps: 30, config: { damping: 16 } });
    return (
      <div key={label} style={{ marginBottom: 34, opacity: inn, transform: `translateX(${(1 - inn) * (up ? 80 : -80)}px)` }}>
        <div style={{ fontSize: 34, fontWeight: 700, marginBottom: 10, display: 'flex', justifyContent: 'space-between' }}>
          <span>{label}</span>
          <span style={{ color, fontVariantNumeric: 'tabular-nums' }}>{up ? '▲' : '▼'} {Math.round(v * 100)}</span>
        </div>
        <div style={{ height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.08)' }}>
          <div style={{ height: '100%', width: `${v * 100}%`, borderRadius: 15, background: `linear-gradient(90deg, ${color}88, ${color})`, boxShadow: up ? `0 0 24px ${color}88` : 'none' }} />
        </div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={center}>
      <Bg tint={K.warm} />
      <div style={{ position: 'absolute', top: 100, fontSize: 30, color: K.ai, fontWeight: 700, letterSpacing: 4 }}>05 · 회사·산업</div>
      <Pop text={s.head} size={72} style={{ position: 'absolute', top: 150 }} />
      <div style={{ display: 'flex', gap: 140, marginTop: 120 }}>
        <div style={{ width: 640 }}>
          <div style={{ fontSize: 34, color: K.soft, marginBottom: 26, fontWeight: 700 }}>줄어드는 일</div>
          {s.down.map(([l, v], i) => row(l, 0.9, v, '#8C97B8', i, false))}
        </div>
        <div style={{ width: 640 }}>
          <div style={{ fontSize: 34, color: K.warm, marginBottom: 26, fontWeight: 700 }}>커지는 일</div>
          {s.up.map(([l, v], i) => row(l, 0.3, v, K.warm, i + 3, true))}
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 200, fontSize: 22, color: K.soft }}>막대는 방향을 보여 주는 그림이며 통계 수치가 아닙니다</div>
    </AbsoluteFill>
  );
};

// ── 9. 정리(맞바꾸기) ──────────────────────────────────
export const Swap: React.FC<P<'swap'>> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: D } = useVideoConfig();
  const fall = interpolate(f, [70, 110], [0, 1], { ...cl, easing: ease });
  const flip = interpolate(f, [D * 0.5, D * 0.5 + 24], [0, 1], { ...cl, easing: ease });
  return (
    <AbsoluteFill style={center}>
      <Bg />
      <div style={{ display: 'flex', gap: 120, marginTop: -160 }}>
        <div style={{ width: 560 }}>
          {s.left.map((t, i) => {
            const p = spring({ frame: f - 8 - i * 6, fps, config: { damping: 15 } });
            return (
              <div key={t} style={{ fontSize: 46, fontWeight: 700, color: K.soft, padding: '16px 0', opacity: p * (1 - fall), transform: `translateY(${fall * (200 + i * 80)}px) rotate(${fall * (i - 1) * 14}deg)`, textDecoration: f > 60 ? 'line-through' : 'none' }}>
                {t}
              </div>
            );
          })}
        </div>
        <div style={{ fontSize: 90, color: K.warm, alignSelf: 'center', opacity: interpolate(f, [60, 80], [0, 1], cl) }}>→</div>
        <div style={{ width: 560 }}>
          {s.right.map((t, i) => {
            const p = spring({ frame: f - 86 - i * 8, fps, config: { damping: 13 } });
            return <div key={t} style={{ fontSize: 50, fontWeight: 900, color: K.warm, padding: '16px 0', opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>{t}</div>;
          })}
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 210, perspective: 1200, display: 'flex', alignItems: 'center', gap: 24, fontSize: 70, fontWeight: 900 }}>
        <div style={{ position: 'relative', width: 640, height: 100, transformStyle: 'preserve-3d', transform: `rotateX(${flip * 180}deg)` }}>
          <div style={{ position: 'absolute', inset: 0, textAlign: 'center', backfaceVisibility: 'hidden', color: K.soft }}>{s.line[0]}</div>
          <div style={{ position: 'absolute', inset: 0, textAlign: 'center', backfaceVisibility: 'hidden', transform: 'rotateX(180deg)', color: K.warm, textShadow: `0 0 30px ${K.warm}88` }}>{s.line[1]}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── 10. 책이 열린다(2부) ───────────────────────────────
export const Book: React.FC<P<'book'>> = ({ s }) => {
  const f = useCurrentFrame();
  const open = interpolate(f, [6, 46], [0, 1], { ...cl, easing: ease });
  const rays = interpolate(f, [30, 70], [0, 1], cl);
  return (
    <AbsoluteFill style={center}>
      <Bg tint={K.warm} grid={false} />
      <svg width={1920} height={1080} style={{ position: 'absolute' }}>
        <defs>
          <radialGradient id="glow"><stop offset="0%" stopColor="#FFE6B0" stopOpacity={0.9} /><stop offset="100%" stopColor="#FFE6B0" stopOpacity={0} /></radialGradient>
        </defs>
        <circle cx={960} cy={620} r={520 * rays} fill="url(#glow)" opacity={0.5 * rays} />
        {Array.from({ length: 18 }, (_, i) => {
          const a = -Math.PI / 2 + (i / 17 - 0.5) * 2.2 + Math.sin(f * 0.02 + i) * 0.03;
          return <line key={i} x1={960} y1={640} x2={960 + Math.cos(a) * 1200} y2={640 + Math.sin(a) * 1200} stroke="#FFE6B0" strokeWidth={6 + (i % 3) * 6} opacity={0.08 * rays} />;
        })}
        {Array.from({ length: 40 }, (_, i) => {
          const p = ((f * (0.6 + hash(i) * 0.8) + hash(i + 3) * 300) % 300) / 300;
          return <circle key={`p${i}`} cx={960 + (hash(i + 1) - 0.5) * 600} cy={640 - p * 600} r={2 + hash(i + 2) * 3} fill="#FFE6B0" opacity={rays * (1 - p)} />;
        })}
      </svg>
      <div style={{ position: 'absolute', top: 560, perspective: 1600, display: 'flex' }}>
        <div style={{ width: 360, height: 240, background: 'linear-gradient(90deg, #E8DCC4, #FBF5E8)', borderRadius: '10px 0 0 10px', transformOrigin: 'right center', transform: `rotateY(${(1 - open) * 88}deg)`, boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }} />
        <div style={{ width: 360, height: 240, background: 'linear-gradient(270deg, #E8DCC4, #FBF5E8)', borderRadius: '0 10px 10px 0', transformOrigin: 'left center', transform: `rotateY(${-(1 - open) * 88}deg)`, boxShadow: '0 20px 50px rgba(0,0,0,0.5)' }} />
      </div>
      <div style={{ position: 'absolute', top: 210, textAlign: 'center' }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: K.warm, letterSpacing: 8, opacity: rays }}>{s.no}</div>
        <Pop text={s.title} delay={30} size={104} />
      </div>
    </AbsoluteFill>
  );
};

// ── 11. 일곱 가지 방향 ────────────────────────────────
export const Point: React.FC<P<'point'>> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames: D } = useVideoConfig();
  const num = spring({ frame: f, fps, config: { damping: 14 } });
  const hook = spring({ frame: f - 14, fps, config: { damping: 16 } });
  const hookOut = interpolate(f, [70, 90], [1, 0.35], cl);
  const vStart = 60;
  return (
    <AbsoluteFill style={{ fontFamily, color: K.ink, isolation: 'isolate' }}>
      <Photo file={s.img} side="left" origin="70% 50%" />
      <div style={{ position: 'absolute', left: 90, top: 60, fontSize: 420, fontWeight: 900, color: 'transparent', WebkitTextStroke: `3px ${K.warm}66`, lineHeight: 1, transform: `translateX(${(1 - num) * -200}px)`, opacity: num }}>{s.n}</div>
      <div style={{ position: 'absolute', left: 140, top: 250, width: 1000 }}>
        <div style={{ fontSize: 34, color: K.warm, fontWeight: 700, letterSpacing: 6, opacity: num }}>성경의 답 {s.n} / 7</div>
        <Pop text={s.key} delay={6} size={130} style={{ justifyContent: 'flex-start', marginTop: 6 }} />
        <div style={{ display: 'inline-block', marginTop: 20, fontSize: 40, fontWeight: 700, padding: '12px 26px', borderRadius: '24px 24px 24px 6px', background: 'rgba(111,211,255,0.14)', border: `1px solid ${K.ai}55`, color: K.ai, opacity: hook * hookOut, transform: `scale(${0.8 + 0.2 * hook})`, transformOrigin: 'left bottom' }}>
          「{s.hook}」
        </div>
        <div style={{ marginTop: 50, paddingLeft: 26, borderLeft: `6px solid ${K.warm}` }}>
          <Words text={s.verse} delay={vStart} per={4} size={44} align="left" maxWidth={980} />
          <div style={{ marginTop: 14, fontSize: 32, fontWeight: 700, color: K.warm, opacity: interpolate(f, [vStart + 30, vStart + 50], [0, 1], cl) }}>
            <Highlight delay={vStart + 40}>{s.ref}</Highlight>
          </div>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 140, bottom: 170, display: 'flex', gap: 14 }}>
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} style={{ width: i + 1 === s.n ? 54 : 18, height: 18, borderRadius: 9, background: i + 1 <= s.n ? K.warm : 'rgba(255,255,255,0.2)', opacity: interpolate(f, [0, 20], [0, 1], cl) }} />
        ))}
      </div>
      <div style={{ position: 'absolute', inset: 0, background: '#FFE6B0', opacity: interpolate(f, [0, 3, D * 0.2], [0.25, 0.12, 0], cl), pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};

// ── 12. 우리 집 체크리스트 ─────────────────────────────
export const Checklist: React.FC<P<'checklist'> & { from: number; to: number }> = ({ s, from, to }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = (to - from) / s.items.length;
  return (
    <AbsoluteFill style={center}>
      <Photo file={s.img} dim={0.78} />
      <Pop text={s.head} size={70} style={{ position: 'absolute', top: 110 }} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px 70px', marginTop: 40 }}>
        {s.items.map(([ic, t], i) => {
          const at = from + i * step;
          const p = spring({ frame: f - at, fps, config: { damping: 14 } });
          const tick = interpolate(f, [at + 8, at + 22], [0, 1], { ...cl, easing: ease });
          return (
            <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 22, width: 700, padding: '20px 26px', borderRadius: 22, background: K.glass, border: `1px solid ${K.warm}${tick > 0.5 ? '88' : '22'}`, opacity: Math.min(1, p * 1.3), transform: `translateX(${(1 - p) * (i % 2 ? 120 : -120)}px)` }}>
              <svg width={54} height={54} viewBox="0 0 54 54">
                <rect x={3} y={3} width={48} height={48} rx={12} fill="none" stroke={K.warm} strokeWidth={4} />
                <path d="M14 28 L24 38 L41 17" fill="none" stroke={K.ok} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={44} strokeDashoffset={44 * (1 - tick)} />
              </svg>
              <div style={{ fontSize: 54, transform: `scale(${1 + 0.35 * Math.sin(Math.min(1, tick) * Math.PI)})` }}>{ic}</div>
              <div style={{ fontSize: 38, fontWeight: 700 }}>{t}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── 13. 자라는 나무 ────────────────────────────────────
export const Growth: React.FC<P<'growth'>> = ({ s }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const g = interpolate(f, [10, D * 0.8], [0, 1], cl);
  const stage = Math.min(2, Math.floor(g * 3));
  const trunk = interpolate(g, [0.15, 0.7], [0, 1], cl);
  const crown = interpolate(g, [0.55, 1], [0, 1], { ...cl, easing: ease });
  const sun = interpolate(f, [0, D], [760, 260], cl);
  return (
    <AbsoluteFill style={{ fontFamily, color: K.ink, isolation: 'isolate' }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #1F2D52 0%, #3B3A5E ${40 + g * 20}%, #E8A16B 100%)` }} />
      <svg width={1920} height={1080} style={{ position: 'absolute' }}>
        <circle cx={260} cy={sun} r={90} fill="#FFD9A0" opacity={0.85} />
        <rect x={0} y={860} width={1920} height={220} fill="#2C2418" />
        <ellipse cx={700} cy={862} rx={260} ry={18} fill="#4A3B28" />
        {/* 씨앗 */}
        <ellipse cx={700} cy={850} rx={18} ry={12} fill="#C9A26B" opacity={1 - trunk} />
        {/* 줄기 */}
        <path d={`M700 860 C 696 ${860 - 200 * trunk}, 708 ${860 - 340 * trunk}, 700 ${860 - 460 * trunk}`} stroke="#6B4A2B" strokeWidth={10 + 30 * trunk} fill="none" strokeLinecap="round" />
        {/* 새싹 잎 */}
        {trunk > 0 && trunk < 0.6 && (
          <g transform={`translate(700 ${860 - 460 * trunk})`} opacity={1 - Math.max(0, (trunk - 0.4) / 0.2)}>
            <ellipse cx={-26} cy={-8} rx={30} ry={14} fill="#7BD88F" transform="rotate(-25)" />
            <ellipse cx={26} cy={-8} rx={30} ry={14} fill="#7BD88F" transform="rotate(25)" />
          </g>
        )}
        {/* 가지와 잎 */}
        {[[-1, 0.55], [1, 0.62], [-1, 0.75], [1, 0.82]].map(([dir, h], i) => (
          <path key={i} d={`M700 ${860 - 460 * (h as number)} q ${(dir as number) * 90 * crown} -${60 * crown} ${(dir as number) * 180 * crown} -${80 * crown}`} stroke="#6B4A2B" strokeWidth={14} fill="none" strokeLinecap="round" />
        ))}
        {Array.from({ length: 70 }, (_, i) => {
          const a = hash(i) * Math.PI * 2;
          const r = Math.sqrt(hash(i + 3)) * 250;
          const show = interpolate(crown, [hash(i + 5) * 0.7, hash(i + 5) * 0.7 + 0.3], [0, 1], cl);
          return <circle key={i} cx={700 + Math.cos(a) * r} cy={420 + Math.sin(a) * r * 0.7} r={34 * show} fill={i % 4 ? '#5FAE6E' : '#8ED19B'} opacity={0.85} />;
        })}
        {crown > 0.9 && Array.from({ length: 6 }, (_, i) => <circle key={`f${i}`} cx={700 + (hash(i + 30) - 0.5) * 380} cy={420 + (hash(i + 40) - 0.5) * 260} r={13} fill={K.warm} />)}
      </svg>
      <div style={{ position: 'absolute', left: 1120, top: 250 }}>
        {s.stages.map(([age, txt], i) => {
          const p = spring({ frame: f - (10 + (D * 0.8 * i) / 3), fps: 30, config: { damping: 15 } });
          return (
            <div key={age} style={{ display: 'flex', gap: 26, alignItems: 'center', marginBottom: 56, opacity: p * (i <= stage ? 1 : 0.4), transform: `translateX(${(1 - p) * 80}px)` }}>
              <div style={{ width: 26, height: 26, borderRadius: 13, background: i <= stage ? K.warm : 'rgba(255,255,255,0.3)', boxShadow: i === stage ? `0 0 24px ${K.warm}` : 'none' }} />
              <div>
                <div style={{ fontSize: 30, color: K.warm, fontWeight: 700 }}>{age}</div>
                <div style={{ fontSize: 46, fontWeight: 900 }}>{txt}</div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── 14. 말씀(신 6:7) ──────────────────────────────────
export const Verse: React.FC<P<'verse'>> = ({ s }) => {
  const f = useCurrentFrame();
  const { durationInFrames: D } = useVideoConfig();
  const line = interpolate(f, [D * 0.55, D * 0.55 + 30], [0, 1], cl);
  return (
    <AbsoluteFill style={center}>
      <Photo file={s.img} dim={0.6} from={1.0} to={1.12} origin="50% 70%" />
      <div style={{ position: 'absolute', top: 170, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Words text={s.verse} delay={10} per={5} size={50} maxWidth={1400} />
        <div style={{ marginTop: 20, fontSize: 36, fontWeight: 700, color: K.warm, opacity: interpolate(f, [80, 100], [0, 1], cl) }}>{s.ref}</div>
      </div>
      <div style={{ position: 'absolute', bottom: 200, fontSize: 56, fontWeight: 900, color: K.ink, opacity: line, letterSpacing: 2, textShadow: `0 0 ${30 * line}px ${K.warm}` }}>{s.line}</div>
    </AbsoluteFill>
  );
};

// ── 15. 마무리 ────────────────────────────────────────
export const Outro: React.FC<P<'outro'> & { channel: string }> = ({ s, channel }) => {
  const sub = useIn(20);
  const ch = useIn(40);
  return (
    <AbsoluteFill style={center}>
      <Bg tint={K.warm} />
      <Pop text={s.title} size={140} />
      <div style={{ marginTop: 20, fontSize: 54, fontWeight: 700, color: K.warm, opacity: sub }}>{s.sub}</div>
      <div style={{ marginTop: 70, fontSize: 34, letterSpacing: 8, color: K.soft, opacity: ch }}>{channel}</div>
    </AbsoluteFill>
  );
};

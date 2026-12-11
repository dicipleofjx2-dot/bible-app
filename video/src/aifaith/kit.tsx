// 「AI에게 물었다」 공용 부품: 색, 배경, 그림, 글자 움직임, 자막.
import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { fontFamily } from '../theme';

export const K = {
  bg0: '#0B1020',
  bg1: '#18223F',
  ink: '#F4F1EA',
  soft: 'rgba(244,241,234,0.66)',
  warm: '#F2B36F', // 신앙·사람 쪽
  ai: '#6FD3FF', // AI 쪽
  no: '#FF6B6B',
  ok: '#7BD88F',
  glass: 'rgba(20,28,52,0.72)',
} as const;
export { fontFamily };

export const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** 들어오는 값 0→1 (스프링) */
export const useIn = (delay = 0, damping = 16) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, mass: 0.7 } });
};

/** 짙은 남색 바탕 + 떠다니는 빛 알갱이 + 옅은 격자 */
export const Bg: React.FC<{ tint?: string; grid?: boolean }> = ({ tint = K.ai, grid = true }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ zIndex: -1, background: `radial-gradient(ellipse at 30% 20%, ${K.bg1} 0%, ${K.bg0} 65%)` }}>
      {grid && (
        <AbsoluteFill
          style={{
            backgroundImage: `linear-gradient(${tint}14 1px, transparent 1px), linear-gradient(90deg, ${tint}14 1px, transparent 1px)`,
            backgroundSize: '80px 80px',
            backgroundPosition: `0 ${(f * 0.4) % 80}px`,
            maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
          }}
        />
      )}
      <svg width={1920} height={1080} style={{ position: 'absolute' }}>
        {Array.from({ length: 60 }, (_, i) => {
          const x = (hash(i) * 1920 + f * (0.2 + hash(i + 9) * 0.6)) % 1920;
          const y = (hash(i + 3) * 1080 - f * (0.3 + hash(i + 5) * 0.8) + 2000) % 1080;
          const r = 1 + hash(i + 7) * 2.5;
          return <circle key={i} cx={x} cy={y} r={r} fill={tint} opacity={0.12 + 0.25 * Math.abs(Math.sin(f * 0.03 + i))} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** AI 그림 + 천천히 당기기(켄 번스) + 어둡게 덮기 */
export const Photo: React.FC<{ file?: string; dim?: number; from?: number; to?: number; origin?: string; side?: 'left' | 'right' }> = ({
  file, dim = 0.55, from = 1.04, to = 1.16, origin = '50% 50%', side,
}) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  if (!file) return null;
  const z = interpolate(f, [0, durationInFrames], [from, to], cl);
  const grad = side
    ? `linear-gradient(${side === 'left' ? '270deg' : '90deg'}, rgba(11,16,32,0.96) 0%, rgba(11,16,32,0.75) 45%, rgba(11,16,32,${dim * 0.5}) 100%)`
    : `rgba(11,16,32,${dim})`;
  return (
    <AbsoluteFill style={{ zIndex: -1 }}>
      <Img src={staticFile(`ai/${file}`)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: origin }} />
      <AbsoluteFill style={{ background: grad }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.55) 100%)' }} />
    </AbsoluteFill>
  );
};

/** 글자 하나씩 튀어 들어오기(키네틱 타이포) */
export const Pop: React.FC<{ text: string; delay?: number; size?: number; color?: string; weight?: number; stagger?: number; style?: React.CSSProperties }> = ({
  text, delay = 0, size = 96, color = K.ink, weight = 900, stagger = 2, style,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ fontFamily, fontSize: size, fontWeight: weight, color, whiteSpace: 'pre', display: 'flex', justifyContent: 'center', ...style }}>
      {[...text].map((ch, i) => {
        const p = spring({ frame: f - delay - i * stagger, fps, config: { damping: 12, mass: 0.6 } });
        return (
          <span key={i} style={{ display: 'inline-block', opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 60}px) scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * (hash(i) - 0.5) * 30}deg)`, filter: `blur(${(1 - Math.min(1, p)) * 8}px)` }}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/** 낱말 단위로 흐릿함→선명(말씀 구절) */
export const Words: React.FC<{ text: string; delay?: number; per?: number; size?: number; color?: string; maxWidth?: number; align?: 'left' | 'center'; weight?: number }> = ({
  text, delay = 0, per = 4, size = 46, color = K.ink, maxWidth = 1300, align = 'center', weight = 700,
}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  return (
    <div style={{ fontFamily, fontSize: size, fontWeight: weight, color, lineHeight: 1.5, maxWidth, textAlign: align, wordBreak: 'keep-all' }}>
      {words.map((w, i) => {
        const p = interpolate(f, [delay + i * per, delay + i * per + 12], [0, 1], cl);
        return (
          <span key={i} style={{ display: 'inline-block', marginRight: '0.28em', opacity: p, transform: `translateY(${(1 - p) * 14}px)`, filter: `blur(${(1 - p) * 6}px)` }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/** 타자 치듯 */
export const typed = (text: string, f: number, start: number, cps = 1.2) => [...text].slice(0, Math.max(0, Math.floor((f - start) * cps))).join('');

/** 형광펜 밑줄이 훑고 지나감 */
export const Highlight: React.FC<{ children: React.ReactNode; delay: number; color?: string }> = ({ children, delay, color = K.warm }) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [delay, delay + 20], [0, 100], { ...cl, easing: ease });
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <span style={{ position: 'absolute', left: -6, bottom: 4, height: '38%', width: `calc(${w}% + 12px)`, background: `${color}55`, borderRadius: 6 }} />
      <span style={{ position: 'relative' }}>{children}</span>
    </span>
  );
};

/** 자막: 말(say)을 문장으로 나눠 길이 비례로 보여 준다 */
export const Subtitle: React.FC<{ say: string; from: number; to: number }> = ({ say, from, to }) => {
  const f = useCurrentFrame();
  if (!say) return null;
  const parts = say.match(/[^.?!]+[.?!]?/g)?.map((s) => s.trim()).filter(Boolean) ?? [say];
  const total = parts.reduce((a, s) => a + s.length, 0);
  let t = from;
  const spans = parts.map((s) => {
    const len = ((to - from) * s.length) / total;
    const span = [t, t + len] as const;
    t += len;
    return span;
  });
  const k = spans.findIndex(([a, b]) => f >= a && f < b);
  if (k < 0) return null;
  const o = interpolate(f, [spans[k][0], spans[k][0] + 6, spans[k][1] - 6, spans[k][1]], [0, 1, 1, 0], cl);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 70, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ fontFamily, fontSize: 38, fontWeight: 700, color: K.ink, background: 'rgba(5,8,18,0.62)', padding: '12px 28px', borderRadius: 14, maxWidth: 1500, textAlign: 'center', wordBreak: 'keep-all', textShadow: '0 2px 6px rgba(0,0,0,0.6)' }}>
        {parts[k]}
      </div>
    </div>
  );
};

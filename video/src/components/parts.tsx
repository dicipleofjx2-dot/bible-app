import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BOOKS, TOTAL_CHAPTERS } from '../schedule';
import { C, SECTION_COLOR, fontFamily } from '../theme';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 0→1 부드러운 진행값(delay 프레임 뒤 시작) */
export const useSpringIn = (delay: number, damping = 200) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

/** 끝부분 페이드아웃 계수 */
export const useFadeOut = (frames = 15) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return interpolate(frame, [durationInFrames - frames, durationInFrames], [1, 0], clamp);
};

/** 천천히 떠도는 빛 두 개 — 정지 화면처럼 보이지 않게 하는 최소한의 움직임 */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const x1 = 30 + Math.sin(frame / 60) * 8;
  const y1 = 35 + Math.cos(frame / 75) * 6;
  const x2 = 75 + Math.cos(frame / 70) * 7;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: C.bg,
        backgroundImage: [
          `radial-gradient(circle at ${x1}% ${y1}%, ${C.bgGlow} 0%, transparent 45%)`,
          `radial-gradient(circle at ${x2}% 80%, rgba(232,145,95,0.16) 0%, transparent 40%)`,
        ].join(','),
        fontFamily,
        color: C.ink,
      }}
    />
  );
};

/** 아래에서 위로 밀려 올라오는 글자(가림막 안에서) */
export const Reveal: React.FC<{ delay: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  delay,
  children,
  style,
}) => {
  const p = useSpringIn(delay);
  return (
    <div style={{ overflow: 'hidden', ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * 110}%)`, opacity: p }}>{children}</div>
    </div>
  );
};

/** 숫자가 0부터 올라간다 */
export const CountUp: React.FC<{ to: number; from?: number; delay: number; decimals?: number }> = ({
  to,
  from = 0,
  delay,
  decimals = 0,
}) => {
  const p = useSpringIn(delay, 60);
  const v = from + (to - from) * Math.min(1, p);
  return <>{v.toFixed(decimals)}</>;
};

/**
 * 성경 전체 띠: 66권을 장 수만큼의 폭으로 늘어놓고 갈래별 색을 칠한다.
 * 읽은 곳은 진하게, 안 읽은 곳은 흐리게. fillFrom→fillTo 사이를 progress(0~1)로 채운다.
 */
export const BibleBar: React.FC<{
  fillFrom: number; // 장 수
  fillTo: number;
  progress: number;
  highlightFrom: number; // 오늘 구간(장 수)
  highlightTo: number;
  width: number;
  height?: number;
}> = ({ fillFrom, fillTo, progress, highlightFrom, highlightTo, width, height = 26 }) => {
  const frame = useCurrentFrame();
  const filled = fillFrom + (fillTo - fillFrom) * progress;
  const px = (ch: number) => (ch / TOTAL_CHAPTERS) * width;
  let acc = 0;
  const pulse = 0.55 + 0.45 * Math.sin(frame / 6);
  return (
    <div style={{ position: 'relative', width, height }}>
      <div style={{ display: 'flex', width, height, borderRadius: height / 2, overflow: 'hidden', background: C.track }}>
        {BOOKS.map((b) => {
          const start = acc;
          acc += b.chapters;
          const w = px(b.chapters);
          const done = Math.max(0, Math.min(b.chapters, filled - start)) / b.chapters;
          const color = SECTION_COLOR[b.section];
          return (
            <div key={b.name} style={{ width: w, height, position: 'relative', background: `${color}40` }}>
              <div style={{ position: 'absolute', inset: 0, width: `${done * 100}%`, background: color }} />
            </div>
          );
        })}
      </div>
      {/* 오늘 읽는 구간 표시 */}
      <div
        style={{
          position: 'absolute',
          left: px(highlightFrom) - 3,
          top: -8,
          width: Math.max(6, px(highlightTo - highlightFrom)) + 6,
          height: height + 16,
          borderRadius: 8,
          border: `3px solid ${C.ink}`,
          opacity: pulse,
        }}
      />
    </div>
  );
};

/** 갈래 이름표 */
export const Chip: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <span
    style={{
      display: 'inline-block',
      padding: '8px 22px',
      borderRadius: 999,
      background: `${color}2E`,
      color,
      fontWeight: 700,
      fontSize: 30,
      border: `2px solid ${color}66`,
    }}
  >
    {children}
  </span>
);

import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { Background, BibleBar, CountUp, Reveal, useFadeOut, useSpringIn } from './components/parts';
import type { DayProps } from './Intro';
import { LAST_DAY, TOTAL_CHAPTERS, planFor } from './schedule';
import { C, CHANNEL, fontFamily } from './theme';

/** 6초 아웃트로: 오늘 읽은 범위 → 띠가 오늘 몫만큼 차오름 → 내일 예고 → 구독 안내 */
export const Outro: React.FC<DayProps> = ({ day }) => {
  const frame = useCurrentFrame();
  const p = planFor(day);
  const next = day < LAST_DAY ? planFor(day + 1) : null;
  const fade = useFadeOut(20);
  const fill = useSpringIn(30, 30);
  const card = useSpringIn(80);
  const bell = Math.sin(Math.max(0, frame - 120) / 2.2) * interpolate(frame, [120, 150], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ padding: '110px 140px', opacity: fade, fontFamily, color: C.ink }}>
        <Reveal delay={0}>
          <div style={{ fontSize: 40, fontWeight: 700, color: C.accent }}>오늘 읽은 말씀 · {p.day}일차</div>
        </Reveal>
        <Reveal delay={8} style={{ marginTop: 18 }}>
          <div style={{ fontSize: 104, fontWeight: 900 }}>{p.label}</div>
        </Reveal>

        <div style={{ marginTop: 70 }}>
          <BibleBar
            width={1640}
            fillFrom={p.doneBefore}
            fillTo={p.doneAfter}
            progress={fill}
            highlightFrom={p.doneBefore}
            highlightTo={p.doneAfter}
          />
          <div style={{ marginTop: 24, fontSize: 40, fontVariantNumeric: 'tabular-nums' }}>
            <span style={{ fontWeight: 900, fontSize: 64 }}>
              <CountUp from={(p.doneBefore / TOTAL_CHAPTERS) * 100} to={(p.doneAfter / TOTAL_CHAPTERS) * 100} delay={30} decimals={1} />%
            </span>
            <span style={{ color: C.inkSoft, marginLeft: 22 }}>
              {p.doneAfter.toLocaleString()} / {TOTAL_CHAPTERS.toLocaleString()}장 완독
            </span>
          </div>
        </div>

        <div
          style={{
            marginTop: 60,
            display: 'inline-flex',
            alignSelf: 'flex-start',
            alignItems: 'center',
            gap: 30,
            padding: '30px 44px',
            borderRadius: 28,
            background: 'rgba(246,237,228,0.07)',
            border: '2px solid rgba(246,237,228,0.14)',
            opacity: card,
            transform: `translateX(${(1 - card) * -80}px)`,
          }}
        >
          {next ? (
            <>
              <span style={{ fontSize: 36, color: C.accent, fontWeight: 700 }}>내일 · {next.day}일차</span>
              <span style={{ fontSize: 52, fontWeight: 900 }}>{next.label}</span>
            </>
          ) : (
            <span style={{ fontSize: 52, fontWeight: 900 }}>성경 1,189장 완독을 축하합니다</span>
          )}
        </div>

        <div style={{ position: 'absolute', left: 140, right: 140, bottom: 110, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Reveal delay={110}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 40, fontWeight: 700 }}>
              <span style={{ display: 'inline-block', transform: `rotate(${bell}deg)`, transformOrigin: '50% 10%' }}>🔔</span>
              구독·알림 설정하고 내일도 함께 읽어요
            </div>
          </Reveal>
          <Reveal delay={118}>
            <div style={{ fontSize: 36, fontWeight: 700, letterSpacing: 6, color: C.accent }}>{CHANNEL}</div>
          </Reveal>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

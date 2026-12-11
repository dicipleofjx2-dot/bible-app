import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Background, BibleBar, Chip, CountUp, Reveal, useFadeOut, useSpringIn } from './components/parts';
import { TOTAL_CHAPTERS, planFor } from './schedule';
import { C, CHANNEL, fontFamily, SECTION_COLOR } from './theme';

export type DayProps = { day: number };

/** 5초 인트로: 채널명 → 일차 숫자 → 오늘 범위 → 날짜·주차·갈래 → 성경 전체 띠 */
export const Intro: React.FC<DayProps> = ({ day }) => {
  const p = planFor(day);
  const fade = useFadeOut();
  const bar = useSpringIn(70, 40);
  const barIn = useSpringIn(60);
  const pct = (p.doneBefore / TOTAL_CHAPTERS) * 100;

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ padding: '110px 140px', opacity: fade, fontFamily, color: C.ink }}>
        <Reveal delay={0}>
          <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 6, color: C.accent }}>{CHANNEL}</div>
        </Reveal>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 24, marginTop: 40 }}>
          <Reveal delay={8}>
            <span style={{ fontSize: 260, fontWeight: 900, lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
              <CountUp to={p.day} delay={8} />
            </span>
          </Reveal>
          <Reveal delay={16}>
            <span style={{ fontSize: 90, fontWeight: 700, color: C.inkSoft }}>일차</span>
          </Reveal>
        </div>

        <Reveal delay={34} style={{ marginTop: 24 }}>
          <div style={{ fontSize: 118, fontWeight: 900, lineHeight: 1.15 }}>{p.label}</div>
        </Reveal>

        <Reveal delay={48} style={{ marginTop: 30 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28, fontSize: 38, color: C.inkSoft }}>
            <span>{p.date}</span>
            <span>·</span>
            <span>{p.week}주차</span>
            <Chip color={SECTION_COLOR[p.section]}>{p.section}</Chip>
          </div>
        </Reveal>

        <div style={{ position: 'absolute', left: 140, right: 140, bottom: 120, opacity: barIn }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30, color: C.inkSoft, marginBottom: 22 }}>
            <span>창세기</span>
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>
              지금까지 {p.doneBefore.toLocaleString()} / {TOTAL_CHAPTERS.toLocaleString()}장 ·{' '}
              <CountUp to={pct} delay={70} decimals={1} />%
            </span>
            <span>요한계시록</span>
          </div>
          <BibleBar
            width={1640}
            fillFrom={0}
            fillTo={p.doneBefore}
            progress={bar}
            highlightFrom={p.doneBefore}
            highlightTo={p.doneAfter}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

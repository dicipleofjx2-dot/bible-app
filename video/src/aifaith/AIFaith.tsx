// 「AI에게 물었다 — AI 시대, 신앙전수」 본편. 장면을 전환으로 잇고, 자막·진행 띠·소리를 얹는다.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { TransitionSeries, linearTiming, type TransitionPresentation } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { flip } from '@remotion/transitions/flip';
import { clockWipe } from '@remotion/transitions/clock-wipe';
import { iris } from '@remotion/transitions/iris';
import { CHANNEL } from '../theme';
import { DUR, LEAD, NARRATION, PARTS, SCENES, START, TOTAL, TRANS, type Scene } from './script';
import { K, Subtitle, cl, fontFamily } from './kit';
import * as S from './scenes';

const W = 1920;
const H = 1080;

/** 장면 i 에서 말이 나오는 구간(장면 안의 프레임) */
export const speechSpan = (i: number): [number, number] => {
  const n = NARRATION.seconds[i];
  return n ? [LEAD, LEAD + Math.ceil(n * 30)] : [LEAD, DUR[i] - TRANS - 10];
};

const body = (s: Scene, i: number) => {
  switch (s.kind) {
    case 'chat': return <S.Chat s={s} />;
    case 'title': return <S.Title s={s} />;
    case 'chapter': return <S.Chapter s={s} />;
    case 'glitch': return <S.Glitch s={s} />;
    case 'network': return <S.Network s={s} />;
    case 'morph': return <S.Morph s={s} />;
    case 'stamps': return <S.Stamps s={s} />;
    case 'bars': return <S.Bars s={s} />;
    case 'swap': return <S.Swap s={s} />;
    case 'book': return <S.Book s={s} />;
    case 'point': return <S.Point s={s} />;
    case 'checklist': {
      const [a, b] = speechSpan(i);
      return <S.Checklist s={s} from={a} to={b} />;
    }
    case 'growth': return <S.Growth s={s} />;
    case 'verse': return <S.Verse s={s} />;
    case 'outro': return <S.Outro s={s} channel={CHANNEL} />;
  }
};

/** 장면마다 다른 전환 — 같은 것이 이어지면 지루하다 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const transitionFor = (next: Scene, i: number): TransitionPresentation<any> => {
  if (next.kind === 'book') return iris({ width: W, height: H });
  if (next.kind === 'chapter') return clockWipe({ width: W, height: H });
  if (next.kind === 'point') return i % 2 ? slide({ direction: 'from-right' }) : wipe({ direction: 'from-left' });
  if (next.kind === 'title') return fade();
  const cycle = [slide({ direction: 'from-bottom' }), flip({ direction: 'from-right' }), wipe({ direction: 'from-top-left' }), fade(), slide({ direction: 'from-left' })];
  return cycle[i % cycle.length];
};

/** 위쪽 진행 띠: 지금 몇 부인지와 전체 진행 */
const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const i = START.reduce((k, st, j) => (f >= st ? j : k), 0);
  const part = SCENES[i].part;
  const show = part > 0 && SCENES[i].kind !== 'chapter' && SCENES[i].kind !== 'book' && SCENES[i].kind !== 'outro';
  const o = interpolate(f, [START[i], START[i] + 15], [0, 1], cl) * (show ? 1 : 0);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 0, height: 6, width: `${(f / TOTAL) * 100}%`, background: `linear-gradient(90deg, ${K.ai}, ${K.warm})` }} />
      <div style={{ position: 'absolute', left: 60, top: 34, fontFamily, fontSize: 24, fontWeight: 700, color: K.soft, letterSpacing: 2, opacity: o }}>{PARTS[part]}</div>
      <div style={{ position: 'absolute', right: 60, top: 34, fontFamily, fontSize: 24, fontWeight: 700, color: K.soft, opacity: o }}>AI에게 물었다</div>
    </>
  );
};

/** 말하는 동안(0~1) — 배경음악을 줄인다 */
const speaking = (f: number) => {
  let v = 0;
  SCENES.forEach((s, i) => {
    if (!NARRATION.files[i]) return;
    const [a, b] = speechSpan(i).map((x) => x + START[i]);
    v = Math.max(v, interpolate(f, [a - 12, a, b, b + 18], [0, 1, 1, 0], cl));
  });
  return v;
};

export const AIFaith: React.FC<{ subtitles?: boolean }> = ({ subtitles = true }) => (
  <AbsoluteFill style={{ backgroundColor: K.bg0 }}>
    <TransitionSeries>
      {SCENES.flatMap((s, i) => {
        const [a, b] = speechSpan(i);
        const seq = (
          <TransitionSeries.Sequence key={s.id} durationInFrames={DUR[i]}>
            {body(s, i)}
            {subtitles && <Subtitle say={s.say} from={a} to={b} />}
          </TransitionSeries.Sequence>
        );
        return i + 1 < SCENES.length
          ? [seq, <TransitionSeries.Transition key={`${s.id}-t`} presentation={transitionFor(SCENES[i + 1], i)} timing={linearTiming({ durationInFrames: TRANS })} />]
          : [seq];
      })}
    </TransitionSeries>
    <Hud />
    {/* 소리: 배경음악(있으면) · 효과음 · 녹음 */}
    {NARRATION.music && (
      <Audio src={staticFile(NARRATION.music)} loop volume={(f) => 0.3 * (1 - 0.65 * speaking(f)) * interpolate(f, [0, 30, TOTAL - 90, TOTAL - 5], [0, 1, 1, 0], cl)} />
    )}
    <Audio src={staticFile('aifaith.wav')} volume={(f) => 1 - 0.4 * speaking(f)} />
    {SCENES.map((s, i) =>
      NARRATION.files[i] ? (
        <Sequence key={`n${s.id}`} from={START[i] + LEAD} durationInFrames={Math.ceil(NARRATION.seconds[i]! * 30) + 6}>
          <Audio src={staticFile(NARRATION.files[i]!)} />
        </Sequence>
      ) : null,
    )}
  </AbsoluteFill>
);
export { TOTAL as AIFAITH_TOTAL };

import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { Background } from '../components/parts';
import type { Backdrop } from './aiScenes';
import { C, CHANNEL, fontFamily } from '../theme';
import { NARRATION, NARR_CLIPS, CHART_END, EVT, FLOOD_YEAR, GROW, MAX_YEAR, PEOPLE, SEG_START, TITLE, TOTAL, segLen, type Person } from './data';

const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const ease = Easing.bezier(0.33, 0, 0.2, 1);

// 차트 배치
const X0 = 330;
const W = 1480;
const Y0 = 200;
const ROW = 62;
const BAR = 24;
const x = (year: number) => X0 + (year / MAX_YEAR) * W;
const rowY = (i: number) => Y0 + i * ROW;

const COLOR = {
  base: '#CDB9A5',
  enoch: '#F2CC8F',
  methuselah: '#E8915F',
  noah: '#6FA8DC',
  flood: '#4A8FD8',
};
const colorOf = (p: Person) => (p.special ? COLOR[p.special] : COLOR.base);

/** 지금 초점이 가 있는 사람(특별한 세 사람 구간에서만 나머지를 흐린다) */
const focusAt = (frame: number): number | null => {
  for (let i = PEOPLE.length - 1; i >= 0; i--) {
    if (frame >= SEG_START[i]) {
      return PEOPLE[i].special && frame < SEG_START[i] + segLen(PEOPLE[i]) ? i : null;
    }
  }
  return null;
};

const Row: React.FC<{ i: number; dim: number; focus: boolean }> = ({ i, dim, focus }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = PEOPLE[i];
  const s = SEG_START[i];
  const grow = interpolate(frame, [s + 8, s + 8 + GROW(p)], [0, 1], { ...cl, easing: ease });
  const appear = spring({ frame: frame - s, fps, config: { damping: 200 } });
  const end = p.birth + p.life * grow;
  const color = colorOf(p);
  const y = rowY(i);
  const ageShown = Math.round(p.life * grow);
  const enochLift = p.special === 'enoch' ? interpolate(frame, [EVT.enochRise, EVT.enochRise + 60], [0, 1], cl) : 0;

  if (frame < s) return null;
  return (
    <div style={{ opacity: appear * dim }}>
      {/* 이름 */}
      <div
        style={{
          position: 'absolute', left: 0, width: X0 - 28, top: y - 6, textAlign: 'right',
          fontSize: focus ? 40 : 32, fontWeight: p.special ? 900 : 700,
          color: p.special ? color : C.ink, transform: `translateX(${(1 - appear) * -30}px)`,
        }}
      >
        {p.name}
      </div>
      {/* 생애 막대 */}
      <div
        style={{
          position: 'absolute', left: x(p.birth), top: y, height: BAR,
          width: Math.max(2, x(end) - x(p.birth)), borderRadius: BAR / 2,
          background: p.special === 'enoch'
            ? `linear-gradient(90deg, ${color}, ${color} ${100 - enochLift * 40}%, #FFFFFF)`
            : color,
          boxShadow: focus ? `0 0 ${24 + 16 * Math.sin(frame / 8)}px ${color}AA` : 'none',
        }}
      />
      {/* 나이 숫자 */}
      <div
        style={{
          position: 'absolute', left: x(end) + 14, top: y - 8, fontSize: focus ? 34 : 26,
          fontWeight: 700, color: p.special ? color : C.inkSoft, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap',
        }}
      >
        {ageShown}세{p.special === 'enoch' && enochLift > 0.3 ? ' · 데려가심' : ''}
      </div>
    </div>
  );
};

/** 아버지 막대의 낳은 해 → 아들 줄로 내려오는 연결선 */
const Link: React.FC<{ i: number; dim: number }> = ({ i, dim }) => {
  const frame = useCurrentFrame();
  if (i === 0) return null;
  const s = SEG_START[i];
  const t = interpolate(frame, [s, s + 14], [0, 1], cl);
  if (t === 0) return null;
  const px = x(PEOPLE[i].birth);
  const top = rowY(i - 1) + BAR;
  const h = (ROW - BAR) * t;
  return (
    <div style={{ opacity: dim }}>
      <div style={{ position: 'absolute', left: px - 6, top: rowY(i - 1) + BAR / 2 - 6, width: 12, height: 12, borderRadius: 6, background: C.ink, opacity: t }} />
      <div style={{ position: 'absolute', left: px - 1, top, width: 2, height: h, background: 'rgba(246,237,228,0.45)' }} />
    </div>
  );
};

/** 에녹: 막대 끝에서 빛이 위로 올라간다 */
const EnochLight: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame - EVT.enochRise;
  if (t < 0 || frame > SEG_START[7] + 30) return null;
  const p = PEOPLE[6];
  const ex = x(p.birth + p.life);
  const ey = rowY(6) + BAR / 2;
  const fadeAll = interpolate(frame, [SEG_START[7], SEG_START[7] + 30], [1, 0], cl);
  const beam = interpolate(t, [0, 30, 120], [0, 1, 0.5], cl);
  return (
    <div style={{ opacity: fadeAll }}>
      <div
        style={{
          position: 'absolute', left: ex - 40, top: 0, width: 80, height: ey,
          background: `linear-gradient(0deg, ${COLOR.enoch}CC, transparent)`, opacity: beam * 0.55, filter: 'blur(14px)',
        }}
      />
      {Array.from({ length: 16 }, (_, k) => {
        const delay = k * 6;
        const life = interpolate(t - delay, [0, 90], [0, 1], cl);
        if (life <= 0 || life >= 1) return null;
        const dx = Math.sin(k * 2.3 + t / 12) * 26;
        return (
          <div
            key={k}
            style={{
              position: 'absolute', left: ex + dx - 5, top: ey - life * (ey - 40), width: 10, height: 10, borderRadius: 5,
              background: '#FFF6DE', opacity: 1 - life, boxShadow: `0 0 16px ${COLOR.enoch}`,
            }}
          />
        );
      })}
    </div>
  );
};

/** 홍수: 므두셀라 구간 끝에 점선으로 예고, 노아 구간에서 물이 차오른다 */
const Flood: React.FC<{ dim: number }> = ({ dim }) => {
  const frame = useCurrentFrame();
  const pre = interpolate(frame, [EVT.floodPreview, EVT.floodPreview + 20], [0, 1], cl);
  if (pre === 0) return null;
  const real = interpolate(frame, [EVT.flood, EVT.flood + 40], [0, 1], cl);
  const water = interpolate(frame, [EVT.flood, EVT.flood + 90], [0, 1], { ...cl, easing: ease });
  const fx = x(FLOOD_YEAR);
  const chartBottom = rowY(PEOPLE.length - 1) + BAR + 18;
  const waterH = water * (chartBottom - Y0 + 10) * 0.42;
  const wave = (k: number) => Math.sin(frame / 10 + k) * 8;
  return (
    <div style={{ opacity: Math.max(dim, real) }}>
      <div
        style={{
          position: 'absolute', left: fx - 1.5, top: Y0 - 50, width: 3, height: chartBottom - Y0 + 50,
          background: real > 0 ? COLOR.flood : 'transparent',
          borderLeft: real > 0 ? 'none' : `3px dashed ${COLOR.flood}`, opacity: pre,
        }}
      />
      <div style={{ position: 'absolute', left: fx + 12, top: Y0 - 60, fontSize: 28, fontWeight: 700, color: COLOR.flood, opacity: pre, whiteSpace: 'nowrap' }}>
        홍수 · 창조 후 {FLOOD_YEAR}년
      </div>
      {water > 0 && (
        <div
          style={{
            position: 'absolute', left: X0, width: W + 40, top: chartBottom - waterH, height: waterH,
            background: `linear-gradient(180deg, ${COLOR.flood}88, ${COLOR.flood}22)`,
            clipPath: `polygon(0% ${12 + wave(0)}px, 20% ${12 + wave(1)}px, 40% ${12 + wave(2)}px, 60% ${12 + wave(3)}px, 80% ${12 + wave(4)}px, 100% ${12 + wave(5)}px, 100% 100%, 0% 100%)`,
          }}
        />
      )}
    </div>
  );
};

const Caption: React.FC = () => {
  const frame = useCurrentFrame();
  let i = -1;
  for (let k = 0; k < PEOPLE.length; k++) if (frame >= SEG_START[k]) i = k;
  if (i < 0 || frame >= CHART_END) return null;
  const p = PEOPLE[i];
  const local = frame - SEG_START[i];
  const inP = interpolate(local, [4, 18], [0, 1], cl);
  const outP = interpolate(local, [segLen(p) - 10, segLen(p)], [1, 0], cl);
  const subIn = interpolate(local, [p.special ? 60 : 24, (p.special ? 60 : 24) + 16], [0, 1], cl);
  const color = p.special ? colorOf(p) : C.ink;
  return (
    <div style={{ position: 'absolute', left: X0, right: 110, top: 880, opacity: inP * outP }}>
      <div style={{ fontSize: p.special ? 46 : 40, fontWeight: 900, color, transform: `translateY(${(1 - inP) * 20}px)` }}>
        <span style={{ marginRight: 18 }}>{p.name}</span>
        <span style={{ fontWeight: 700, color: C.ink }}>{p.caption}</span>
      </div>
      {p.sub && <div style={{ marginTop: 12, fontSize: 30, color: C.inkSoft, opacity: subIn }}>{p.sub}</div>}
    </div>
  );
};

const Axis: React.FC<{ show: number }> = ({ show }) => {
  const y = rowY(PEOPLE.length - 1) + BAR + 26;
  return (
    <div style={{ opacity: show * 0.8 }}>
      {[0, 500, 1000, 1500, 2000].map((yr) => (
        <React.Fragment key={yr}>
          <div style={{ position: 'absolute', left: x(yr), top: Y0 - 14, width: 1, height: y - Y0 + 4, background: 'rgba(246,237,228,0.07)' }} />
          <div style={{ position: 'absolute', left: x(yr) - 60, width: 120, top: y, textAlign: 'center', fontSize: 22, color: C.inkSoft }}>{yr}</div>
        </React.Fragment>
      ))}
      <div style={{ position: 'absolute', left: X0 + W - 300, width: 300, top: y + 30, textAlign: 'right', fontSize: 20, color: C.inkSoft }}>
        창조 후 연수(본문 숫자를 더한 계산)
      </div>
    </div>
  );
};

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 200 } });
  const b = spring({ frame: frame - 18, fps, config: { damping: 200 } });
  const out = interpolate(frame, [TITLE - 24, TITLE], [1, 0], cl);
  if (frame > TITLE) return null;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: out }}>
      <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 8, color: C.accent, opacity: a }}>창세기 5장</div>
      <div style={{ fontSize: 150, fontWeight: 900, marginTop: 10, opacity: a, transform: `scale(${0.92 + 0.08 * a})` }}>아담의 계보</div>
      <div style={{ fontSize: 40, color: C.inkSoft, marginTop: 24, opacity: b }}>열 세대 · 홍수까지 {FLOOD_YEAR.toLocaleString()}년</div>
    </AbsoluteFill>
  );
};

/** 마지막: 세 사람 카드 */
const Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < CHART_END) return null;
  const cards = [
    { name: '에녹', color: COLOR.enoch, key: '동행', line1: '365년', line2: '하나님과 동행하다가\n죽음을 보지 않고 데려가심' },
    { name: '므두셀라', color: COLOR.methuselah, key: '인내', line1: '969년', line2: '가장 긴 생애\n그가 죽은 해에 홍수' },
    { name: '노아', color: COLOR.noah, key: '구원', line1: '안위', line2: '심판의 물 위에\n방주로 새 시작' },
  ];
  const resolve = spring({ frame: frame - EVT.resolve, fps, config: { damping: 200 } });
  const out = interpolate(frame, [TOTAL - 24, TOTAL], [1, 0], cl);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: out }}>
      <div style={{ display: 'flex', gap: 48 }}>
        {cards.map((c, k) => {
          const p = spring({ frame: frame - EVT.cards[k], fps, config: { damping: 18, mass: 0.8 } });
          return (
            <div
              key={c.name}
              style={{
                width: 470, padding: '44px 40px', borderRadius: 32, background: 'rgba(22,17,14,0.94)',
                border: `3px solid ${c.color}`, boxShadow: `0 0 60px ${c.color}44`,
                opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 80}px)`,
              }}
            >
              <div style={{ fontSize: 34, fontWeight: 700, color: c.color }}>{c.key}</div>
              <div style={{ fontSize: 86, fontWeight: 900, marginTop: 6 }}>{c.name}</div>
              <div style={{ fontSize: 50, fontWeight: 900, color: c.color, marginTop: 10 }}>{c.line1}</div>
              <div style={{ fontSize: 32, color: C.inkSoft, marginTop: 18, whiteSpace: 'pre-line', lineHeight: 1.45 }}>{c.line2}</div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 70, fontSize: 46, fontWeight: 900, opacity: resolve, letterSpacing: 4 }}>
        동행 → 인내 → 구원
      </div>
      <div style={{ marginTop: 26, fontSize: 32, fontWeight: 700, letterSpacing: 6, color: C.accent, opacity: resolve }}>{CHANNEL}</div>
    </AbsoluteFill>
  );
};

/** AI 장면판 배경: 장면을 겹쳐 바꾸고 천천히 당기고, 막대가 읽히도록 어둡게 덮는다 */
const SceneBackdrop: React.FC<{ scenes: Backdrop[]; frame: number }> = ({ scenes, frame }) => {
  const FADE = 30;
  return (
    <AbsoluteFill style={{ backgroundColor: '#0d0a08' }}>
      {scenes.map((s, i) => {
        const end = i + 1 < scenes.length ? scenes[i + 1].at : 1e9;
        if (frame < s.at - FADE || frame > end + FADE) return null;
        const opacity = interpolate(frame, [s.at - FADE, s.at, end, end + FADE], [i === 0 ? 1 : 0, 1, 1, 0], cl);
        const p = interpolate(frame, [s.at - FADE, Math.min(end, s.at + 600) + FADE], [0, 1], cl);
        return (
          <AbsoluteFill key={s.file} style={{ opacity }}>
            <Img
              src={staticFile(`ai/${s.file}`)}
              style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s.zoom[0] + (s.zoom[1] - s.zoom[0]) * p})`, transformOrigin: s.origin }}
            />
          </AbsoluteFill>
        );
      })}
      {/* 왼쪽(이름·막대)은 더 어둡게, 가장자리도 어둡게 */}
      <AbsoluteFill style={{ background: 'linear-gradient(90deg, rgba(13,10,8,0.86) 0%, rgba(13,10,8,0.62) 45%, rgba(13,10,8,0.5) 100%)' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.6) 100%)' }} />
    </AbsoluteFill>
  );
};

/** 녹음(장면별 파일) + 배경음악. 말하는 동안 음악과 효과음을 줄인다 */
const MUSIC_VOL = 0.32;
const speaking = (f: number) => {
  // 말 앞뒤 12프레임은 부드럽게 줄이고 올린다
  let v = 0;
  for (const c of NARR_CLIPS) v = Math.max(v, interpolate(f, [c.from - 12, c.from, c.from + c.frames, c.from + c.frames + 18], [0, 1, 1, 0], cl));
  return v;
};
const Soundtrack: React.FC = () => (
  <>
    <Audio src={staticFile('genesis5.wav')} volume={(f) => 1 - 0.45 * speaking(f)} />
    {NARRATION.music && (
      <Audio
        src={staticFile(NARRATION.music)}
        loop
        volume={(f) => MUSIC_VOL * (1 - 0.65 * speaking(f)) * interpolate(f, [0, 30, TOTAL - 75, TOTAL - 5], [0, 1, 1, 0], cl)}
      />
    )}
    {NARR_CLIPS.map((c) => (
      <Sequence key={c.file} from={c.from} durationInFrames={c.frames + 6}>
        <Audio src={staticFile(c.file)} />
      </Sequence>
    ))}
  </>
);

export const Genesis5: React.FC<{ backdrop?: Backdrop[] }> = ({ backdrop }) => {
  const frame = useCurrentFrame();
  const focus = focusAt(frame);
  const chartIn = interpolate(frame, [TITLE - 10, TITLE + 10], [0, 1], cl);
  const chartOut = interpolate(frame, [CHART_END, CHART_END + 30], [1, 0], cl);
  const year = (() => {
    // 화면 위 「창조 후 N년」: 지금 자라는 막대의 끝
    for (let i = PEOPLE.length - 1; i >= 0; i--) {
      if (frame >= SEG_START[i]) {
        const p = PEOPLE[i];
        const g = interpolate(frame, [SEG_START[i] + 8, SEG_START[i] + 8 + GROW(p)], [0, 1], { ...cl, easing: ease });
        return Math.round(p.birth + p.life * g);
      }
    }
    return 0;
  })();

  return (
    <AbsoluteFill>
      {backdrop ? <SceneBackdrop scenes={backdrop} frame={frame} /> : <Background />}
      <Soundtrack />
      <AbsoluteFill style={{ fontFamily, color: C.ink }}>
        <Title />
        <div style={{ position: 'absolute', inset: 0, opacity: chartIn * chartOut }}>
          <div style={{ position: 'absolute', left: 110, top: 70, fontSize: 34, fontWeight: 900 }}>
            창세기 5장 <span style={{ color: C.accent }}>· 아담의 계보</span>
          </div>
          <div style={{ position: 'absolute', right: 110, top: 64, fontSize: 40, fontWeight: 900, fontVariantNumeric: 'tabular-nums' }}>
            <span style={{ fontSize: 28, color: C.inkSoft, fontWeight: 700, marginRight: 14 }}>창조 후</span>
            {year.toLocaleString()}년
          </div>
          <Axis show={chartIn} />
          <Flood dim={focus === null ? 1 : focus === 7 || focus === 9 ? 1 : 0.3} />
          {PEOPLE.map((_, i) => {
            const dim = focus === null || focus === i ? 1 : 0.3;
            return (
              <React.Fragment key={i}>
                <Link i={i} dim={dim} />
                <Row i={i} dim={dim} focus={focus === i} />
              </React.Fragment>
            );
          })}
          <EnochLight />
          <Caption />
        </div>
        <Finale />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

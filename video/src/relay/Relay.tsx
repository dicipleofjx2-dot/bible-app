import React from 'react';
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { Background } from '../components/parts';
import { C, CHANNEL, fontFamily } from '../theme';
import {
  ADAM, CHAIN, FINALE, FLOOD_YEAR, HOOK_END, JUMPS, METHUSELAH, NOAH, OV1, OV2, PEOPLE, TOTAL, W,
  deathOf, frameOfYear, holderAt, yearAt,
} from './data';

const cl = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
const X0 = 230;
const XW = 780;
const Y0 = 560;
const ROW = 64;
const x = (year: number) => X0 + (year / 2100) * XW;
const rowY = (i: number) => Y0 + i * ROW;
const COLOR: Record<number, string> = { [ADAM]: '#E9B872', [METHUSELAH]: '#E8915F', [NOAH]: '#6FA8DC' };
const ORB = '#FFF3D6';

/** 이야기 공의 위치(프레임만으로 정해진다 — 꼬리도 같은 함수로 그린다) */
const orbAt = (frame: number) => {
  const year = yearAt(frame);
  for (const j of JUMPS) {
    if (frame >= j.f0 && frame < j.f1) {
      const t = Easing.inOut(Easing.cubic)((frame - j.f0) / (j.f1 - j.f0));
      const y = rowY(j.from) + (rowY(j.to) - rowY(j.from)) * t;
      return { x: x(year) + Math.sin(t * Math.PI) * 120, y: y + 13 - Math.sin(t * Math.PI) * 40, jumping: true };
    }
  }
  return { x: x(year), y: rowY(holderAt(frame)) + 13, jumping: false };
};

const Bars: React.FC<{ frame: number; dim: number }> = ({ frame, dim }) => {
  const year = yearAt(frame);
  return (
    <>
      {PEOPLE.map((p, i) => {
        const chain = (CHAIN as readonly number[]).includes(i);
        if (year < p.birth) return null;
        const end = Math.min(year, deathOf(i));
        const h = chain ? 26 : 10;
        const appear = interpolate(frame, [frameOfYear(p.birth), frameOfYear(p.birth) + 10], [0, 1], cl);
        return (
          <div key={p.name} style={{ opacity: appear * (chain ? 1 : 0.35) * dim }}>
            <div style={{ position: 'absolute', left: 0, width: X0 - 20, top: rowY(i) + (chain ? -6 : -14), textAlign: 'right', fontSize: chain ? 38 : 26, fontWeight: chain ? 900 : 700, color: chain ? COLOR[i] : C.ink }}>
              {p.name}
            </div>
            <div style={{ position: 'absolute', left: x(p.birth), top: rowY(i) + (26 - h) / 2, height: h, width: Math.max(2, x(end) - x(p.birth)), borderRadius: h / 2, background: chain ? COLOR[i] : '#CDB9A5' }} />
            {chain && end >= deathOf(i) && (
              <div style={{ position: 'absolute', left: x(end) + 10, top: rowY(i) - 4, fontSize: 26, fontWeight: 700, color: COLOR[i] }}>{p.life}세</div>
            )}
          </div>
        );
      })}
    </>
  );
};

const Band: React.FC<{ frame: number; ov: [number, number]; a: number; b: number; dim: number; below?: boolean }> = ({ frame, ov, a, b, dim, below }) => {
  const f0 = frameOfYear(ov[0]);
  const p = interpolate(frame, [f0, f0 + 18], [0, 1], cl);
  if (p <= 0) return null;
  const grow = Math.min(yearAt(frame), ov[1]);
  const left = x(ov[0]);
  const top = rowY(a) - 18;
  const height = rowY(b) + 26 + 18 - top;
  const done = yearAt(frame) >= ov[1];
  return (
    <div style={{ opacity: p * dim }}>
      <div style={{ position: 'absolute', left, top, height, width: Math.max(2, x(grow) - left), background: 'rgba(255,243,214,0.10)', border: '2px dashed rgba(255,243,214,0.55)', borderRadius: 12 }} />
      <div style={{ position: 'absolute', left: (left + x(ov[1])) / 2 - 150, width: 300, top: below ? top + height + 8 : top - 52, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 34, fontWeight: 900, color: ORB, opacity: done ? 1 : 0.6 }}>
        함께 {Math.round(grow - ov[0])}년
      </div>
    </div>
  );
};

const Orb: React.FC<{ frame: number; dim: number }> = ({ frame, dim }) => {
  if (frame < HOOK_END) return null;
  const trail = Array.from({ length: 12 }, (_, k) => orbAt(Math.max(HOOK_END, frame - k * 1.5)));
  const pulse = 1 + 0.12 * Math.sin(frame / 4);
  const o = trail[0];
  return (
    <div style={{ opacity: dim }}>
      {trail.slice(1).map((t, k) => (
        <div key={k} style={{ position: 'absolute', left: t.x - 10, top: t.y - 10, width: 20, height: 20, borderRadius: 10, background: ORB, opacity: 0.3 * (1 - k / 11) }} />
      ))}
      <div style={{ position: 'absolute', left: o.x - 22 * pulse, top: o.y - 22 * pulse, width: 44 * pulse, height: 44 * pulse, borderRadius: '50%', background: ORB, boxShadow: `0 0 40px 14px rgba(255,220,150,0.55)` }} />
      <div style={{ position: 'absolute', left: o.x - 80, width: 160, top: o.y - 76, textAlign: 'center', fontSize: 22, fontWeight: 700, color: ORB, opacity: o.jumping ? 1 : interpolate(frame, [HOOK_END, HOOK_END + 10, HOOK_END + 70, HOOK_END + 85], [0, 1, 1, 0], cl) }}>창조 이야기</div>
    </div>
  );
};

const CAPS: { f0: number; f1: number; big: string; small?: string }[] = [
  { f0: HOOK_END, f1: frameOfYear(687), big: '아담 — 하나님이 지으신 첫 사람', small: '창조를 직접 본 사람의 이야기가 시작된다' },
  { f0: frameOfYear(687), f1: JUMPS[0].f0, big: '창조 후 687년, 므두셀라가 태어나다', small: '아담은 아직 살아 있다' },
  { f0: JUMPS[0].f0, f1: JUMPS[0].f1 + 40, big: `아담 → 므두셀라`, small: `둘은 ${OV1[1] - OV1[0]}년을 함께 살았다 (창조 후 ${OV1[0]}~${OV1[1]}년)` },
  { f0: JUMPS[0].f1 + 40, f1: JUMPS[1].f0, big: '창조 후 1056년, 노아가 태어나다', small: '므두셀라는 할아버지다' },
  { f0: JUMPS[1].f0, f1: JUMPS[1].f1 + 40, big: '므두셀라 → 노아', small: `둘은 ${OV2[1] - OV2[0]}년을 함께 살았다 (창조 후 ${OV2[0]}~${OV2[1]}년)` },
  { f0: JUMPS[1].f1 + 40, f1: frameOfYear(FLOOD_YEAR) + 10, big: '노아가 이야기를 품고', small: '아담이 본 것을 들은 사람에게서 들었다' },
  { f0: frameOfYear(FLOOD_YEAR) + 10, f1: FINALE, big: `${FLOOD_YEAR}년 — 므두셀라가 죽은 해, 홍수`, small: '노아는 그 이야기를 홍수 너머로 가져갔다' },
];

const Caption: React.FC<{ frame: number }> = ({ frame }) => {
  const c = CAPS.find((k) => frame >= k.f0 && frame < k.f1);
  if (!c) return null;
  const p = interpolate(frame, [c.f0, c.f0 + 12, c.f1 - 8, c.f1], [0, 1, 1, 0], cl);
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 1330, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ fontSize: 60, fontWeight: 900, lineHeight: 1.25 }}>{c.big}</div>
      {c.small && <div style={{ fontSize: 38, color: C.inkSoft, marginTop: 20, lineHeight: 1.4 }}>{c.small}</div>}
    </div>
  );
};

const Hook: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 14 } });
  const out = interpolate(frame, [HOOK_END - 12, HOOK_END], [1, 0], cl);
  if (frame >= HOOK_END) return null;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80, textAlign: 'center', opacity: out }}>
      <div style={{ fontSize: 44, color: C.accent, fontWeight: 700, opacity: a }}>창세기 5장</div>
      <div style={{ fontSize: 88, fontWeight: 900, lineHeight: 1.25, marginTop: 20, transform: `scale(${0.85 + 0.15 * a})` }}>
        아담이 본 창조 이야기,
        <br />
        노아에게 닿기까지
        <br />몇 사람이 필요했을까?
      </div>
    </AbsoluteFill>
  );
};

const Finale: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();
  if (frame < FINALE) return null;
  const names = [ADAM, METHUSELAH, NOAH];
  const out = interpolate(frame, [TOTAL - 20, TOTAL], [1, 0], cl);
  const tail = spring({ frame: frame - (FINALE + 120), fps, config: { damping: 200 } });
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: out }}>
      {names.map((i, k) => {
        const p = spring({ frame: frame - (FINALE + k * 25), fps, config: { damping: 15 } });
        return (
          <React.Fragment key={i}>
            {k > 0 && (
              <div style={{ fontSize: 34, color: C.inkSoft, margin: '18px 0', opacity: p }}>
                ↓ 함께 {k === 1 ? OV1[1] - OV1[0] : OV2[1] - OV2[0]}년
              </div>
            )}
            <div style={{ fontSize: 120, fontWeight: 900, color: COLOR[i], opacity: Math.min(1, p), transform: `scale(${0.7 + 0.3 * p})` }}>{PEOPLE[i].name}</div>
          </React.Fragment>
        );
      })}
      <div style={{ marginTop: 70, textAlign: 'center', opacity: tail }}>
        <div style={{ fontSize: 64, fontWeight: 900 }}>단 두 번 건넸다</div>
        <div style={{ fontSize: 32, color: C.inkSoft, marginTop: 24 }}>창세기 5장의 숫자를 더한 계산 · {CHANNEL}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Relay: React.FC = () => {
  const frame = useCurrentFrame();
  const year = yearAt(frame);
  const chartIn = interpolate(frame, [HOOK_END - 6, HOOK_END + 12], [0, 1], cl);
  const chartOut = interpolate(frame, [FINALE - 10, FINALE + 15], [1, 0], cl);
  const dim = chartIn * chartOut;
  const floodP = interpolate(frame, [frameOfYear(FLOOD_YEAR), frameOfYear(FLOOD_YEAR) + 15], [0, 1], cl);
  const catchFlash = Math.max(0, ...JUMPS.map((j) => interpolate(frame, [j.f1 - 2, j.f1 + 14], [1, 0], cl) * (frame >= j.f1 - 2 ? 1 : 0)));

  return (
    <AbsoluteFill>
      <Background />
      <Audio src={staticFile('relay.wav')} />
      <AbsoluteFill style={{ fontFamily, color: C.ink }}>
        <Hook frame={frame} />
        <div style={{ position: 'absolute', inset: 0, opacity: dim }}>
          <div style={{ position: 'absolute', left: 0, width: W, top: 150, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
            <div style={{ fontSize: 34, color: C.inkSoft, fontWeight: 700 }}>창조 후</div>
            <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1.1 }}>{Math.round(year).toLocaleString()}년</div>
          </div>
          <div style={{ position: 'absolute', left: 0, width: W, top: 380, textAlign: 'center', fontSize: 34, fontWeight: 700, color: C.accent }}>창세기 5장 · 증언 릴레이</div>
          {[0, 500, 1000, 1500, 2000].map((yr) => (
            <div key={yr} style={{ position: 'absolute', left: x(yr) - 40, width: 80, top: rowY(9) + 110, textAlign: 'center', fontSize: 22, color: C.inkSoft }}>{yr}</div>
          ))}
          {floodP > 0 && (
            <>
              <div style={{ position: 'absolute', left: x(FLOOD_YEAR) - 1.5, top: Y0 - 40, width: 3, height: rowY(9) + 100 - Y0, background: '#4A8FD8', opacity: floodP }} />
              <div style={{ position: 'absolute', left: x(FLOOD_YEAR) - 60, width: 120, top: Y0 - 80, textAlign: 'center', fontSize: 26, fontWeight: 700, color: '#4A8FD8', opacity: floodP }}>홍수</div>
            </>
          )}
          <Band frame={frame} ov={OV1} a={ADAM} b={METHUSELAH} dim={1} />
          <Band frame={frame} ov={OV2} a={METHUSELAH} b={NOAH} dim={1} below />
          <Bars frame={frame} dim={1} />
          <Orb frame={frame} dim={1} />
          {catchFlash > 0 && <AbsoluteFill style={{ background: 'rgba(255,243,214,0.18)', opacity: catchFlash }} />}
          <Caption frame={frame} />
        </div>
        <Finale frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};


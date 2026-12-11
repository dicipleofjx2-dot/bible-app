// 「AI에게 물었다」 녹음 대본을 사람이 읽는 목록(NARRATION-aifaith.md)으로 뽑는다. 출처는 script.ts 하나.
import { writeFileSync } from 'node:fs';
import { PARTS, SCENES } from '../src/aifaith/script.ts';

const lines = [
  '# AI에게 물었다 — AI 시대, 신앙전수 · 녹음 대본',
  '',
  '파일: 장면마다 하나씩 `video/public/narration/aifaith/01.m4a` …  (mp3·wav 도 된다). 말이 없는 장면은 녹음하지 않는다.',
  '배경음악: `video/public/music/aifaith.mp3`. 넣은 뒤 `npm run aifaith` — 녹음 길이만큼 장면이 늘어나고 음악은 말할 때 작아진다.',
  '',
];
let part = -1;
SCENES.forEach((s, i) => {
  if (s.part !== part) {
    part = s.part;
    lines.push(`## ${PARTS[part] || '여는 장면'}`, '');
  }
  const no = String(i + 1).padStart(2, '0');
  lines.push(`**${no} · ${s.id}**${s.say ? '' : ' — (말 없음, 녹음하지 않음)'}`);
  if (s.say) lines.push(s.say);
  if (s.kind === 'point' || s.kind === 'verse') lines.push(`> 화면 말씀: ${s.verse} (${s.ref})`);
  if (s.kind === 'chat') lines.push(`> 화면 대화: 「${s.q}」 → AI 「${s.a}」`);
  lines.push('');
});
writeFileSync('NARRATION-aifaith.md', lines.join('\n'));
console.log('✓ NARRATION-aifaith.md');

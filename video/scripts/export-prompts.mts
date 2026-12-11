// 장면 프롬프트를 사람이 읽는 목록(PROMPTS.md)으로 뽑는다.
// API 없이 Gemini 앱 등에서 직접 그린 뒤, 같은 파일 이름으로 public/ai/ 에 넣으면 영상이 그 그림을 쓴다.
import { writeFileSync } from 'node:fs';
import { AI_SCENES } from '../src/floodArt/aiScenes.ts';
import { G5_SCENES } from '../src/genesis5/aiScenes.ts';
import { ARK_DESC, STYLE } from './lib/aiStyle.mts';

const block = (title: string, list: { file: string; prompt: string }[], extra: string, arkFallback = '') =>
  [`## ${title}`, '', ...list.flatMap((s, i) => [`### ${i + 1}. \`${s.file}\``, '', '```', `${s.prompt} ${extra || (/\bark\b/i.test(s.prompt) ? arkFallback : '')} ${STYLE}`.trim(), '```', ''])].join('\n');

const md = [
  '# AI 장면 프롬프트',
  '',
  '그림을 직접 만들 때: 프롬프트를 그대로 붙여 넣고, **가로 16:9** 로 만든 뒤 **같은 파일 이름**(png)으로 `video/public/ai/` 에 넣는다.',
  '그다음 `npx tsx scripts/render-comp.mts <FloodAI|Genesis5AI>` 로 렌더한다(이미 있는 파일은 API 로 다시 만들지 않는다).',
  '',
  block('노아 홍수 370일 (FloodAI)', AI_SCENES, ARK_DESC),
  block('창세기 5장 아담의 계보 (Genesis5AI)', G5_SCENES, '', ARK_DESC),
].join('\n');
writeFileSync('PROMPTS.md', md);
console.log('✓ PROMPTS.md');

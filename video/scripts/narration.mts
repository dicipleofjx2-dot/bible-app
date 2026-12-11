// 녹음 길이를 재서 src/<영상>/narration.json 에 적는다. 영상 시간표가 이 값으로 늘어난다.
// 녹음: public/narration/<영상>/01.(m4a|mp3|wav) …   ·   배경음악: public/music/<영상>.(mp3|m4a|wav)
// 사용: npx tsx scripts/narration.mts [genesis5|aifaith]   (기본 genesis5)
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';

const EXTS = ['m4a', 'mp3', 'wav', 'aac', 'ogg'];
const find = (base: string) => EXTS.map((e) => `${base}.${e}`).find((f) => existsSync(`public/${f}`)) ?? null;
const seconds = (file: string) =>
  Number(execFileSync('npx', ['remotion', 'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `public/${file}`], { encoding: 'utf8' }).trim());

const name = process.argv[2] ?? 'genesis5';
const COUNT: Record<string, number> = { genesis5: 12, aifaith: (await import('../src/aifaith/script.ts')).SCENES.length };
const files = Array.from({ length: COUNT[name] }, (_, i) => find(`narration/${name}/${String(i + 1).padStart(2, '0')}`));
const out = {
  seconds: files.map((f) => (f ? Math.round(seconds(f) * 100) / 100 : null)),
  files,
  music: find(`music/${name}`),
};
writeFileSync(`src/${name}/narration.json`, JSON.stringify(out, null, 2) + '\n');
files.forEach((f, i) => console.log(`${String(i + 1).padStart(2, '0')}  ${f ? `${out.seconds[i]}초  ${f}` : '— (녹음 없음, 기본 길이)'}`));
console.log(`음악  ${out.music ?? '— (없음)'}`);

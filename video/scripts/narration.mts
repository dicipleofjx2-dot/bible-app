// 녹음 길이를 재서 src/genesis5/narration.json 에 적는다. 영상 시간표(data.ts)가 이 값으로 늘어난다.
// 녹음: public/narration/genesis5/01.(m4a|mp3|wav) … 12   ·   배경음악: public/music/genesis5.(mp3|m4a|wav)
// 사용: npx tsx scripts/narration.mts
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync } from 'node:fs';

const EXTS = ['m4a', 'mp3', 'wav', 'aac', 'ogg'];
const find = (base: string) => EXTS.map((e) => `${base}.${e}`).find((f) => existsSync(`public/${f}`)) ?? null;
const seconds = (file: string) =>
  Number(execFileSync('npx', ['remotion', 'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `public/${file}`], { encoding: 'utf8' }).trim());

const files = Array.from({ length: 12 }, (_, i) => find(`narration/genesis5/${String(i + 1).padStart(2, '0')}`));
const out = {
  seconds: files.map((f) => (f ? Math.round(seconds(f) * 100) / 100 : null)),
  files,
  music: find('music/genesis5'),
};
writeFileSync('src/genesis5/narration.json', JSON.stringify(out, null, 2) + '\n');
files.forEach((f, i) => console.log(`${String(i + 1).padStart(2, '0')}  ${f ? `${out.seconds[i]}초  ${f}` : '— (녹음 없음, 기본 길이)'}`));
console.log(`음악  ${out.music ?? '— (없음)'}`);

// Design lab: one meta.json per render (time, memory, sizes, runner). Usage: node design/meta.js <outDir> <theme> <passage>
const fs = require('fs'), path = require('path');
const [, , out, theme, passage] = process.argv;
const t = fs.readFileSync(path.join(out, 'time.txt'), 'utf8');
const g = (label) => { const line = t.split('\n').find((l) => l.trim().startsWith(label)); return line ? line.slice(line.lastIndexOf(': ') + 2).trim() : null; };
const s = JSON.parse(fs.readFileSync(path.join(out, 'render_stats.json'), 'utf8'));
const meta = {
  theme, passage, elapsedSec: s.elapsedSec, wall: g('Elapsed (wall clock) time'), maxRssKb: Number(g('Maximum resident set size (kbytes)')),
  cpuPercent: g('Percent of CPU this job got'), fileBytes: s.fileBytes, previewBytes: fs.statSync(path.join(out, 'preview.mp4')).size,
  durationSec: s.fileDurationSec, runner: JSON.parse(fs.readFileSync(path.join(out, 'runner.json'), 'utf8')),
};
fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify(meta, null, 2));
console.log(JSON.stringify(meta));

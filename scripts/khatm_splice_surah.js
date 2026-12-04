// Khatm re-plan inside ONE surah (owner, 2026-12-04: Yasser Al-Dosari from 2:165). Takes the re-built plan (which covers
// only up to the end of that surah: kept prefix + the new reciter's passages) and appends every later surah from the
// current plan unchanged, then renumbers the days. Writes the full plan and the PLAN string for n8n's Pick Reel node.
// Usage: node scripts/khatm_splice_surah.js <current khatm_plan.json> <rebuilt plan.json> <surah> <out plan.json> <out plan_string.txt>
const fs = require('fs');
const [, , curFile, newFile, surahArg, outFile, outStr] = process.argv;
const cur = JSON.parse(fs.readFileSync(curFile, 'utf8'));
const neu = JSON.parse(fs.readFileSync(newFile, 'utf8'));
const S = Number(surahArg);
const head = neu.plan.filter((e) => e.surah <= S);
const tail = cur.plan.filter((e) => e.surah > S);
const plan = [...head, ...tail].map((e, i) => ({ ...e, day: i + 1 }));
const reciterBySurah = { ...cur.reciterBySurah, [S]: neu.reciterBySurah[S] };
const out = { ...cur, _comment: cur._comment + ` Re-planned ${new Date().toISOString().slice(0, 10)}: surah ${S} from ${neu.rules.reciterChange.resume} with reciter ${neu.reciterBySurah[S]} (days 1-${neu.rules.reciterChange.atDay - 1} kept); later surahs unchanged.`,
  rules: { ...cur.rules, reciterChanges: [cur.rules.reciterChange, neu.rules.reciterChange] },
  reciterBySurah, summaryRebuiltSurah: neu.summary, splitAyahs: [...neu.splitAyahs, ...cur.splitAyahs.filter((x) => Number(x.key.split(':')[0]) > S)], plan };
fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
const str = plan.map((e) => [e.surah, e.ayahStart, e.ayahEnd, e.reciterId].concat(e.parts ? [e.wordStart, e.wordEnd, e.part, e.parts] : []).join(',')).join(';');
fs.writeFileSync(outStr, str);
const changed = plan.filter((e) => e.surah === S && e.reciterId === neu.reciterBySurah[S]);
console.log(`plan ${cur.plan.length} -> ${plan.length} Reels; surah ${S} new-reciter part: days ${changed[0].day}-${changed[changed.length - 1].day} (${changed.length} Reels, was ${cur.plan.filter((e) => e.surah === S && e.day >= changed[0].day).length})`);
console.log(changed.map((e) => `${e.day} ${e.surah}:${e.ayahStart}${e.ayahEnd !== e.ayahStart ? '-' + e.ayahEnd : ''}${e.parts ? ' p' + e.part + '/' + e.parts : ''} ${e.estSec}s`).join('\n'));

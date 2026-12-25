// READ-ONLY diagnostic: for every ayah, does the Quran.com API's word list (as shown in the Reels) rebuild the API's own
// verse text, by the same rule as verify_text.js? Prints each ayah that does not, with the code points that differ.
const https = require('https');
const get = (url, n = 4) => new Promise((ok, no) => {
  const retry = (e) => (n > 1 ? setTimeout(() => get(url, n - 1).then(ok, no), 2000) : no(e));
  https.get(url, { headers: { Accept: 'application/json' } }, (r) => {
    const c = []; r.on('data', (d) => c.push(d));
    r.on('end', () => { if (r.statusCode !== 200) return retry(new Error(url + ' -> ' + r.statusCode)); try { ok(JSON.parse(Buffer.concat(c).toString('utf8'))); } catch (e) { retry(e); } });
  }).on('error', retry);
});
const ANN = new RegExp('[' + String.fromCharCode(0x06ED, 0x06E2) + ']', 'g');
const norm = (t) => String(t).replace(/\u06DE/g, '').replace(ANN, '').replace(/\s+/g, ' ').trim().normalize('NFC');
const cps = (s) => [...s].map((c) => c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')).join(' ');
const Q = 'words=true&word_fields=text_uthmani&fields=text_uthmani';
function check(v, tag) {
  const w = v.words.filter((x) => x.char_type_name === 'word').map((x) => norm(x.text_uthmani)).filter(Boolean);
  const a = w.join(' '), b = norm(v.text_uthmani);
  if (a === b) return false;
  const vw = b.split(' ');
  const out = [];
  if (vw.length !== w.length) out.push(`word count: list ${w.length}, verse ${vw.length}`);
  for (let i = 0; i < Math.max(vw.length, w.length) && out.length < 6; i++) if (vw[i] !== w[i]) out.push(`w${i + 1} list[${cps(w[i] || '')}] verse[${cps(vw[i] || '')}]`);
  console.log(`${tag}${v.verse_key}: ${out.join(' | ')}`);
  return true;
}
(async () => {
  for (const k of ['5:52', '5:53', '5:42']) {
    const v = (await get(`https://api.quran.com/api/v4/verses/by_key/${k}?language=en&${Q}`)).verse;
    if (!check(v, 'BY_KEY ')) console.log(`BY_KEY ${k}: match`);
  }
  let n = 0, bad = 0;
  for (let s = 1; s <= 114; s++) for (let p = 1; p;) {
    const r = await get(`https://api.quran.com/api/v4/verses/by_chapter/${s}?language=en&${Q}&per_page=50&page=${p}`);
    for (const v of r.verses) { n++; if (check(v, 'SCAN ')) bad++; }
    p = r.pagination.next_page;
  }
  console.log(`SCANNED ${n} ayahs, ${bad} do not rebuild`);
})().catch((e) => { console.error(e); process.exit(1); });

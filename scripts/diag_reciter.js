// READ-ONLY: lengths of the YouTube Shorts parts whose reciter is replaced, for candidate reciters; and how well
// Al-Ghamdi's (13) ayah times land in real pauses. Numbers only.
const fs = require('fs'); const { execSync } = require('child_process'); const { getJson } = require('./ajmi_audio');
const { plan } = JSON.parse(fs.readFileSync('data/khatm_plan.json', 'utf8'));
const parts = plan.filter((e) => e.reciterId === 5 && !e.parts);
(async () => {
  const cache = {};
  const file = async (r, s) => (cache[r + '/' + s] = cache[r + '/' + s] || (await getJson(`https://api.qurancdn.com/api/qdc/audio/reciters/${r}/audio_files?chapter=${s}&segments=true`)).audio_files[0]);
  for (const r of [13, 9]) {
    const out = {};
    for (const e of parts) {
      const T = (await file(r, e.surah)).verse_timings; const a = T.find((v) => v.verse_key === `${e.surah}:${e.ayahStart}`), b = T.find((v) => v.verse_key === `${e.surah}:${e.ayahEnd}`);
      out[e.day] = +((b.timestamp_to - a.timestamp_from) / 1000).toFixed(1);
    }
    console.log(`OUT LEN ${r} ${JSON.stringify(out)}`);
  }
  const f = await file(13, 5); execSync(`curl -sSL --fail -o /tmp/s5.mp3 "${f.audio_url}"`);
  const o = execSync(`ffmpeg -nostdin -hide_banner -t 1500 -i /tmp/s5.mp3 -af silencedetect=noise=-35dB:d=0.2 -f null - 2>&1`, { encoding: 'utf8', maxBuffer: 1e8 });
  const st = [...o.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]), en = [...o.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  const S = st.map((s, i) => [s, en[i]]).filter((x) => x[1]);
  console.log('OUT first pauses of surah 5: ' + S.slice(0, 6).map((x) => x.map((y) => y.toFixed(2)).join('-')).join(' '));
  for (const v of f.verse_timings.slice(0, 54)) { const t = v.timestamp_to / 1000; const n = S.map((x) => [t >= x[0] && t <= x[1] ? 0 : Math.min(Math.abs(t - x[0]), Math.abs(t - x[1])), x]).sort((p, q) => p[0] - q[0])[0]; console.log(`OUT end ${v.verse_key} ${t.toFixed(2)} off ${n[0].toFixed(2)} pause ${n[1][0].toFixed(2)}-${n[1][1].toFixed(2)} (${(n[1][1] - n[1][0]).toFixed(2)})`); }
})().catch((e) => { console.error(e); process.exit(1); });

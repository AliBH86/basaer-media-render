// READ-ONLY: is a reciter available with complete audio and word timings? Numbers only, nothing uploaded.
const https = require('https');
const get = (url, n = 3) => new Promise((ok, no) => {
  const retry = (e) => (n > 1 ? setTimeout(() => get(url, n - 1).then(ok, no), 1500) : no(e));
  https.get(url, { headers: { Accept: 'application/json', 'User-Agent': 'basaer-media-render' } }, (r) => {
    const c = []; r.on('data', (d) => c.push(d));
    r.on('end', () => { if (r.statusCode !== 200) return retry(new Error(url + ' -> ' + r.statusCode)); try { ok(JSON.parse(Buffer.concat(c).toString('utf8'))); } catch (e) { retry(e); } });
  }).on('error', retry);
});
const head = (url) => new Promise((ok) => { const q = https.request(url, { method: 'HEAD' }, (r) => ok(`${r.statusCode} ${r.headers['content-type']} ${r.headers['content-length']}`)); q.on('error', (e) => ok(String(e))); q.end(); });
const show = async (l, f) => { try { console.log('OUT ' + l + ': ' + await f()); } catch (e) { console.log('OUT ' + l + ' ERROR ' + e.message); } };
(async () => {
  await show('qdc reciters', async () => (await get('https://api.qurancdn.com/api/qdc/audio/reciters?locale=en')).reciters.map((r) => `${r.id}=${r.name}/${r.style && r.style.name}`).join('; '));
  await show('v4 chapter_reciters', async () => (await get('https://api.quran.com/api/v4/resources/chapter_reciters?language=en')).reciters.map((r) => `${r.id}=${r.name}`).join('; '));
  await show('v4 recitations', async () => (await get('https://api.quran.com/api/v4/resources/recitations?language=en')).recitations.map((r) => `${r.id}=${r.reciter_name}/${r.style}`).join('; '));
  await show('alquran.cloud', async () => (await get('https://api.alquran.cloud/v1/edition?format=audio')).data.map((e) => `${e.identifier}=${e.englishName}`).join('; '));
  for (const f of ['Ghamadi_40kbps/005052.mp3', 'Minshawy_Murattal_128kbps/005052.mp3']) await show('everyayah ' + f, () => head('https://everyayah.com/data/' + f));
  const wc = {};
  for (let s = 1; s <= 114; s++) for (let p = 1; p;) { const r = await get(`https://api.quran.com/api/v4/verses/by_chapter/${s}?words=true&per_page=50&page=${p}`); for (const v of r.verses) wc[v.verse_key] = v.words.filter((w) => w.char_type_name === 'word').length; p = r.pagination.next_page; }
  for (const id of [13, 9]) {
    let noAudio = [], noTiming = 0, noSeg = 0, miss = 0, ay = 0, url = '';
    for (let s = 1; s <= 114; s++) {
      let f; try { f = (await get(`https://api.qurancdn.com/api/qdc/audio/reciters/${id}/audio_files?chapter=${s}&segments=true`)).audio_files[0]; } catch (e) { noAudio.push(s); continue; }
      if (!f || !f.audio_url) { noAudio.push(s); continue; }
      url = f.audio_url;
      const T = Object.fromEntries((f.verse_timings || []).map((v) => [v.verse_key, v]));
      let sm = [];
      for (const k of Object.keys(wc).filter((k) => k.startsWith(s + ':'))) { ay++; const t = T[k]; if (!t) { noTiming++; continue; } const g = new Set((t.segments || []).filter((x) => x.length >= 3).map((x) => x[0])); if (!g.size) { noSeg++; continue; } let m = 0; for (let i = 1; i <= wc[k]; i++) if (!g.has(i)) m++; if (m) { miss++; if (sm.length < 6) sm.push(k + '(' + m + ')'); } }
      if ([5, 1, 114].includes(s)) console.log(`OUT id${id} s${s}: dur ${f.duration} url ${f.audio_url} sample ${JSON.stringify(T[s + ':1'] || null).slice(0, 220)} missing ${sm.join(' ')} | HEAD ${await head(f.audio_url)}`);
    }
    console.log(`OUT id${id}: ayahs ${ay}, no audio surahs [${noAudio}], ayahs without timing ${noTiming}, without word segments ${noSeg}, with some untimed word ${miss}`);
  }
})();

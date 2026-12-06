// Design lab stills: Reel covers, prayer cards (daily + weekly, Arabic + English), Quranic dua / dhikr cards, Stories
// and the profile picture, for each candidate direction, from real data only:
//  - Quran text + Saheeh International: Quran.com API at render time, checked word-for-word against the API's own text;
//  - Khatm parts 113-121: data/khatm_plan.json (Al-Dosari, the parts that post from 8 Dec 2026);
//  - daily prayer times: the live Basaer post of Sunday 6 Dec 2026 (both calendars, read from the published card);
//  - weekly Al-Hadi times: Aladhan method 0 (Jafari), the same source production uses, 5-11 Dec 2026;
//  - backgrounds: frames from the approved footage library on R2.
// Usage: node design/render_stills.js <outDir>
const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { shot, dumpQa } = require('./qa');

const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || 'out/stills');
const THEMES = (process.env.STILLS_THEMES || 'basaer').split(',').map((t) => require(`./themes/${t.trim()}`));
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'stills-'));
const sh = (c) => execSync(c, { shell: '/bin/bash', stdio: ['ignore', 'pipe', 'inherit'] }).toString();
const getJson = async (u) => { for (let k = 0; k < 4; k++) { try { const r = await fetch(u); if (r.ok) return r.json(); } catch (e) { /* retry */ } await new Promise((s) => setTimeout(s, 1500 * (k + 1))); } throw new Error('fetch failed ' + u); };
const strip = (t) => String(t).replace(/<sup[^>]*>.*?<\/sup>/g, '').replace(/<[^>]+>/g, '').trim();

async function verse(key) {
  const r = await getJson(`https://api.quran.com/api/v4/verses/by_key/${key}?language=en&words=true&word_fields=text_uthmani&fields=text_uthmani&translations=20`);
  const v = r.verse;
  const words = v.words.filter((w) => w.char_type_name === 'word').map((w) => w.text_uthmani);
  // The word-level text carries U+06ED (small low meem, tanween before ba) that the verse-level string omits; nothing else may differ.
  const same = words.join(' ').replace(/ۭ/g, '') === v.text_uthmani.trim();
  return { key, n: v.verse_number, words, text: v.text_uthmani, english: strip(v.translations[0].text), wordsMatchText: same };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const sources = { generated: new Date().toISOString(), verses: {}, notes: [] };
  const chapters = (await getJson('https://api.quran.com/api/v4/chapters?language=en')).chapters;
  const ch = (n) => chapters.find((c) => c.id === n);
  const reciters = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'reciters.json'), 'utf8'));
  const plan = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'khatm_plan.json'), 'utf8')).plan || [];
  const parts = plan.filter((p) => p.day >= 113 && p.day <= 121);

  // backgrounds: one approved clip per part, a frame at 2 s
  const lib = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'footage_library.json'), 'utf8'));
  const POOLS = ['mosqueN', 'dusk', 'sea', 'skyN', 'lake', 'valley', 'mosqueD', 'stream', 'skyDusk', 'seaNight'];
  const bgs = [];
  for (const [i, pool] of POOLS.entries()) {
    const c = lib.clips.filter((x) => x.pool === pool)[0] || lib.clips[i];
    const src = lib.base + c.id + '-vertical.mp4', mp4 = path.join(work, `bg${i}.mp4`), jpg = path.join(work, `bg${i}.jpg`);
    try {
      if (process.env.R2_BASAER_ENDPOINT) sh(`node "${path.join(ROOT, 'scripts', 'r2_download.js')}" "${mp4}" "${src}"`); else sh(`curl -sSfL -o "${mp4}" "${src}"`);
      sh(`ffmpeg -v error -nostdin -y -ss 2 -i "${mp4}" -frames:v 1 -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920" -q:v 4 "${jpg}"`);
      bgs.push('data:image/jpeg;base64,' + fs.readFileSync(jpg).toString('base64'));
    } catch (e) { sources.notes.push(`background ${c.id} failed: ${e.message.split('\n')[0]}`); }
  }
  if (!bgs.length) throw new Error('no backgrounds');

  const coverData = parts.map((p, i) => ({ partNo: p.day, surahNo: p.surah, surahAr: ch(p.surah).name_arabic, surahEn: ch(p.surah).name_simple, from: p.ayahStart, to: p.ayahEnd, reciterAr: reciters[String(p.reciterId)].ar, reciterEn: reciters[String(p.reciterId)].en, bg: bgs[i % bgs.length] }));
  const v242 = await verse('2:242');
  sources.verses['2:242'] = v242;
  const shortCover = { partNo: '', surahNo: 2, surahAr: ch(2).name_arabic, surahEn: ch(2).name_simple, from: 242, to: 242, reciterAr: reciters['97'].ar, reciterEn: reciters['97'].en, bg: bgs[bgs.length - 1], words: v242.words };

  const dua = [await verse('2:201')];
  const dhikr = [await verse('33:41'), await verse('33:42')];
  for (const v of [...dua, ...dhikr]) sources.verses[v.key] = v;
  const duaCard = { labelAr: 'دعاء من القرآن', labelEn: 'A dua from the Quran', ayahs: dua.map((v) => ({ n: v.n, words: v.words })), translation: dua.map((v) => v.english).join(' '), refAr: 'سورة البقرة · ٢٠١', refEn: 'Al-Baqarah 2:201' };
  const dhikrCard = { labelAr: 'ذكر من القرآن', labelEn: 'Remembrance from the Quran', ayahs: dhikr.map((v) => ({ n: v.n, words: v.words })), translation: dhikr.map((v) => v.english).join(' '), refAr: 'سورة الأحزاب · ٤١–٤٢', refEn: 'Al-Ahzab 33:41-42' };

  // prayer data: the exact record production used for the 5-11 Dec 2026 weekly cards and the 6 Dec daily cards
  // (n8n 'Basaer - Prayer Times' execution 175818, node 'Prayer Data Ready'), both calendars, Hijri dates and occasions.
  const WEEK = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'week_2026-12-05.json'), 'utf8'));
  const days = WEEK.days, DAY = days.find((d) => d.date === '2026-12-06');
  sources.prayer = { source: WEEK.source, days };
  const KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const NAMES = { ar: ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'], en: ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] };
  const f12 = (t, isAr) => { const [h24, m] = t.split(':').map(Number); const pm = h24 >= 12; return [(h24 % 12 || 12) + ':' + String(m).padStart(2, '0'), isAr ? (pm ? 'م' : 'ص') : (pm ? 'PM' : 'AM')]; };
  const TITLE = { ar: { sunni: 'التقويم البحريني وفق روزنامة الزبارة والبحرين', shia: 'التقويم الهادي' }, en: { sunni: 'Bahrain Calendar (Zubarah & Bahrain)', shia: 'Al-Hadi Calendar' } };
  const SRC = { ar: { sunni: 'المصدر: التقويم البحريني (الزبارة والبحرين)', shia: 'المصدر: تقويم الهادي' }, en: { sunni: 'Source: Bahrain Calendar (Zubarah & Bahrain)', shia: 'Source: Al-Hadi Calendar' } };
  const MON = { ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  const gdate = (d, L) => { const [y, m, dd] = d.date.split('-').map(Number); return `${L === 'ar' ? d.weekday_ar : d.weekday_en} ${dd} ${MON[L][m - 1]} ${y}`; };
  const hij = (h, L) => `${h.day} ${L === 'ar' ? h.month_ar : h.month_en} ${h.year}`;
  const occ = (d, cal, L) => [].concat(d.occasions.both || [], d.occasions[cal] || []).map((o) => o[L]).filter(Boolean);
  const daily = (L) => ({
    lang: L, date1: gdate(DAY, L), date2: L === 'ar' ? gdate(DAY, 'en') : '',
    cals: ['sunni', 'shia'].map((cal) => ({ title: TITLE[L][cal], hijri: hij(DAY[cal].hijri, L), rows: KEYS.map((k, i) => [NAMES[L][i], ...f12(DAY[cal].times[k], L === 'ar'), cal === 'shia' && k === 'maghrib']) })),
    src: L === 'ar' ? 'المصدر: التقويم البحريني (الزبارة والبحرين) · تقويم الهادي' : 'Source: Bahrain Calendar (Zubarah & Bahrain) · Al-Hadi Calendar',
  });
  const weekly = (L, cal) => {
    const a = days[0], b = days[6], ga = a.date.split('-').map(Number), gb = b.date.split('-').map(Number);
    return {
      lang: L, kind: L === 'ar' ? 'مواقيت الأسبوع' : 'This week', hlMaghrib: true, title: TITLE[L][cal],
      sub: L === 'ar' ? `${a.weekday_ar} ${ga[2]} – ${b.weekday_ar} ${gb[2]} ${MON.ar[gb[1] - 1]} ${gb[0]} · ${hij(a[cal].hijri, 'ar').replace(/ \d+$/, '')} – ${hij(b[cal].hijri, 'ar')}`
        : `${a.weekday_en} ${ga[2]} – ${b.weekday_en} ${gb[2]} ${MON.en[gb[1] - 1]} ${gb[0]} · ${hij(a[cal].hijri, 'en').replace(/ \d+$/, '')} – ${hij(b[cal].hijri, 'en')}`,
      heads: NAMES[L],
      days: days.map((x) => { const g = x.date.split('-').map(Number); return { name: L === 'ar' ? x.weekday_ar : x.weekday_en, date: `${g[2]} ${MON[L][g[1] - 1]}`, hijri: `${x[cal].hijri.day} ${L === 'ar' ? x[cal].hijri.month_ar : x[cal].hijri.month_en}`, occ: occ(x, cal, L).join(' · '), fri: x.weekday_en === 'Friday', times: KEYS.map((k) => f12(x[cal].times[k], L === 'ar')) }; }),
      src: SRC[L][cal],
    };
  };

  const qa = {};
  const emit = (dir, name, html, w, h) => {
    const d = path.join(OUT, dir); fs.mkdirSync(d, { recursive: true });
    const hp = path.join(d, name + '.html'), png = path.join(work, `${dir}-${name}.png`);
    fs.writeFileSync(hp, html);
    shot(hp, png, w, h);
    sh(`ffmpeg -v error -nostdin -y -i "${png}" -q:v 3 "${path.join(d, name + '.jpg')}"`);
    qa[`${dir}/${name}`] = html.includes('__qa(') ? dumpQa(hp, w, h) : { note: 'production template, no in-page QA' };
    fs.unlinkSync(hp); // the HTML embeds fonts and images (MBs); the JPG is the deliverable
    console.log(`still ${dir}/${name}`);
  };

  for (const T of THEMES) {
    coverData.forEach((c) => emit(T.id, `cover-${c.partNo}`, T.cover(c), 1080, 1920));
    emit(T.id, 'cover-short-2-242', T.cover(shortCover), 1080, 1920);
    for (const L of ['ar', 'en']) emit(T.id, `prayer-daily-${L}`, T.prayerDaily(daily(L)), 1080, 1350);
    for (const L of ['ar', 'en']) for (const cal of ['sunni', 'shia']) emit(T.id, `prayer-weekly-${cal === 'shia' ? 'hadi' : 'bahrain'}-${L}`, T.prayerWeekly(weekly(L, cal)), 1080, 1350);
    emit(T.id, 'dua-2-201', T.verseCard(duaCard), 1080, 1350);
    emit(T.id, 'dhikr-33-41', T.verseCard(dhikrCard), 1080, 1350);
    emit(T.id, 'story-reel-113', T.story({ kind: 'reel', ...coverData[0] }), 1080, 1920);
    emit(T.id, 'story-prayer-ar', T.story({ kind: 'prayer', ...daily('ar') }), 1080, 1920);
    if (T.AVATARS) for (const k of Object.keys(T.AVATARS)) emit(T.id, k, T.avatar(k), 1080, 1080);
    else emit(T.id, 'avatar', T.avatar(), 1080, 1080);
  }

  // current production prayer cards: the LIVE Code-node builders (copied from n8n 'Basaer - Prayer Times' on
  // 2026-12-06), fed the same record; fonts come from R2 exactly as in production.
  const runBuilder = async (file, record) => {
    const code = fs.readFileSync(path.join(__dirname, 'current', file), 'utf8');
    const fn = new Function('$', 'return (async function(){' + code + '}).call(this);');
    const htmls = [];
    const ctx = { helpers: {
      httpRequest: async (o) => { const r = await fetch(o.url); if (!r.ok) throw new Error(o.url + ' ' + r.status); return Buffer.from(await r.arrayBuffer()); },
      prepareBinaryData: async (buf) => { htmls.push(buf.toString('utf8')); return {}; } } };
    await fn.call(ctx, () => ({ first: () => ({ json: record }) }));
    return htmls;
  };
  const cd = await runBuilder('build_daily_cards.js', { days: [DAY] });
  emit('current', 'prayer-daily-ar', cd[0], 1080, 1350);
  emit('current', 'prayer-daily-en', cd[1], 1080, 1350);
  const cw = await runBuilder('build_weekly_cards.js', { mode: 'weekly', days });
  ['prayer-weekly-bahrain-ar', 'prayer-weekly-hadi-ar', 'prayer-weekly-bahrain-en', 'prayer-weekly-hadi-en'].forEach((n, i) => cw[i] && emit('current', n, cw[i], 1080, 1350));

  fs.writeFileSync(path.join(OUT, 'stills_qa.json'), JSON.stringify(qa, null, 2));
  fs.writeFileSync(path.join(OUT, 'data_sources.json'), JSON.stringify(sources, null, 2));
  const bad = Object.entries(qa).filter(([, r]) => r.error || (r.fallback || []).length || (r.outside || []).length || (r.overflow || []).length);
  console.log(`stills QA: ${Object.keys(qa).length} pages, ${bad.length} with findings`);
  bad.forEach(([k, r]) => console.log(k, JSON.stringify(r).slice(0, 400)));
})().catch((e) => { console.error(e); process.exit(1); });

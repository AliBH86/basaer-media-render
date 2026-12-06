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
const THEMES = ['sakina', 'nur', 'athar'].map((t) => require(`./themes/${t}`));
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

  // daily prayer data: as published on Instagram for Sunday 6 Dec 2026 (both calendars)
  const DAY = {
    date: '2026-12-06', weekday_ar: 'الأحد', weekday_en: 'Sunday',
    sunni: { times: { fajr: '04:49', sunrise: '06:11', dhuhr: '11:30', asr: '14:26', maghrib: '16:46', isha: '18:07' }, hijri: { day: 26, month_ar: 'جمادى الآخرة', month_en: 'Jumada al-Akhirah', year: 1448, month: 6 } },
    shia: { times: { fajr: '04:49', sunrise: '06:11', dhuhr: '11:30', asr: '14:26', maghrib: '17:02', isha: '18:07' }, hijri: { day: 25, month_ar: 'جمادى الآخرة', month_en: 'Jumada al-Akhirah', year: 1448, month: 6 } },
  };
  sources.prayerDaily = { source: 'Published Basaer daily card, 6 Dec 2026 (instagram.com/basaer.media.bh)', day: DAY };
  const KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const NAMES = { ar: ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'], en: ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] };
  const f12 = (t, isAr) => { const [h24, m] = t.split(':').map(Number); const pm = h24 >= 12; return [(h24 % 12 || 12) + ':' + String(m).padStart(2, '0'), isAr ? (pm ? 'م' : 'ص') : (pm ? 'PM' : 'AM')]; };
  const TITLE = { ar: { sunni: 'التقويم البحريني وفق روزنامة الزبارة والبحرين', shia: 'التقويم الهادي' }, en: { sunni: 'Bahrain Calendar (Zubarah & Bahrain)', shia: 'Al-Hadi Calendar' } };
  const daily = (L) => ({
    lang: L, date1: L === 'ar' ? 'الأحد 6 ديسمبر 2026' : 'Sunday 6 December 2026', date2: L === 'ar' ? 'Sunday 6 December 2026' : '',
    cals: ['sunni', 'shia'].map((cal) => ({ title: TITLE[L][cal], hijri: `${DAY[cal].hijri.day} ${L === 'ar' ? DAY[cal].hijri.month_ar : DAY[cal].hijri.month_en} ${DAY[cal].hijri.year}`, rows: KEYS.map((k, i) => [NAMES[L][i], ...f12(DAY[cal].times[k], L === 'ar'), cal === 'shia' && k === 'maghrib']) })),
    src: L === 'ar' ? 'المصدر: التقويم البحريني (الزبارة والبحرين) · تقويم الهادي' : 'Source: Bahrain Calendar (Zubarah & Bahrain) · Al-Hadi Calendar',
  });

  // weekly Al-Hadi: Aladhan method 0 (Jafari), Manama, Sat 5 - Fri 11 Dec 2026
  let week = null;
  try {
    const cal = await getJson('https://api.aladhan.com/v1/calendarByCity/2026/12?city=Manama&country=Bahrain&method=0');
    const rows = cal.data.filter((d) => { const g = Number(d.date.gregorian.day); return g >= 5 && g <= 11; });
    const hm = (s) => s.slice(0, 5);
    const MONTHS = { 6: { ar: 'جمادى الآخرة', en: 'Jumada al-Akhirah' }, 7: { ar: 'رجب', en: 'Rajab' } };
    sources.MONTHS = MONTHS;
    // Hijri dates as production builds them: the official Bahrain calendar (published weekly card, 5-11 Dec 2026 =
    // 25 Jumada al-Akhirah - 2 Rajab 1448, so Jumada al-Akhirah has 29 days) and the Al-Hadi offset of -1 day.
    const OFFICIAL = { 4: [24, 6], 5: [25, 6], 6: [26, 6], 7: [27, 6], 8: [28, 6], 9: [29, 6], 10: [1, 7], 11: [2, 7] };
    const offset = -1;
    const WD = { ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
    week = rows.map((d) => {
      const g = Number(d.date.gregorian.day), wd = new Date(Date.UTC(2026, 11, g)).getUTCDay();
      const t = { fajr: hm(d.timings.Fajr), sunrise: hm(d.timings.Sunrise), dhuhr: hm(d.timings.Dhuhr), asr: hm(d.timings.Asr), maghrib: hm(d.timings.Maghrib), isha: hm(d.timings.Isha) };
      const [hd, hmn] = OFFICIAL[g + offset];
      return { g, wd, t, hijriDay: hd, hijriMonth: hmn };
    });
    const crossCheck = KEYS.map((k) => ({ prayer: k, published: DAY.shia.times[k], aladhan: week.find((x) => x.g === 6).t[k] }));
    sources.prayerWeekly = { source: 'api.aladhan.com calendarByCity Manama, method 0 (Jafari), Dec 2026', hijriOffsetApplied: offset, crossCheck6Dec: crossCheck, week };
    sources.prayerWeekly.WD = WD;
  } catch (e) { sources.notes.push('weekly prayer data failed: ' + e.message); }
  const weekly = (L) => week && ({
    lang: L, kind: L === 'ar' ? 'مواقيت الأسبوع' : 'This week', hlMaghrib: true,
    title: TITLE[L].shia, sub: L === 'ar' ? `السبت 5 – الجمعة 11 ديسمبر 2026 · ${week[0].hijriDay} ${sources.MONTHS[week[0].hijriMonth].ar} – ${week[6].hijriDay} ${sources.MONTHS[week[6].hijriMonth].ar} 1448` : `Saturday 5 – Friday 11 December 2026 · ${week[0].hijriDay} ${sources.MONTHS[week[0].hijriMonth].en} – ${week[6].hijriDay} ${sources.MONTHS[week[6].hijriMonth].en} 1448`,
    heads: NAMES[L],
    days: week.map((x) => ({ name: sources.prayerWeekly.WD[L][x.wd], date: L === 'ar' ? `${x.g} ديسمبر` : `${x.g} December`, hijri: `${x.hijriDay} ${L === 'ar' ? sources.MONTHS[x.hijriMonth].ar : sources.MONTHS[x.hijriMonth].en}`, fri: x.wd === 5, times: KEYS.map((k) => f12(x.t[k], L === 'ar')) })),
    src: L === 'ar' ? 'المصدر: تقويم الهادي (حساب جعفري)' : 'Source: Al-Hadi Calendar (Jafari method)',
  });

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
    if (week) for (const L of ['ar', 'en']) emit(T.id, `prayer-weekly-hadi-${L}`, T.prayerWeekly(weekly(L)), 1080, 1350);
    emit(T.id, 'dua-2-201', T.verseCard(duaCard), 1080, 1350);
    emit(T.id, 'dhikr-33-41', T.verseCard(dhikrCard), 1080, 1350);
    emit(T.id, 'story-reel-113', T.story({ kind: 'reel', ...coverData[0] }), 1080, 1920);
    emit(T.id, 'story-prayer-ar', T.story({ kind: 'prayer', ...daily('ar') }), 1080, 1920);
    emit(T.id, 'avatar', T.avatar(), 1080, 1080);
  }

  // current production prayer cards, from the production builders with the same day record
  for (const file of ['build_daily_cards.js']) {
    const code = fs.readFileSync(path.join(__dirname, 'current', file), 'utf8');
    const fn = new Function('$', 'return (async function(){' + code + '}).call(this);');
    const htmls = [];
    const ctx = { helpers: { prepareBinaryData: async (buf) => { htmls.push(buf.toString('utf8')); return {}; } } };
    await fn.call(ctx, () => ({ first: () => ({ json: { days: [DAY] } }) }));
    emit('current', 'prayer-daily-ar', htmls[0], 1080, 1350);
    emit('current', 'prayer-daily-en', htmls[1], 1080, 1350);
  }

  fs.writeFileSync(path.join(OUT, 'stills_qa.json'), JSON.stringify(qa, null, 2));
  fs.writeFileSync(path.join(OUT, 'data_sources.json'), JSON.stringify(sources, null, 2));
  const bad = Object.entries(qa).filter(([, r]) => r.error || (r.fallback || []).length || (r.outside || []).length || (r.overflow || []).length);
  console.log(`stills QA: ${Object.keys(qa).length} pages, ${bad.length} with findings`);
  bad.forEach(([k, r]) => console.log(k, JSON.stringify(r).slice(0, 400)));
})().catch((e) => { console.error(e); process.exit(1); });

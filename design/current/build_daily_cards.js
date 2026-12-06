// Prayer-times daily cards (ar + en) from the real day record. Template: prayer-times/build_cards.js
const fontB64 = async (name) => Buffer.from(await this.helpers.httpRequest({ url: 'https://basaer-media.ahbrandsbh.com/basaer/fonts/v4/' + name + '.woff2', encoding: 'arraybuffer' })).toString('base64');
// Fonts are inlined because the R2 bucket sends no CORS header: a cross-origin @font-face would silently fall back to a system font.
const FONTS = `
@font-face { font-family: 'Scheherazade'; src: url('data:font/woff2;base64,${await fontB64('scheherazade-regular')}') format('woff2'); font-weight: 400; }
@font-face { font-family: 'Scheherazade'; src: url('data:font/woff2;base64,${await fontB64('scheherazade-bold')}') format('woff2'); font-weight: 700; }
@font-face { font-family: 'Inter'; src: url('data:font/woff2;base64,${await fontB64('inter-regular')}') format('woff2'); font-weight: 400; }`;

const PATTERN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'><g fill='none' stroke='%23C9A24B' stroke-opacity='0.09' stroke-width='1.5'><rect x='30' y='30' width='60' height='60'/><rect x='30' y='30' width='60' height='60' transform='rotate(45 60 60)'/><circle cx='60' cy='60' r='9'/></g></svg>")`;

const CSS = `
html { margin: 0; padding: 0; background: #0B1F2A; }
body { margin: 0; padding: 0; width: 1080px; height: 1350px; overflow: hidden;
  background: linear-gradient(170deg, #0B1F2A 0%, #0F2A3D 100%); color: #F2ECE1; font-family: 'Scheherazade', serif; position: relative; }
.pattern { position: absolute; inset: 0; background-size: 120px 120px; background-position: center top; background-image: ${PATTERN}; }
.frame { position: absolute; inset: 40px; border: 2px solid #C9A24B; border-radius: 28px; }
.wrap { position: absolute; top: 76px; bottom: 96px; left: 90px; right: 90px; display: flex; flex-direction: column; }
.head { text-align: center; }
.orn { display: flex; align-items: center; justify-content: center; gap: 22px; height: 52px; direction: ltr; }
.orn i { display: block; width: 130px; height: 2px; background: linear-gradient(90deg, rgba(201,162,75,0), #C9A24B); }
.orn i.r { transform: scaleX(-1); }
.date1 { font-size: 50px; line-height: 1.3; font-weight: 700; color: #C9A24B; margin-top: 2px; }
.date2 { font-family: 'Inter', sans-serif; font-size: 28px; line-height: 1.3; color: #F2ECE1; opacity: .85; margin-top: 6px; letter-spacing: .5px; direction: ltr; }
.card { margin-top: 38px; border: 2px solid #C9A24B; border-radius: 24px; background: rgba(11, 31, 42, .88); padding: 26px 34px 22px; }
.card-title { font-size: 38px; line-height: 1.4; font-weight: 700; color: #F2ECE1; text-align: center; }
.card-hijri { font-size: 32px; line-height: 1.3; color: #C9A24B; text-align: center; margin-top: 4px; }
.grid { margin-top: 16px; display: grid; grid-template-columns: 1fr 1fr; column-gap: 40px; row-gap: 6px; }
.row { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid rgba(201, 162, 75, .35); padding: 10px 4px 8px; }
.name { font-size: 38px; line-height: 1.2; color: #F2ECE1; }
.time { font-family: 'Inter', sans-serif; font-size: 50px; line-height: 1.15; color: #F2ECE1; direction: ltr; }
.time small { font-family: 'Scheherazade', serif; font-size: 28px; color: #C9A24B; margin-left: 6px; }
.time.hl { color: #C9A24B; }
.foot { margin-top: auto; text-align: center; }
.foot-src { font-size: 24px; line-height: 1.4; color: #F2ECE1; opacity: .75; }
.foot-handle { font-family: 'Inter', sans-serif; font-size: 28px; line-height: 1.3; color: #C9A24B; margin-top: 8px; letter-spacing: 1px; direction: ltr; unicode-bidi: isolate; }
.ar .wrap { direction: rtl; }
.card-occ { font-size: 30px; line-height: 1.35; color: #F2ECE1; text-align: center; margin-top: 4px; }
.occ-both { font-size: 32px; line-height: 1.3; color: #C9A24B; text-align: center; margin-top: 8px; }
.tight .card { margin-top: 22px; padding: 20px 34px 16px; }
.tight .grid { margin-top: 10px; }
.tight .row { padding: 6px 4px 5px; }
.tight .time { font-size: 46px; }
/* English card */
.en .date1 { font-family: 'Inter', sans-serif; font-weight: 400; font-size: 46px; letter-spacing: .5px; }
.en .card-title { font-family: 'Inter', sans-serif; font-weight: 400; font-size: 33px; line-height: 1.45; }
.en .card-hijri { font-family: 'Inter', sans-serif; font-size: 29px; }
.en .name { font-family: 'Inter', sans-serif; font-size: 34px; }
.en .time small { font-family: 'Inter', sans-serif; font-size: 24px; margin-left: 8px; }
.en .foot-src { font-family: 'Inter', sans-serif; font-size: 21px; }
.en .card-occ { font-family: 'Inter', sans-serif; font-size: 26px; }
.en .occ-both { font-family: 'Inter', sans-serif; font-size: 28px; }`;

// ---- Real data: the day record built by "Build Prayer Days" (see Prayer Data Ready) ----
const day = $('Prayer Data Ready').first().json.days[0];
if (!day || !day.sunni || !day.shia) throw new Error('No prayer data for the day');

const KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const NAMES_AR = ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'];
const NAMES_EN = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
const MON_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const f12 = (t, ar) => {   // "17:10" -> ["5:10", "م" | "PM"]
  const [h24, m] = t.split(':').map(Number);
  const pm = h24 >= 12, h = h24 % 12 || 12;
  return [h + ':' + String(m).padStart(2, '0'), ar ? (pm ? 'م' : 'ص') : (pm ? 'PM' : 'AM')];
};
const rows = (c, lang, hlMaghrib) => KEYS.map((k, i) => {
  const [t, s] = f12(c.times[k], lang === 'ar');
  return [(lang === 'ar' ? NAMES_AR : NAMES_EN)[i], t, s, hlMaghrib && k === 'maghrib'];
});
const [Y, Mo, D] = day.date.split('-').map(Number);
const dateAr = day.weekday_ar + ' ' + D + ' ' + MON_AR[Mo - 1] + ' ' + Y;
const dateEn = day.weekday_en + ' ' + D + ' ' + MON_EN[Mo - 1] + ' ' + Y;
const hAr = (h) => h.day + ' ' + h.month_ar + ' ' + h.year;
const hEn = (h) => h.day + ' ' + h.month_en + ' ' + h.year;
const occ = day.occasions || { both: [], sunni: [], shia: [] };
const oc = (arr, lang) => arr.map(o => lang === 'ar' ? o.ar : o.en).filter(Boolean).join(' · ');
const anyOcc = ['ar', 'en'].some(l => oc(occ.both, l) || oc(occ.sunni, l) || oc(occ.shia, l));

const L = {
  ar: {
    lang: 'ar', dir: 'rtl', date1: dateAr, date2: dateEn, occBoth: oc(occ.both, 'ar'),
    cards: [
      { title: 'التقويم البحريني وفق روزنامة الزبارة والبحرين', hijri: hAr(day.sunni.hijri), occ: oc(occ.sunni, 'ar'), rows: rows(day.sunni, 'ar', false) },
      { title: 'التقويم الهادي', hijri: hAr(day.shia.hijri), occ: oc(occ.shia, 'ar'), rows: rows(day.shia, 'ar', true) },
    ],
    src: 'المصدر: التقويم البحريني (الزبارة والبحرين) · تقويم الهادي',
  },
  en: {
    lang: 'en', dir: 'ltr', date1: dateEn, date2: '', occBoth: oc(occ.both, 'en'),
    cards: [
      { title: 'Bahrain Calendar (Zubarah & Bahrain)', hijri: hEn(day.sunni.hijri), occ: oc(occ.sunni, 'en'), rows: rows(day.sunni, 'en', false) },
      { title: 'Al-Hadi Calendar', hijri: hEn(day.shia.hijri), occ: oc(occ.shia, 'en'), rows: rows(day.shia, 'en', true) },
    ],
    src: 'Source: Bahrain Calendar (Zubarah & Bahrain) · Al-Hadi Calendar',
  },
};

const card = (c) => `
  <div class="card">
    <div class="card-title">${c.title}</div>
    <div class="card-hijri">${c.hijri}</div>${c.occ ? `
    <div class="card-occ">${c.occ}</div>` : ''}
    <div class="grid">${c.rows.map(r => `<div class="row"><span class="name">${r[0]}</span><span class="time${r[3] ? ' hl' : ''}">${r[1]}<small>${r[2]}</small></span></div>`).join('')}</div>
  </div>`;

const build = (x) => `<!doctype html>
<html lang="${x.lang}" dir="ltr">
<head><meta charset="utf-8"><style>${FONTS}${CSS}</style></head>
<body class="${x.lang}${anyOcc ? ' tight' : ''}">
<div class="pattern"></div>
<div class="frame"></div>
<div class="wrap">
  <div class="head">
    <div class="orn"><i></i><svg width="46" height="46" viewBox="0 0 44 44"><defs><mask id="m"><rect width="44" height="44" fill="white"/><circle cx="29" cy="18" r="14" fill="black"/></mask></defs><circle cx="22" cy="22" r="17" fill="#C9A24B" mask="url(#m)"/></svg><i class="r"></i></div>
    <div class="date1">${x.date1}</div>${x.date2 ? `
    <div class="date2">${x.date2}</div>` : ''}${x.occBoth ? `
    <div class="occ-both">${x.occBoth}</div>` : ''}
  </div>${x.cards.map(card).join('')}
  <div class="foot">
    <div class="foot-src">${x.src}</div>
    <div class="foot-handle">@basaer.media.bh</div>
  </div>
</div>
<script>
// Force the fonts to load (document.fonts.ready alone can resolve before any font starts), then wait two paints
var done = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { window.__fitDone = true; }); }); };
if (document.fonts && document.fonts.load) {
  Promise.all([document.fonts.load("700 20px Scheherazade", "اب"), document.fonts.load("400 20px Scheherazade", "اب"), document.fonts.load("400 20px Inter", "Ab1")])
    .then(function () { return document.fonts.ready; }).then(done, done);
} else { done(); }
</script>
</body>
</html>`;

const out = [];
for (const lang of ['ar', 'en']) {
  const bin = await this.helpers.prepareBinaryData(Buffer.from(build(L[lang]), 'utf8'), 'index.html', 'text/html');
  out.push({ json: { lang, for_date: day.date, objkey: 'basaer/prayer/daily-' + day.date + '-' + lang + '.png' }, binary: { data: bin } });
}
return out;

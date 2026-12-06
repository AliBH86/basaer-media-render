// Prayer-times WEEKLY cards: 4 slides = [Arabic official, Arabic Al-Hadi, English official, English Al-Hadi].
// Each slide is a 7-day table (Saturday-Friday) for ONE calendar. Same look as the daily card (build_daily_cards.js).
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
.wrap { position: absolute; top: 70px; bottom: 90px; left: 76px; right: 76px; display: flex; flex-direction: column; }
.head { text-align: center; }
.orn { display: flex; align-items: center; justify-content: center; gap: 22px; height: 52px; direction: ltr; }
.orn i { display: block; width: 130px; height: 2px; background: linear-gradient(90deg, rgba(201,162,75,0), #C9A24B); }
.orn i.r { transform: scaleX(-1); }
.date1 { font-size: 46px; line-height: 1.3; font-weight: 700; color: #C9A24B; margin-top: 2px; }
.date2 { font-family: 'Inter', sans-serif; font-size: 26px; line-height: 1.3; color: #F2ECE1; opacity: .85; margin-top: 4px; letter-spacing: .5px; direction: ltr; }
.card { margin-top: 30px; border: 2px solid #C9A24B; border-radius: 24px; background: rgba(11, 31, 42, .88); padding: 22px 26px 18px; }
.card-title { font-size: 36px; line-height: 1.4; font-weight: 700; color: #F2ECE1; text-align: center; }
.card-hijri { font-size: 30px; line-height: 1.3; color: #C9A24B; text-align: center; margin-top: 2px; }
.tbl { margin-top: 18px; }
.tr { display: grid; grid-template-columns: 196px repeat(6, 1fr); align-items: center; border-bottom: 1px solid rgba(201, 162, 75, .30); padding: 14px 0 12px; }
.tr.th { border-bottom: 2px solid #C9A24B; padding: 2px 0 8px; }
.tr.fri { background: rgba(201, 162, 75, .12); }
.th .c { font-size: 29px; line-height: 1.1; color: #C9A24B; text-align: center; }
.th .c.d { text-align: start; padding-inline-start: 8px; }
.c.d { font-size: 34px; line-height: 1.15; color: #F2ECE1; padding-inline-start: 8px; }
.c.d b { font-weight: 700; }
.c.d span { display: block; font-size: 24px; color: #C9A24B; opacity: .9; line-height: 1.1; }
.c.t { font-family: 'Inter', sans-serif; font-size: 35px; line-height: 1.05; color: #F2ECE1; text-align: center; direction: ltr; }
.c.t small { display: block; font-family: 'Scheherazade', serif; font-size: 23px; color: #C9A24B; margin-top: 2px; line-height: 1; }
.c.t.hl { color: #C9A24B; font-weight: 400; }
.occ { margin-top: 20px; padding: 0 10px; }
.occ-h { font-size: 28px; color: #C9A24B; font-weight: 700; margin-bottom: 4px; }
.occ-l { font-size: 27px; line-height: 1.4; color: #F2ECE1; }
.foot { margin-top: auto; text-align: center; }
.foot-src { font-size: 24px; line-height: 1.4; color: #F2ECE1; opacity: .75; }
.foot-handle { font-family: 'Inter', sans-serif; font-size: 28px; line-height: 1.3; color: #C9A24B; margin-top: 8px; letter-spacing: 1px; direction: ltr; unicode-bidi: isolate; }
.ar .wrap { direction: rtl; }
.o1 .tr { padding: 10px 0 8px; }
.o2 .tr { padding: 6px 0 5px; }
.o2 .c.t { font-size: 32px; }
.o2 .c.d { font-size: 31px; }
.o1 .occ, .o2 .occ { margin-top: 14px; }
.o2 .occ-l { font-size: 25px; line-height: 1.35; }
.en.o2 .occ-l { font-size: 21px; }
.en .date1 { font-family: 'Inter', sans-serif; font-weight: 400; font-size: 36px; letter-spacing: .3px; }
.en .card-title { font-family: 'Inter', sans-serif; font-weight: 400; font-size: 31px; }
.en .card-hijri { font-family: 'Inter', sans-serif; font-size: 27px; }
.en .th .c { font-family: 'Inter', sans-serif; font-size: 23px; }
.en .tr { grid-template-columns: 224px repeat(6, 1fr); }
.en .c.d { font-family: 'Inter', sans-serif; font-size: 28px; }
.en .c.d span { font-family: 'Inter', sans-serif; font-size: 20px; }
.en .c.t small { font-family: 'Inter', sans-serif; font-size: 18px; }
.en .occ-h { font-family: 'Inter', sans-serif; font-size: 24px; }
.en .occ-l { font-family: 'Inter', sans-serif; font-size: 22px; }
.en .foot-src { font-family: 'Inter', sans-serif; font-size: 21px; }`;

const data = $('Prayer Data Ready').first().json;
const days = data.days;
if (!days || days.length !== 7 || days.some(d => !d.sunni || !d.shia)) throw new Error('Weekly cards need 7 complete days');

const KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const NAMES = { ar: ['الفجر', 'الشروق', 'الظهر', 'العصر', 'المغرب', 'العشاء'], en: ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] };
const MON = { ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };

const f12 = (t, ar) => {
  const [h24, m] = t.split(':').map(Number);
  const pm = h24 >= 12, h = h24 % 12 || 12;
  return [h + ':' + String(m).padStart(2, '0'), ar ? (pm ? 'م' : 'ص') : (pm ? 'PM' : 'AM')];
};
const ymd = (d) => d.date.split('-').map(Number);
const dayWord = (d, L) => (L === 'ar' ? d.weekday_ar : d.weekday_en);

// "Saturday 17 – Friday 23 October 2026" (month/year repeated only where they change)
const gRange = (L) => {
  const a = days[0], b = days[6], [Ya, Ma, Da] = ymd(a), [Yb, Mb, Db] = ymd(b);
  const left = dayWord(a, L) + ' ' + Da + (Ma !== Mb || Ya !== Yb ? ' ' + MON[L][Ma - 1] : '') + (Ya !== Yb ? ' ' + Ya : '');
  const right = dayWord(b, L) + ' ' + Db + ' ' + MON[L][Mb - 1] + ' ' + Yb;
  return left + ' – ' + right;
};
const hRange = (cal, L) => {
  const a = days[0][cal].hijri, b = days[6][cal].hijri, mk = L === 'ar' ? 'month_ar' : 'month_en';
  const left = a.day + (a.month !== b.month || a.year !== b.year ? ' ' + a[mk] : '') + (a.year !== b.year ? ' ' + a.year : '');
  return left + ' – ' + b.day + ' ' + b[mk] + ' ' + b.year;
};

const occLines = (cal, L) => {
  const out = [];
  days.forEach((d) => {
    const o = d.occasions || { both: [], sunni: [], shia: [] };
    const names = [].concat(o.both || [], o[cal === 'sunni' ? 'sunni' : 'shia'] || []).map(x => x[L]).filter(Boolean);
    if (names.length) out.push(dayWord(d, L) + ' ' + ymd(d)[2] + ' — ' + names.join(' · '));
  });
  return out;
};

const SLIDES = [
  { L: 'ar', cal: 'sunni' }, { L: 'ar', cal: 'shia' },
  { L: 'en', cal: 'sunni' }, { L: 'en', cal: 'shia' },
];
const TITLE = {
  ar: { sunni: 'التقويم البحريني وفق روزنامة الزبارة والبحرين', shia: 'التقويم الهادي' },
  en: { sunni: 'Bahrain Calendar (Zubarah & Bahrain)', shia: 'Al-Hadi Calendar' },
};
const SRC = {
  ar: { sunni: 'المصدر: التقويم البحريني (الزبارة والبحرين)', shia: 'المصدر: تقويم الهادي' },
  en: { sunni: 'Source: Bahrain Calendar (Zubarah & Bahrain)', shia: 'Source: Al-Hadi Calendar' },
};

const build = ({ L, cal }) => {
  const occ = occLines(cal, L);
  const head = `<div class="tr th"><div class="c d">${L === 'ar' ? 'اليوم' : 'Day'}</div>${NAMES[L].map(n => `<div class="c">${n}</div>`).join('')}</div>`;
  const body = days.map((d) => {
    const h = d[cal].hijri;
    const fri = d.weekday_en === 'Friday';
    const cells = KEYS.map(k => {
      const [t, s] = f12(d[cal].times[k], L === 'ar');
      return `<div class="c t${cal === 'shia' && k === 'maghrib' ? ' hl' : ''}">${t}<small>${s}</small></div>`;
    }).join('');
    return `<div class="tr${fri ? ' fri' : ''}"><div class="c d"><b>${dayWord(d, L)} ${ymd(d)[2]}</b><span>${h.day} ${L === 'ar' ? h.month_ar : h.month_en}</span></div>${cells}</div>`;
  }).join('');
  const occHtml = occ.length ? `<div class="occ"><div class="occ-h">${L === 'ar' ? 'مناسبات الأسبوع' : 'This week'}</div>${occ.map(x => `<div class="occ-l">${x}</div>`).join('')}</div>` : '';
  return `<!doctype html>
<html lang="${L}" dir="ltr">
<head><meta charset="utf-8"><style>${FONTS}${CSS}</style></head>
<body class="${L}${occ.length ? (occ.length <= 2 ? ' o1' : ' o2') : ''}">
<div class="pattern"></div>
<div class="frame"></div>
<div class="wrap">
  <div class="head">
    <div class="orn"><i></i><svg width="46" height="46" viewBox="0 0 44 44"><defs><mask id="m"><rect width="44" height="44" fill="white"/><circle cx="29" cy="18" r="14" fill="black"/></mask></defs><circle cx="22" cy="22" r="17" fill="#C9A24B" mask="url(#m)"/></svg><i class="r"></i></div>
    <div class="date1">${gRange(L)}</div>
  </div>
  <div class="card">
    <div class="card-title">${TITLE[L][cal]}</div>
    <div class="card-hijri">${hRange(cal, L)}</div>
    <div class="tbl">${head}${body}</div>
  </div>${occHtml}
  <div class="foot">
    <div class="foot-src">${SRC[L][cal]}</div>
    <div class="foot-handle">@basaer.media.bh</div>
  </div>
</div>
<script>
var done = function () { requestAnimationFrame(function () { requestAnimationFrame(function () { window.__fitDone = true; }); }); };
if (document.fonts && document.fonts.load) {
  Promise.all([document.fonts.load("700 20px Scheherazade", "اب"), document.fonts.load("400 20px Scheherazade", "اب"), document.fonts.load("400 20px Inter", "Ab1")])
    .then(function () { return document.fonts.ready; }).then(done, done);
} else { done(); }
</script>
</body>
</html>`;
};

const out = [];
for (const s of SLIDES) {
  const bin = await this.helpers.prepareBinaryData(Buffer.from(build(s), 'utf8'), 'index.html', 'text/html');
  out.push({ json: { lang: s.L, cal: s.cal, for_date: days[0].date, objkey: 'basaer/prayer/weekly-' + days[0].date + '-' + s.L + '-' + s.cal + '.png' }, binary: { data: bin } });
}
return out;

// Direction A — السكينة (Sakina): contemporary Islamic editorial.
// The Reel behaves like a printed page: warm paper, ink type, the footage held in one calm plate like a photograph in a
// book, the Quran set justified like a mushaf line. Signature: the reed-pen nuqta (a small rhombus) beside بصائر.
// Motion: almost none on the page; the only movement is the footage inside the plate and a hairline that fills.
const { page, wordSpans, ar, esc, REEL_SAFE } = require('../lib');
const { prayerDailyBody, prayerWeeklyBody, verseCardBody } = require('../shared');

const C = { paper: '#F2EDE3', ink: '#1B2421', green: '#2F5D50', rule: 'rgba(27,36,33,0.16)', soft: 'rgba(27,36,33,0.62)' };
const FAM = ['Q', 'Amiri', 'PlexAr', 'Newsreader'];

const markCss = `
.wm{display:inline-flex;align-items:center;gap:.16em;direction:rtl;font-family:'Amiri';font-weight:700;color:${C.ink};line-height:1;}
.wm i{display:inline-block;width:.2em;height:.2em;background:${C.green};transform:rotate(45deg);margin-top:.18em;}`;
const mark = (px) => `<span class="wm" style="font-size:${px}px">بصائر<i></i></span>`;

function overlay(a) {
  const ref = a.refText !== undefined ? a.refText : `${a.surahNumber}:${a.ayahNumber}`;
  const fill = Math.max(0, Math.min(1, a.progressFraction)) * 950;
  const spans = wordSpans(a.arabicWords, a.highlightIndex, (on) => `color:${on ? C.green : C.ink}`);
  const capAr = ref ? `${a.surahNameArabic} · ${ar(ref.split(' ')[0].split(':')[1] || '')}` : `سورة ${a.surahNameArabic}`;
  const css = `${markCss}
.win{position:absolute;left:65px;top:400px;width:950px;height:300px;box-shadow:0 0 0 3000px ${C.paper};}
.mast{position:absolute;top:298px;left:65px;width:950px;height:60px;display:flex;justify-content:space-between;align-items:center;direction:rtl;}
.series{font-family:'PlexAr';font-size:24px;color:${C.soft};}
.rule{position:absolute;top:372px;left:65px;width:950px;height:1px;background:${C.rule};}
.prog{position:absolute;top:371px;right:65px;width:${fill.toFixed(1)}px;height:3px;background:${C.green};}
.cap{position:absolute;top:714px;left:65px;width:950px;display:flex;justify-content:space-between;align-items:baseline;direction:rtl;}
.cap-ar{font-family:'PlexAr';font-weight:500;font-size:26px;color:${C.ink};}
.cap-ar em{font-style:normal;color:${C.green};}
.cap-en{font-family:'Newsreader';font-style:italic;font-size:25px;color:${C.soft};direction:ltr;}
.content{position:absolute;top:776px;left:65px;width:950px;height:426px;display:flex;flex-direction:column;justify-content:center;}
.arabic{font-family:'Q';direction:rtl;text-align:right;line-height:1.72;color:${C.ink};}
.translation{font-family:'Newsreader';font-style:italic;font-weight:400;color:${C.soft};text-align:left;line-height:1.38;margin-top:30px;direction:ltr;}
.foot{position:absolute;top:1212px;left:65px;width:950px;display:flex;justify-content:space-between;align-items:baseline;direction:rtl;}
.foot .rc{font-family:'PlexAr';font-size:23px;color:${C.soft};}
.foot .hd{font-family:'Newsreader';font-size:23px;color:${C.soft};direction:ltr;}`;
  const body = `
<div class="win"></div>
<div class="mast">${mark(50)}<div class="series">${a.partNo ? `ختمة بصائر · الحلقة ${ar(a.partNo)}` : 'ختمة بصائر'}</div></div>
<div class="rule"></div><div class="prog"></div>
<div class="cap"><div class="cap-ar">${capAr}${a.sajdah ? ' <em>۩ آية سجدة</em>' : ''}</div><div class="cap-en">${esc(a.surahNameEnglish)}${ref ? ' ' + esc(ref) : ''}</div></div>
<div class="content" data-qa-box="content">
  <div class="arabic" id="arabic">${spans}</div>
  <div class="translation" id="translation">${a.translation}</div>
</div>
<div class="foot"><div class="rc">${esc(a.reciterNameArabic)} · ${esc(a.reciterNameEnglish)}</div><div class="hd">${esc(a.handle)}</div></div>`;
  return page({ families: FAM, css, body, safe: REEL_SAFE, fit: { arMax: 118, arMin: 44, arW: 950, arH: 400, enMax: 38, enMin: 26, avail: 426, gap: 30 } });
}

function cover(d) {
  const short = d.words && d.words.length;
  const css = `${markCss}
body{background:${C.paper};}
.mast{position:absolute;top:300px;left:65px;width:950px;display:flex;justify-content:space-between;align-items:center;direction:rtl;}
.series{font-family:'PlexAr';font-size:28px;color:${C.soft};}
.rule{position:absolute;top:384px;left:65px;width:950px;height:1px;background:${C.rule};}
.plate{position:absolute;top:420px;left:65px;width:950px;height:${short ? 470 : 600}px;background:url(${d.bg}) center/cover;}
.blk{position:absolute;top:${short ? 930 : 1060}px;left:65px;width:950px;direction:rtl;}
.sur{font-family:'Amiri';font-weight:700;font-size:150px;line-height:1.1;color:${C.ink};}
.rng{font-family:'PlexAr';font-weight:500;font-size:42px;color:${C.green};margin-top:6px;}
.en{font-family:'Newsreader';font-style:italic;font-size:38px;color:${C.soft};direction:ltr;text-align:left;margin-top:-58px;}
.arabic{font-family:'Q';font-size:66px;line-height:1.75;color:${C.ink};text-align:right;}
.ref{font-family:'PlexAr';font-weight:500;font-size:34px;color:${C.green};margin-top:16px;}
.rc{position:absolute;top:1560px;left:65px;width:950px;display:flex;justify-content:space-between;direction:rtl;font-family:'PlexAr';font-size:28px;color:${C.soft};}`;
  const rng = d.from === d.to ? `الآية ${ar(d.from)}` : `الآيات ${ar(d.from)}–${ar(d.to)}`;
  const body = `
<div class="mast">${mark(60)}<div class="series">${d.partNo ? `ختمة بصائر · الحلقة ${ar(d.partNo)}` : 'تلاوة'}</div></div>
<div class="rule"></div>
<div class="plate"></div>
<div class="blk">${short
    ? `<div class="arabic" id="arabic">${d.words.map((w) => `<span>${w}</span>`).join(' ')}</div><div class="ref">سورة ${esc(d.surahAr)} · ${ar(d.from)}</div>`
    : `<div class="sur">${esc(d.surahAr)}</div><div class="rng">${rng}</div><div class="en">${esc(d.surahEn)} ${d.surahNo}:${d.from}${d.to !== d.from ? '–' + d.to : ''}</div>`}</div>
<div class="rc"><span>${esc(d.reciterAr)}</span><span style="font-family:'Newsreader';font-style:italic;direction:ltr">${esc(d.reciterEn)}</span></div>`;
  return page({ families: FAM, css, body, safe: [65, 240, 1015, 1680] });
}

const prayerCss = `${markCss}
body{background:${C.paper};color:${C.ink};}
.pd,.pw{position:absolute;inset:64px 70px 60px;display:flex;flex-direction:column;direction:rtl;}
.en .pd,.pd.en,.pw.en{direction:ltr;}
.mast{display:flex;justify-content:space-between;align-items:center;padding-bottom:22px;border-bottom:1px solid ${C.rule};direction:rtl;}
.kind{font-family:'PlexAr';font-size:24px;color:${C.soft};}
.en .kind{font-family:'Newsreader';font-style:italic;font-size:26px;}
.date{font-family:'Amiri';font-weight:700;font-size:58px;line-height:1.25;margin-top:36px;}
.en .date{font-family:'Newsreader';font-weight:500;font-size:54px;}
.date2{font-family:'Newsreader';font-style:italic;font-size:28px;color:${C.soft};margin-top:2px;direction:ltr;text-align:right;}
.cals{display:grid;grid-template-columns:1fr 1fr;column-gap:56px;margin-top:40px;}
.cal-t{font-family:'PlexAr';font-weight:500;font-size:25px;line-height:1.35;min-height:68px;}
.en .cal-t{font-family:'Newsreader';font-weight:600;font-size:27px;}
.cal-h{font-family:'Amiri';font-size:27px;color:${C.green};margin:4px 0 12px;}
.en .cal-h{font-family:'Newsreader';font-style:italic;}
.row{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid ${C.rule};padding:13px 0 9px;}
.nm{font-family:'Amiri';font-size:34px;}
.en .nm{font-family:'Newsreader';font-size:31px;}
.tm{font-family:'Newsreader';font-size:46px;font-variant-numeric:tabular-nums lining-nums;direction:ltr;}
.sfx{font-family:'PlexAr';font-size:22px;color:${C.soft};margin-left:6px;}
.en .sfx{font-family:'Newsreader';font-size:20px;}
.row.hl .tm,.row.hl .nm{color:${C.green};}
.foot{margin-top:auto;display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid ${C.rule};padding-top:18px;}
.src{font-family:'PlexAr';font-size:20px;color:${C.soft};max-width:720px;}
.en .src{font-family:'Newsreader';font-size:21px;}
.handle{font-family:'Newsreader';font-size:24px;color:${C.green};direction:ltr;}
.title{font-family:'Amiri';font-weight:700;font-size:50px;line-height:1.25;margin-top:30px;}
.en .title{font-family:'Newsreader';font-weight:500;}
.sub{font-family:'PlexAr';font-size:25px;color:${C.green};margin-top:4px;}
.en .sub{font-family:'Newsreader';font-style:italic;font-size:27px;}
.tbl{margin-top:26px;}
.tr{display:grid;grid-template-columns:200px repeat(6,1fr);align-items:center;border-top:1px solid ${C.rule};padding:14px 0 11px;}
.tr.th{border-top:0;border-bottom:1px solid ${C.ink};padding:0 0 10px;}
.th .c{font-family:'PlexAr';font-weight:500;font-size:23px;text-align:center;color:${C.soft};}
.en .th .c{font-family:'Newsreader';font-style:italic;font-size:24px;}
.th .c.d{text-align:start;}
.c.d b{font-family:'Amiri';font-weight:700;font-size:31px;display:block;line-height:1.1;}
.en .c.d b{font-family:'Newsreader';font-weight:600;font-size:28px;}
.pw:not(.en) .c.d span{font-family:'PlexAr' !important;}
.c.d span.hj{display:block;opacity:.85;}
.c.d span{display:block;font-family:'Newsreader';font-size:21px;color:${C.soft};}
.c.t{font-family:'Newsreader';font-size:34px;text-align:center;font-variant-numeric:tabular-nums lining-nums;direction:ltr;}
.c.t small{display:block;font-family:'PlexAr';font-size:17px;color:${C.soft};line-height:1;}
.en .c.t small{font-family:'Newsreader';}
.c.t.hl{color:${C.green};}
.tr.fri{background:rgba(47,93,80,0.07);}`;

const prayerDaily = (d) => page({ families: FAM, css: prayerCss, body: prayerDailyBody(d, mark(48)), width: 1080, height: 1350 });
const prayerWeekly = (d) => page({ families: FAM, css: prayerCss, body: prayerWeeklyBody(d, mark(46)), width: 1080, height: 1350 });

function verseCard(d) {
  const css = `${markCss}
body{background:${C.paper};color:${C.ink};}
.vc{position:absolute;inset:64px 70px 64px;}
.mast{display:flex;justify-content:space-between;align-items:center;padding-bottom:22px;border-bottom:1px solid ${C.rule};direction:rtl;}
.kind{font-family:'PlexAr';font-size:25px;color:${C.green};}
.content{position:absolute;top:170px;left:0;right:0;height:880px;display:flex;flex-direction:column;justify-content:center;}
.arabic{font-family:'Q';direction:rtl;text-align:right;line-height:1.8;}
.arabic .end{color:${C.green};}
.translation{font-family:'Newsreader';font-style:italic;color:${C.soft};line-height:1.4;margin-top:34px;}
.ref{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;direction:rtl;border-top:1px solid ${C.rule};padding-top:18px;font-family:'PlexAr';font-size:26px;color:${C.soft};}`;
  return page({ families: FAM, css, body: verseCardBody(d, mark(48), `<span>${esc(d.refAr)}</span><span style="font-family:'Newsreader';font-style:italic;direction:ltr">${esc(d.refEn)}</span>`), width: 1080, height: 1350, fit: { arMax: 96, arMin: 40, arW: 940, arH: 640, enMax: 36, enMin: 26, avail: 860, gap: 34 } });
}

function story(d) {
  if (d.kind === 'prayer') {
    const css = prayerCss + `.pd{inset:290px 70px 330px;} .cals{grid-template-columns:1fr;row-gap:36px;} .cal-t{min-height:0;}`;
    return page({ families: FAM, css, body: prayerDailyBody(d, mark(52)), safe: [40, 250, 1040, 1670] });
  }
  const css = `${markCss}
body{background:${C.paper};}
.top{position:absolute;top:260px;left:70px;right:70px;display:flex;justify-content:space-between;align-items:center;direction:rtl;}
.lab{font-family:'PlexAr';font-weight:500;font-size:30px;color:${C.green};}
.plate{position:absolute;top:360px;left:70px;width:940px;height:780px;background:url(${d.bg}) center/cover;}
.sur{position:absolute;top:1180px;left:70px;right:70px;direction:rtl;font-family:'Amiri';font-weight:700;font-size:120px;line-height:1.1;color:${C.ink};}
.rng{position:absolute;top:1330px;left:70px;right:70px;direction:rtl;font-family:'PlexAr';font-size:38px;color:${C.green};}
.rc{position:absolute;top:1395px;left:70px;right:70px;direction:rtl;font-family:'PlexAr';font-size:30px;color:${C.soft};}`;
  const body = `<div class="top">${mark(56)}<div class="lab">تلاوة اليوم · الحلقة ${ar(d.partNo)}</div></div><div class="plate"></div>
<div class="sur">${esc(d.surahAr)}</div><div class="rng">الآيات ${ar(d.from)}–${ar(d.to)} · ${esc(d.surahEn)} ${d.surahNo}:${d.from}–${d.to}</div><div class="rc">${esc(d.reciterAr)}</div>`;
  return page({ families: FAM, css, body, safe: [40, 250, 1040, 1670] });
}

function avatar() {
  const css = `${markCss} body{background:${C.paper};display:flex;align-items:center;justify-content:center;} .wm{font-size:300px;}`;
  return page({ families: FAM, css, body: mark(300), width: 1080, height: 1080 });
}

module.exports = {
  id: 'sakina', nameAr: 'السكينة', nameEn: 'Sakina', textColor: C.ink, darkText: true,
  env: { WAVE: '0', FOOTAGE_SCRIM: '0', FOOTAGE_GRADE: 'eq=saturation=0.82:contrast=0.97:brightness=0.02' },
  overlay, cover, prayerDaily, prayerWeekly, verseCard, story, avatar,
};

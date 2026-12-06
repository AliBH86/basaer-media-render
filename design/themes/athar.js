// Direction C — أثر (Athar): modern Arabic media identity.
// A graphic system rather than an atmosphere: one owned colour (deep emerald), bone type, one flat saffron accent,
// heavy Kufi labels and big numerals, footage turned into an emerald duotone so every frame reads as Basaer.
// Signature: the بصائر block (emerald plate + saffron square, the "trace"). Motion: the duotone footage, a segmented
// progress bar that fills, the saffron word, and the audio wave in saffron.
const { page, wordSpans, ar, esc, REEL_SAFE } = require('../lib');
const { prayerDailyBody, prayerWeeklyBody, verseCardBody } = require('../shared');

const C = { em: '#0F4C43', emD: '#0A332D', bone: '#EFEBE2', saf: '#F2B33D', boneDim: 'rgba(239,235,226,0.72)', ink: '#0B1614' };
const FAM = ['Q', 'ReemKufi', 'NotoKufi', 'Inter'];

const markCss = `
.wm{display:inline-flex;align-items:stretch;direction:rtl;line-height:1;}
.wm b{display:flex;align-items:center;background:${C.em};color:${C.bone};font-family:'ReemKufi';font-weight:700;padding:.16em .34em .26em;}
.wm i{display:block;width:.62em;background:${C.saf};}
.wm.on-em b{background:${C.bone};color:${C.em};}`;
const mark = (px, onEm) => `<span class="wm${onEm ? ' on-em' : ''}" style="font-size:${px}px"><b>بصائر</b><i></i></span>`;

function overlay(a) {
  const ref = a.refText !== undefined ? a.refText : `${a.surahNumber}:${a.ayahNumber}`;
  const fill = Math.max(0, Math.min(1, a.progressFraction));
  const spans = wordSpans(a.arabicWords, a.highlightIndex, (on) => `color:${on ? C.saf : C.bone}`);
  const segs = 24, lit = Math.round(fill * segs);
  const css = `${markCss}
.top{position:absolute;top:292px;left:65px;width:950px;height:66px;display:flex;justify-content:space-between;align-items:center;direction:rtl;}
.refbox{text-align:left;direction:ltr;}
.refbox .a{font-family:'NotoKufi';font-weight:700;font-size:30px;color:${C.bone};direction:rtl;text-shadow:0 1px 10px rgba(0,0,0,.5);}
.refbox .e{font-family:'Inter';font-weight:600;font-size:21px;color:${C.boneDim};margin-top:2px;text-shadow:0 1px 8px rgba(0,0,0,.5);}
.seg{position:absolute;top:380px;left:65px;width:950px;height:8px;display:flex;flex-direction:row-reverse;gap:4px;}
.seg span{flex:1;background:rgba(239,235,226,.28);} .seg span.on{background:${C.saf};}
.panel{position:absolute;top:410px;left:0;width:1080px;height:760px;background:rgba(10,51,45,.92);}
.panel::before{content:'';position:absolute;top:0;right:65px;width:180px;height:8px;background:${C.saf};}
.content{position:absolute;top:440px;left:105px;width:870px;height:700px;display:flex;flex-direction:column;justify-content:center;align-items:center;}
.arabic{font-family:'Q';direction:rtl;text-align:center;line-height:1.78;}
.translation{font-family:'Inter';font-weight:400;color:${C.boneDim};text-align:center;line-height:1.36;margin-top:30px;}
.sj{position:absolute;top:1146px;left:65px;width:950px;text-align:center;}
.sj span{background:${C.saf};color:${C.ink};font-family:'NotoKufi';font-weight:700;font-size:22px;padding:2px 14px;}
.bot{position:absolute;top:1186px;left:65px;width:950px;display:flex;justify-content:space-between;align-items:center;direction:rtl;}
.bot .rc{font-family:'NotoKufi';font-weight:600;font-size:24px;color:${C.bone};text-shadow:0 1px 10px rgba(0,0,0,.6);}
.bot .hd{font-family:'Inter';font-weight:700;font-size:23px;color:${C.bone};direction:ltr;text-shadow:0 1px 10px rgba(0,0,0,.6);}`;
  const ayahAr = ref ? 'الآية ' + ar(ref.split(' ')[0].split(':')[1] || '') : '';
  const body = `
<div class="top">${mark(38)}<div class="refbox"><div class="a">سورة ${esc(a.surahNameArabic)}${ayahAr ? ' · ' + ayahAr : ''}</div><div class="e">${esc(a.surahNameEnglish)}${ref ? ' · ' + esc(ref) : ''}</div></div></div>
<div class="seg">${Array.from({ length: segs }, (_, i) => `<span${i < lit ? ' class="on"' : ''}></span>`).join('')}</div>
<div class="panel"></div>
<div class="content" data-qa-box="content">
  <div class="arabic" id="arabic">${spans}</div>
  <div class="translation" id="translation">${a.translation}</div>
</div>
${a.sajdah ? '<div class="sj"><span>۩ آية سجدة</span></div>' : ''}
<div class="bot"><div class="rc">${esc(a.reciterNameArabic)}${a.partNo ? ' · الحلقة ' + ar(a.partNo) : ''}</div><div class="hd">${esc(a.handle)}</div></div>`;
  return page({ families: FAM, css, body, safe: REEL_SAFE, fit: { arMax: 120, arMin: 44, arW: 870, arH: 560, enMax: 38, enMin: 26, avail: 700, gap: 30 } });
}

const duo = (url) => `background:${C.emD} url(${url}) center/cover;filter:grayscale(1) contrast(1.1) brightness(1.25);`;

function cover(d) {
  const short = d.words && d.words.length;
  const css = `${markCss}
body{background:${C.em};}
.img{position:absolute;left:0;right:0;top:1060px;bottom:0;${duo(d.bg)}}
.tint{position:absolute;left:0;right:0;top:1060px;bottom:0;background:${C.em};mix-blend-mode:multiply;opacity:.62;}
.tint2{position:absolute;left:0;right:0;top:1060px;bottom:0;background:${C.saf};mix-blend-mode:screen;opacity:.10;}
.mk{position:absolute;top:300px;right:65px;}
.kick{position:absolute;top:318px;left:65px;font-family:'NotoKufi';font-weight:600;font-size:30px;color:${C.boneDim};}
.num{position:absolute;top:400px;right:65px;font-family:'NotoKufi';font-weight:900;font-size:330px;line-height:1;color:${C.saf};direction:rtl;}
.sur{position:absolute;top:800px;right:65px;left:65px;direction:rtl;font-family:'NotoKufi';font-weight:800;font-size:96px;line-height:1.15;color:${C.bone};}
.rng{position:absolute;top:935px;right:65px;direction:rtl;font-family:'NotoKufi';font-weight:500;font-size:44px;color:${C.boneDim};}
.strip{position:absolute;top:1520px;left:65px;background:${C.bone};color:${C.ink};font-family:'Inter';font-weight:700;font-size:32px;padding:14px 24px;}
.content{position:absolute;top:410px;left:65px;width:950px;height:370px;display:flex;align-items:flex-start;}
.arabic{font-family:'Q';font-size:70px;line-height:1.8;color:${C.bone};direction:rtl;text-align:right;width:100%;}`;
  const rng = d.from === d.to ? `الآية ${ar(d.from)}` : `الآيات ${ar(d.from)}–${ar(d.to)}`;
  const body = `<div class="img"></div><div class="tint"></div><div class="tint2"></div>
<div class="mk">${mark(50, true)}</div><div class="kick">${d.partNo ? 'ختمة بصائر' : 'تلاوة'}</div>
${short ? `<div class="content"><div class="arabic" id="arabic">${d.words.map((w) => `<span>${w}</span>`).join(' ')}</div></div>` : `<div class="num">${ar(d.partNo || d.from)}</div>`}
<div class="sur">سورة ${esc(d.surahAr)}</div><div class="rng">${rng}</div>
<div class="strip">${esc(d.surahEn)} ${d.surahNo}:${d.from}${d.to !== d.from ? '–' + d.to : ''} · ${esc(d.reciterEn)}</div>`;
  return page({ families: FAM, css, body, safe: [65, 240, 1015, 1680] });
}

const prayerCss = `${markCss}
body{background:${C.em};color:${C.bone};}
.pd,.pw{position:absolute;inset:64px 66px 56px;display:flex;flex-direction:column;direction:rtl;}
.pd.en,.pw.en{direction:ltr;}
.mast{display:flex;justify-content:space-between;align-items:center;direction:rtl;}
.kind{font-family:'NotoKufi';font-weight:600;font-size:26px;color:${C.boneDim};}
.en .kind{font-family:'Inter';font-weight:600;font-size:25px;}
.date{font-family:'NotoKufi';font-weight:800;font-size:56px;line-height:1.3;margin-top:34px;}
.en .date{font-family:'Inter';font-weight:800;font-size:54px;letter-spacing:-.5px;}
.date2{font-family:'Inter';font-weight:500;font-size:28px;color:${C.boneDim};direction:ltr;text-align:right;}
.cals{display:grid;grid-template-columns:1fr 1fr;column-gap:24px;margin-top:30px;}
.cal{background:${C.emD};padding:22px 26px 14px;}
.cal-t{font-family:'NotoKufi';font-weight:700;font-size:23px;line-height:1.45;min-height:68px;}
.en .cal-t{font-family:'Inter';font-weight:700;font-size:24px;line-height:1.3;}
.cal-h{display:inline-block;background:${C.saf};color:${C.ink};font-family:'NotoKufi';font-weight:700;font-size:21px;padding:2px 12px;margin:8px 0 10px;}
.en .cal-h{font-family:'Inter';}
.row{display:flex;justify-content:space-between;align-items:baseline;padding:11px 0 7px;border-top:1px solid rgba(239,235,226,.14);}
.nm{font-family:'NotoKufi';font-weight:500;font-size:29px;}
.en .nm{font-family:'Inter';font-weight:500;font-size:28px;}
.tm{font-family:'Inter';font-weight:800;font-size:46px;font-variant-numeric:tabular-nums;direction:ltr;letter-spacing:-1px;}
.sfx{font-family:'NotoKufi';font-weight:500;font-size:19px;color:${C.boneDim};margin-left:6px;letter-spacing:0;}
.en .sfx{font-family:'Inter';}
.row.hl .tm{color:${C.saf};}
.foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding-top:16px;}
.src{font-family:'NotoKufi';font-size:19px;color:${C.boneDim};max-width:700px;}
.en .src{font-family:'Inter';font-size:20px;}
.handle{font-family:'Inter';font-weight:700;font-size:24px;color:${C.saf};direction:ltr;}
.title{font-family:'NotoKufi';font-weight:800;font-size:48px;line-height:1.3;margin-top:26px;}
.en .title{font-family:'Inter';font-weight:800;}
.sub{display:inline-block;align-self:flex-start;background:${C.saf};color:${C.ink};font-family:'NotoKufi';font-weight:700;font-size:23px;padding:2px 14px;margin-top:6px;}
.en .sub{font-family:'Inter';}
.tbl{margin-top:22px;background:${C.emD};padding:8px 18px;}
.tr{display:grid;grid-template-columns:190px repeat(6,1fr);align-items:center;padding:13px 0 10px;border-top:1px solid rgba(239,235,226,.14);}
.tr.th{border-top:0;padding:6px 0 10px;}
.th .c{font-family:'NotoKufi';font-weight:700;font-size:21px;text-align:center;color:${C.saf};}
.en .th .c{font-family:'Inter';font-size:22px;}
.th .c.d{text-align:start;}
.c.d b{display:block;font-family:'NotoKufi';font-weight:700;font-size:27px;line-height:1.2;}
.en .c.d b{font-family:'Inter';}
.pw:not(.en) .c.d span{font-family:'NotoKufi' !important;}
.c.d span.hj{display:block;opacity:.85;}
.c.d span{display:block;font-family:'Inter';font-size:19px;color:${C.boneDim};}
.c.t{font-family:'Inter';font-weight:700;font-size:32px;text-align:center;font-variant-numeric:tabular-nums;direction:ltr;letter-spacing:-.5px;}
.c.t small{display:block;font-family:'NotoKufi';font-weight:500;font-size:15px;color:${C.boneDim};line-height:1.1;letter-spacing:0;}
.en .c.t small{font-family:'Inter';}
.c.t.hl{color:${C.saf};}
.tr.fri{background:rgba(242,179,61,.12);}`;

const prayerDaily = (d) => page({ families: FAM, css: prayerCss, body: prayerDailyBody(d, mark(40, true)), width: 1080, height: 1350 });
const prayerWeekly = (d) => page({ families: FAM, css: prayerCss, body: prayerWeeklyBody(d, mark(36, true)), width: 1080, height: 1350 });

function verseCard(d) {
  const css = `${markCss}
body{background:${C.em};color:${C.bone};}
.vc{position:absolute;inset:64px 66px 64px;}
.mast{display:flex;justify-content:space-between;align-items:center;direction:rtl;}
.kind{background:${C.saf};color:${C.ink};font-family:'NotoKufi';font-weight:700;font-size:23px;padding:3px 14px;}
.content{position:absolute;top:150px;left:0;right:0;height:930px;background:${C.emD};padding:40px 44px;display:flex;flex-direction:column;justify-content:center;}
.arabic{font-family:'Q';direction:rtl;text-align:center;line-height:1.8;}
.arabic .end{color:${C.saf};}
.translation{font-family:'Inter';color:${C.boneDim};text-align:center;line-height:1.4;margin-top:28px;}
.ref{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;direction:rtl;font-family:'NotoKufi';font-weight:600;font-size:26px;}`;
  return page({ families: FAM, css, body: verseCardBody(d, mark(40, true), `<span>${esc(d.refAr)}</span><span style="font-family:'Inter';direction:ltr">${esc(d.refEn)}</span>`), width: 1080, height: 1350, fit: { arMax: 96, arMin: 40, arW: 860, arH: 620, enMax: 34, enMin: 24, avail: 840, gap: 28 } });
}

function story(d) {
  if (d.kind === 'prayer') {
    const css = prayerCss + `.pd{inset:280px 66px 320px;} .cals{grid-template-columns:1fr;row-gap:20px;} .cal-t{min-height:0;}`;
    return page({ families: FAM, css, body: prayerDailyBody(d, mark(44, true)), safe: [40, 250, 1040, 1670] });
  }
  const css = `${markCss}
body{background:${C.em};}
.img{position:absolute;left:0;right:0;top:980px;bottom:0;${duo(d.bg)}}
.tint{position:absolute;left:0;right:0;top:980px;bottom:0;background:${C.em};mix-blend-mode:multiply;opacity:.62;}
.mk{position:absolute;top:280px;right:66px;}
.lab{position:absolute;top:410px;right:66px;background:${C.saf};color:${C.ink};font-family:'NotoKufi';font-weight:700;font-size:30px;padding:4px 16px;}
.num{position:absolute;top:500px;right:60px;font-family:'NotoKufi';font-weight:900;font-size:260px;line-height:1;color:${C.saf};}
.sur{position:absolute;top:800px;right:66px;font-family:'NotoKufi';font-weight:800;font-size:84px;color:${C.bone};direction:rtl;}`;
  const body = `<div class="img"></div><div class="tint"></div><div class="mk">${mark(54, true)}</div><div class="lab">تلاوة اليوم</div>
<div class="num">${ar(d.partNo)}</div><div class="sur">سورة ${esc(d.surahAr)} ${ar(d.from)}–${ar(d.to)}</div>`;
  return page({ families: FAM, css, body, safe: [40, 250, 1040, 1670] });
}

function avatar() {
  const css = `${markCss} body{background:${C.em};display:flex;align-items:center;justify-content:center;}`;
  return page({ families: FAM, css, body: mark(190, true), width: 1080, height: 1080 });
}

module.exports = {
  id: 'athar', nameAr: 'أثر', nameEn: 'Athar', textColor: C.bone, darkText: false,
  env: { FOOTAGE_SCRIM: '0.45', BARS_COLOR: '0xF2B33D', FOOTAGE_GRADE: 'hue=s=0,eq=contrast=1.12:brightness=-0.03,colorbalance=rs=-0.10:gs=0.04:bs=0.00:rm=-0.10:gm=0.05:bm=0.01:rh=0.02:gh=0.03:bh=-0.03' },
  overlay, cover, prayerDaily, prayerWeekly, verseCard, story, avatar,
};

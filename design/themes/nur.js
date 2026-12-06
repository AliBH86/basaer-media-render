// Direction B — نور (Nur): cinematic spirituality.
// Full-bleed footage, graded low and warm, closed in by a deep vignette as if the viewer stood in a dim room facing a
// lit doorway. No panels, no frames. The recited word does not change colour so much as catch the light (a soft glow).
// Signature: a single vertical sliver of light above بصائر, set in Ruqaa. Motion: the slow push-in of the footage and
// the light moving from word to word; nothing else moves.
const { page, wordSpans, ar, esc, REEL_SAFE } = require('../lib');
const { prayerDailyBody, prayerWeeklyBody, verseCardBody } = require('../shared');

const C = { light: '#FBF3E4', warm: '#FFE2B0', dim: 'rgba(251,243,228,0.70)', night: '#07090B', ember: '#E9B872' };
const FAM = ['Q', 'Amiri', 'Ruqaa', 'Cormorant'];

const markCss = `
.wm{display:inline-flex;flex-direction:column;align-items:center;gap:.22em;font-family:'Ruqaa';font-weight:400;color:${C.light};line-height:1;}
.wm i{display:block;width:2px;height:1.5em;background:linear-gradient(180deg,rgba(255,226,176,0),${C.warm} 55%,rgba(255,226,176,0));box-shadow:0 0 14px 2px rgba(255,214,150,.55);}
.wm.row{flex-direction:row-reverse;gap:.4em;} .wm.row i{height:1.2em;}`;
const mark = (px, row) => `<span class="wm${row ? ' row' : ''}" style="font-size:${px}px"><i></i><span>بصائر</span></span>`;
const vignette = `radial-gradient(120% 75% at 50% 46%, rgba(7,9,11,0) 38%, rgba(7,9,11,.55) 70%, rgba(7,9,11,.92) 100%)`;

function overlay(a) {
  const ref = a.refText !== undefined ? a.refText : `${a.surahNumber}:${a.ayahNumber}`;
  const spans = wordSpans(a.arabicWords, a.highlightIndex, (on) => on
    ? `color:${C.warm};text-shadow:0 0 22px rgba(255,214,150,.85),0 0 4px rgba(255,226,176,.6)`
    : `color:${C.light};opacity:.80;text-shadow:0 2px 16px rgba(0,0,0,.6)`);
  const ayahAr = ref ? ar(ref.split(' ')[0].split(':')[1] || '') : '';
  const css = `${markCss}
.vig{position:absolute;inset:0;background:${vignette};}
.shade{position:absolute;left:0;right:0;top:400px;height:900px;background:radial-gradient(85% 55% at 50% 50%, rgba(7,9,11,.66) 0%, rgba(7,9,11,.58) 55%, rgba(7,9,11,0) 100%);}
.mk{position:absolute;top:292px;left:0;width:100%;display:flex;justify-content:center;}
.content{position:absolute;top:520px;left:90px;width:900px;height:600px;display:flex;flex-direction:column;justify-content:center;align-items:center;}
.arabic{font-family:'Q';direction:rtl;text-align:center;line-height:1.95;}
.translation{font-family:'Cormorant';font-style:italic;font-weight:500;color:${C.dim};text-align:center;line-height:1.32;margin-top:34px;max-width:820px;text-shadow:0 2px 12px rgba(0,0,0,.7);}
.ref{position:absolute;top:1136px;text-shadow:0 1px 10px rgba(0,0,0,.8);left:0;width:100%;text-align:center;font-family:'Amiri';font-size:30px;color:${C.dim};direction:rtl;}
.ref b{font-weight:400;color:${C.ember};}
.ref2{position:absolute;top:1190px;left:0;width:100%;text-align:center;font-family:'Cormorant';font-weight:600;font-size:26px;letter-spacing:1px;color:rgba(251,243,228,.72);text-shadow:0 1px 10px rgba(0,0,0,.8);}`;
  const body = `
<div class="vig"></div><div class="shade"></div>
<div class="mk">${mark(62)}</div>
<div class="content" data-qa-box="content">
  <div class="arabic" id="arabic">${spans}</div>
  <div class="translation" id="translation">${a.translation}</div>
</div>
<div class="ref">سورة ${esc(a.surahNameArabic)}${ayahAr ? ` · <b>${ayahAr}</b>` : ''}${a.sajdah ? ' · ۩ آية سجدة' : ''} · ${esc(a.reciterNameArabic)}</div>
<div class="ref2">${esc(a.surahNameEnglish)}${ref ? ' ' + esc(ref) : ''} · ${esc(a.reciterNameEnglish)} · ${esc(a.handle)}</div>`;
  return page({ families: FAM, css, body, safe: REEL_SAFE, fit: { arMax: 124, arMin: 44, arW: 900, arH: 470, enMax: 40, enMin: 28, avail: 600, gap: 34 } });
}

function cover(d) {
  const short = d.words && d.words.length;
  const css = `${markCss}
body{background:${C.night} url(${d.bg}) center/cover;}
.grade{position:absolute;inset:0;background:rgba(10,8,4,.38);mix-blend-mode:multiply;}
.vig{position:absolute;inset:0;background:${vignette};}
.mk{position:absolute;top:330px;width:100%;display:flex;justify-content:center;}
.sur{position:absolute;top:700px;width:100%;text-align:center;font-family:'Ruqaa';font-size:210px;line-height:1.2;color:${C.light};text-shadow:0 0 40px rgba(255,214,150,.45);}
.rng{position:absolute;top:1010px;width:100%;text-align:center;font-family:'Amiri';font-size:46px;color:${C.ember};direction:rtl;}
.en{position:absolute;top:1090px;width:100%;text-align:center;font-family:'Cormorant';font-style:italic;font-size:40px;color:${C.dim};}
.content{position:absolute;top:640px;left:110px;width:860px;height:640px;display:flex;align-items:center;justify-content:center;}
.arabic{font-family:'Q';font-size:78px;line-height:1.9;color:${C.light};text-align:center;direction:rtl;text-shadow:0 0 26px rgba(255,214,150,.35);}
.part{position:absolute;top:1520px;width:100%;text-align:center;font-family:'Amiri';font-size:32px;color:${C.dim};direction:rtl;}`;
  const rng = d.from === d.to ? `الآية ${ar(d.from)}` : `الآيات ${ar(d.from)} – ${ar(d.to)}`;
  const body = `<div class="grade"></div><div class="vig"></div><div class="mk">${mark(72)}</div>
${short ? `<div class="content"><div class="arabic" id="arabic">${d.words.map((w) => `<span>${w}</span>`).join(' ')}</div></div><div class="rng" style="top:1310px">سورة ${esc(d.surahAr)} · ${ar(d.from)}</div>`
    : `<div class="sur">${esc(d.surahAr)}</div><div class="rng">${rng}</div><div class="en">${esc(d.surahEn)} ${d.surahNo}:${d.from}${d.to !== d.from ? '–' + d.to : ''}</div>`}
<div class="part">${d.partNo ? `ختمة بصائر · ${ar(d.partNo)}` : 'تلاوة'} · ${esc(d.reciterAr)}</div>`;
  return page({ families: FAM, css, body, safe: [65, 240, 1015, 1680] });
}

const prayerCss = `${markCss}
body{background:radial-gradient(110% 80% at 50% 0%, #1A1712 0%, ${C.night} 70%);color:${C.light};}
.pd,.pw{position:absolute;inset:70px 80px 64px;display:flex;flex-direction:column;direction:rtl;}
.pd.en,.pw.en{direction:ltr;}
.mast{display:flex;flex-direction:column;align-items:center;gap:8px;}
.kind{font-family:'Amiri';font-size:26px;color:${C.dim};}
.en .kind{font-family:'Cormorant';font-style:italic;font-size:30px;}
.date{font-family:'Ruqaa';font-size:62px;text-align:center;margin-top:18px;color:${C.warm};text-shadow:0 0 24px rgba(255,214,150,.35);}
.en .date{font-family:'Cormorant';font-weight:500;font-style:italic;font-size:58px;}
.date2{font-family:'Cormorant';font-style:italic;font-size:30px;color:${C.dim};text-align:center;direction:ltr;}
.cals{display:grid;grid-template-columns:1fr 1fr;column-gap:70px;margin-top:34px;}
.cal-t{font-family:'Amiri';font-size:26px;line-height:1.35;color:${C.dim};text-align:center;min-height:70px;}
.en .cal-t{font-family:'Cormorant';font-size:28px;font-weight:600;}
.cal-h{font-family:'Amiri';font-size:26px;color:${C.ember};text-align:center;margin:2px 0 14px;}
.en .cal-h{font-family:'Cormorant';font-style:italic;font-size:28px;}
.row{display:flex;justify-content:space-between;align-items:baseline;padding:12px 0 8px;border-bottom:1px solid rgba(251,243,228,.10);}
.nm{font-family:'Amiri';font-size:34px;color:${C.dim};}
.en .nm{font-family:'Cormorant';font-size:34px;font-weight:500;}
.tm{font-family:'Cormorant';font-weight:600;font-size:50px;color:${C.light};direction:ltr;font-variant-numeric:lining-nums;}
.sfx{font-family:'Amiri';font-size:22px;color:${C.dim};margin-left:6px;}
.en .sfx{font-family:'Cormorant';font-size:24px;}
.row.hl .tm{color:${C.warm};text-shadow:0 0 18px rgba(255,214,150,.6);}
.foot{margin-top:auto;text-align:center;}
.src{font-family:'Amiri';font-size:21px;color:rgba(251,243,228,.5);}
.en .src{font-family:'Cormorant';font-size:23px;}
.handle{font-family:'Cormorant';font-size:26px;letter-spacing:2px;color:${C.ember};margin-top:6px;direction:ltr;}
.title{font-family:'Ruqaa';font-size:54px;text-align:center;margin-top:16px;color:${C.warm};}
.en .title{font-family:'Cormorant';font-style:italic;font-weight:500;}
.sub{font-family:'Amiri';font-size:26px;color:${C.dim};text-align:center;}
.en .sub{font-family:'Cormorant';font-style:italic;font-size:29px;}
.tbl{margin-top:24px;}
.tr{display:grid;grid-template-columns:190px repeat(6,1fr);align-items:center;padding:13px 0 10px;border-bottom:1px solid rgba(251,243,228,.10);}
.tr.th{padding:0 0 10px;border-bottom:1px solid rgba(255,226,176,.45);}
.th .c{font-family:'Amiri';font-size:23px;text-align:center;color:${C.ember};}
.en .th .c{font-family:'Cormorant';font-weight:600;font-size:25px;}
.th .c.d{text-align:start;}
.c.d b{display:block;font-family:'Amiri';font-weight:400;font-size:30px;line-height:1.1;}
.en .c.d b{font-family:'Cormorant';font-weight:600;}
.pw:not(.en) .c.d span{font-family:'Amiri' !important;}
.c.d span.hj{display:block;opacity:.85;}
.c.d span{display:block;font-family:'Cormorant';font-size:22px;color:${C.dim};}
.c.t{font-family:'Cormorant';font-weight:600;font-size:36px;text-align:center;direction:ltr;font-variant-numeric:lining-nums;}
.c.t small{display:block;font-family:'Amiri';font-size:17px;color:${C.dim};line-height:1;}
.en .c.t small{font-family:'Cormorant';font-size:19px;}
.c.t.hl{color:${C.warm};}
.tr.fri{background:linear-gradient(90deg,rgba(255,226,176,0),rgba(255,226,176,.08),rgba(255,226,176,0));}`;

const prayerDaily = (d) => page({ families: FAM, css: prayerCss, body: prayerDailyBody(d, mark(36)), width: 1080, height: 1350 });
const prayerWeekly = (d) => page({ families: FAM, css: prayerCss, body: prayerWeeklyBody(d, mark(30, true)), width: 1080, height: 1350 });

function verseCard(d) {
  const css = `${markCss}
body{background:radial-gradient(100% 70% at 50% 40%, #241D14 0%, ${C.night} 72%);color:${C.light};}
.vc{position:absolute;inset:70px 80px 70px;}
.mast{display:flex;flex-direction:column;align-items:center;gap:10px;}
.kind{font-family:'Amiri';font-size:26px;color:${C.ember};}
.content{position:absolute;top:240px;left:0;right:0;height:820px;display:flex;flex-direction:column;justify-content:center;align-items:center;}
.arabic{font-family:'Q';direction:rtl;text-align:center;line-height:1.95;text-shadow:0 0 24px rgba(255,214,150,.25);}
.arabic .end{color:${C.ember};}
.translation{font-family:'Cormorant';font-style:italic;font-weight:500;color:${C.dim};text-align:center;line-height:1.35;margin-top:30px;}
.ref{position:absolute;bottom:0;left:0;right:0;text-align:center;font-family:'Amiri';font-size:28px;color:${C.dim};direction:rtl;}`;
  return page({ families: FAM, css, body: verseCardBody(d, mark(34), `${esc(d.refAr)} · <span style="font-family:'Cormorant';font-style:italic">${esc(d.refEn)}</span>`), width: 1080, height: 1350, fit: { arMax: 100, arMin: 40, arW: 920, arH: 620, enMax: 40, enMin: 28, avail: 800, gap: 30 } });
}

function story(d) {
  if (d.kind === 'prayer') {
    const css = prayerCss + `.pd{inset:280px 80px 320px;} .cals{grid-template-columns:1fr;row-gap:34px;} .cal-t{min-height:0;}`;
    return page({ families: FAM, css, body: prayerDailyBody(d, mark(44)), safe: [40, 250, 1040, 1670] });
  }
  const css = `${markCss}
body{background:${C.night} url(${d.bg}) center/cover;}
.grade{position:absolute;inset:0;background:rgba(10,8,4,.35);}
.vig{position:absolute;inset:0;background:${vignette};}
.mk{position:absolute;top:300px;width:100%;display:flex;justify-content:center;}
.lab{position:absolute;top:640px;width:100%;text-align:center;font-family:'Amiri';font-size:38px;color:${C.ember};}
.sur{position:absolute;top:720px;width:100%;text-align:center;font-family:'Ruqaa';font-size:200px;line-height:1.2;color:${C.light};text-shadow:0 0 40px rgba(255,214,150,.45);}
.rng{position:absolute;top:1030px;width:100%;text-align:center;font-family:'Amiri';font-size:44px;color:${C.dim};direction:rtl;}`;
  const body = `<div class="grade"></div><div class="vig"></div><div class="mk">${mark(58)}</div><div class="lab">تلاوة اليوم · ${ar(d.partNo)}</div>
<div class="sur">${esc(d.surahAr)}</div><div class="rng">الآيات ${ar(d.from)} – ${ar(d.to)} · ${esc(d.reciterAr)}</div>`;
  return page({ families: FAM, css, body, safe: [40, 250, 1040, 1670] });
}

function avatar() {
  const css = `${markCss} body{background:radial-gradient(70% 70% at 50% 45%, #2A2216 0%, ${C.night} 75%);display:flex;align-items:center;justify-content:center;} .wm{font-size:230px;}`;
  return page({ families: FAM, css, body: mark(230), width: 1080, height: 1080 });
}

module.exports = {
  id: 'nur', nameAr: 'نور', nameEn: 'Nur', textColor: C.light, darkText: false,
  env: { WAVE: '0', FOOTAGE_SCRIM: '0', FOOTAGE_GRADE: 'eq=brightness=-0.13:contrast=1.1:saturation=0.75,colorbalance=rs=0.05:gs=0.01:bs=-0.06:rh=0.03:bh=-0.04' },
  overlay, cover, prayerDaily, prayerWeekly, verseCard, story, avatar,
};

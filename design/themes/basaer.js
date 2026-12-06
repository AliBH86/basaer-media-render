// Phase 2B — the unified Basaer identity (one brand, every format).
// Wordmark: the Sakina بصائر (Amiri Bold) refined into a lockup, with the reed-pen rhombus (the nuqta) as the one
// signature. The rhombus recurs as the brand's only ornament: separator, episode frame, progress head, row marker.
// Palette: deep emerald, warm ivory, midnight, restrained muted gold. Type: Amiri Quran for the Quran only; Amiri for
// display Arabic; IBM Plex Sans Arabic for labels, numerals and data; Newsreader for English.
// Reels: Nur's full-bleed cinematic footage, graded lighter, with contrast held by a local soft shade behind the text
// (not by darkening the whole frame); no waveform; a gold hairline with a rhombus head as the only moving mark.
// Stills on ivory (dua, dhikr, prayer) carry the same lockup, rules and rhombus, so feed and grid read as one brand.
const { page, wordSpans, ar, esc, REEL_SAFE } = require('../lib');
const { prayerDailyBody, prayerWeeklyBody, verseCardBody } = require('../shared');

const C = {
  em: '#0F4A3F', emD: '#0A3530', ivory: '#F5F0E6', ivory2: '#ECE5D6', mid: '#0C141A', gold: '#B59A5F', goldL: '#DCC48E',
  ink: '#17211E', inkSoft: 'rgba(23,33,30,0.74)', rule: 'rgba(23,33,30,0.14)',
  lt: '#F7F2E8', ltSoft: 'rgba(247,242,232,0.86)', ltDim: 'rgba(247,242,232,0.72)',
};
const FAM = ['Q', 'Amiri', 'PlexAr', 'Newsreader'];

// The lockup. tone: 'lt' (on footage / midnight / emerald) or 'ink' (on ivory). The rhombus sits on the baseline at
// the word's end (its left, in RTL), sized and spaced as a nuqta, always in muted gold.
const markCss = `
.wm{display:inline-flex;align-items:baseline;gap:.13em;direction:rtl;font-family:'Amiri';font-weight:700;line-height:1;letter-spacing:0;}
.wm i{display:inline-block;width:.17em;height:.17em;background:${C.gold};transform:translateY(-.02em) rotate(45deg);flex:none;}
.wm.lt{color:${C.lt};} .wm.ink{color:${C.ink};} .wm.em{color:${C.em};}
.rh{display:inline-block;width:.38em;height:.38em;background:${C.gold};transform:rotate(45deg);margin:0 .55em;vertical-align:.12em;}`;
const mark = (px, tone = 'lt') => `<span class="wm ${tone}" style="font-size:${px}px">بصائر<i></i></span>`;
const RH = '<span class="rh"></span>';

// Episode frame: a thin gold rhombus around the part number (the nuqta, enlarged). Identifies the episode at grid
// size without dominating the cover.
const epCss = `
.ep{position:relative;display:flex;align-items:center;justify-content:center;}
.ep::before{content:'';position:absolute;width:var(--s);height:var(--s);border:2px solid ${C.gold};transform:rotate(45deg);}
.ep b{position:relative;font-family:'PlexAr';font-weight:500;color:${C.lt};font-variant-numeric:tabular-nums;}`;
const ep = (n, size, font) => `<div class="ep" style="--s:${size}px;width:${size * 1.42}px;height:${size * 1.42}px"><b style="font-size:${font}px">${ar(n)}</b></div>`;

const vignette = `radial-gradient(125% 80% at 50% 46%, rgba(12,20,26,0) 46%, rgba(12,20,26,.34) 74%, rgba(12,20,26,.72) 100%)`;
const shadow = 'text-shadow:0 1px 3px rgba(12,20,26,.55),0 2px 18px rgba(12,20,26,.55)';

function overlay(a) {
  const ref = a.refText !== undefined ? a.refText : `${a.surahNumber}:${a.ayahNumber}`;
  const fill = Math.max(0, Math.min(1, a.progressFraction));
  const spans = wordSpans(a.arabicWords, a.highlightIndex, (on) => on
    ? `color:${C.goldL};text-shadow:0 0 18px rgba(220,196,142,.55),0 2px 14px rgba(12,20,26,.6)`
    : `color:${C.lt};${shadow}`);
  const ayahs = ref ? (ref.split(' ')[0].split(':')[1] || '') : '';
  const ayahAr = ayahs ? (ayahs.includes('-') ? 'الآيات ' : 'الآية ') + ayahs.split('-').map(ar).join('–') : '';
  const css = `${markCss}
.vig{position:absolute;inset:0;background:${vignette};}
.shade{display:none;} /* text protection is adaptive per shot (FOOTAGE_ADAPTIVE in footage_background.js) */
.top{position:absolute;top:300px;left:0;width:100%;display:flex;flex-direction:column;align-items:center;gap:6px;${shadow};}
.series{font-family:'PlexAr';font-weight:500;font-size:29px;color:${C.ltSoft};direction:rtl;}
.content{position:absolute;top:448px;left:80px;width:920px;height:668px;display:flex;flex-direction:column;justify-content:center;align-items:center;}
.arabic{font-family:'Q';direction:rtl;text-align:center;line-height:1.9;}
.translation{text-wrap:pretty;font-family:'Newsreader';font-weight:400;color:${C.ltSoft};text-align:center;line-height:1.4;margin-top:30px;max-width:900px;${shadow};}
.ref{position:absolute;top:1122px;left:0;width:100%;text-align:center;font-family:'PlexAr';font-weight:500;font-size:34px;color:${C.goldL};direction:rtl;${shadow};}
.ref2{position:absolute;top:1176px;left:0;width:100%;text-align:center;font-family:'Newsreader';font-weight:500;font-size:31px;color:${C.ltSoft};${shadow};}
.bar{position:absolute;top:1240px;left:240px;width:600px;height:2px;background:rgba(247,242,232,.22);}
.bar i{position:absolute;right:0;top:0;height:2px;width:${(fill * 600).toFixed(1)}px;background:${C.gold};}
.bar b{position:absolute;top:-5px;right:${(fill * 600 - 6).toFixed(1)}px;width:12px;height:12px;background:${C.gold};transform:scale(.8) rotate(45deg);}`;
  const body = `
<div class="vig"></div><div class="shade"></div>
<div class="top">${mark(56)}<div class="series">${a.partNo ? `ختمة بصائر${RH}الحلقة ${ar(a.partNo)}` : 'تلاوة'}</div></div>
<div class="content" data-qa-box="content">
  <div class="arabic" id="arabic">${spans}</div>
  <div class="translation" id="translation">${a.translation}</div>
</div>
<div class="ref">سورة ${esc(a.surahNameArabic)}${ayahAr ? RH + ayahAr : ''}${a.sajdah ? RH + '۩ آية سجدة' : ''}</div>
<div class="ref2">${esc(a.surahNameEnglish)}${ref ? ' ' + esc(ref) : ''} · ${esc(a.reciterNameEnglish)} · <span style="font-family:'PlexAr'">${esc(a.reciterNameArabic)}</span></div>
<div class="bar"><i></i><b></b></div>`;
  return page({ families: FAM, css, body, safe: REEL_SAFE, fit: { arMax: 116, arMin: 44, arW: 920, arH: 470, enMax: 40, enMin: 30, avail: 664, gap: 30, balance: true } });
}

// Reel cover: Nur's cinematic frame + a structured episode identity. Everything that matters sits inside the 3:4
// profile-grid crop (y 240-1680); the episode rhombus, surah and ayah range are readable at grid size.
function cover(d) {
  const short = d.words && d.words.length;
  const rng = d.from === d.to ? `الآية ${ar(d.from)}` : `الآيات ${ar(d.from)}–${ar(d.to)}`;
  const css = `${markCss}${epCss}
body{background:${C.mid} url(${d.bg}) center/cover;}
.grade{position:absolute;inset:0;background:rgba(12,20,26,.26);}
.vig{position:absolute;inset:0;background:${vignette};}
.low{position:absolute;left:0;right:0;top:300px;height:1100px;background:radial-gradient(80% 50% at 50% 50%, rgba(12,20,26,.54) 0%, rgba(12,20,26,.36) 60%, rgba(12,20,26,0) 100%);}
.top{position:absolute;top:300px;left:0;width:100%;display:flex;flex-direction:column;align-items:center;gap:12px;${shadow};}
.series{font-family:'PlexAr';font-weight:500;font-size:30px;color:${C.ltSoft};direction:rtl;}
.eplab{position:absolute;top:520px;left:0;width:100%;text-align:center;font-family:'PlexAr';font-weight:500;font-size:31px;color:${C.goldL};${shadow};}
.epw{position:absolute;top:572px;left:0;width:100%;display:flex;justify-content:center;}
.sur{position:absolute;top:840px;left:0;width:100%;text-align:center;font-family:'Amiri';font-weight:700;font-size:132px;line-height:1.15;color:${C.lt};${shadow};}
.rng{position:absolute;top:1022px;left:0;width:100%;text-align:center;font-family:'PlexAr';font-weight:600;font-size:50px;color:${C.goldL};direction:rtl;${shadow};}
.en{position:absolute;top:1110px;left:0;width:100%;text-align:center;font-family:'Newsreader';font-weight:500;font-size:40px;color:${C.lt};${shadow};}
.content{position:absolute;top:500px;left:100px;width:880px;height:560px;display:flex;align-items:center;justify-content:center;}
.arabic{font-family:'Q';font-size:80px;line-height:1.9;color:${C.lt};text-align:center;direction:rtl;${shadow};}
.rc{position:absolute;top:1556px;left:0;width:100%;text-align:center;font-family:'PlexAr';font-weight:500;font-size:32px;color:${C.ltSoft};direction:rtl;${shadow};}`;
  const body = `<div class="grade"></div><div class="vig"></div><div class="low"></div>
<div class="top">${mark(72)}<div class="series">${d.partNo ? 'ختمة بصائر' : 'تلاوة'}</div></div>
${short
    ? `<div class="content"><div class="arabic" id="arabic">${d.words.map((w) => `<span>${w}</span>`).join(' ')}</div></div><div class="rng" style="top:1100px">سورة ${esc(d.surahAr)}${RH}${rng}</div><div class="en" style="top:1172px">${esc(d.surahEn)} ${d.surahNo}:${d.from}</div>`
    : `<div class="eplab">الحلقة</div><div class="epw">${ep(d.partNo, 160, 92)}</div>
<div class="sur">سورة ${esc(d.surahAr)}</div><div class="rng">${rng}</div><div class="en">${esc(d.surahEn)} ${d.surahNo}:${d.from}${d.to !== d.from ? '–' + d.to : ''}</div>`}
<div class="rc">${esc(d.reciterAr)}${RH}<span style="font-family:'Newsreader'">${esc(d.reciterEn)}</span></div>`;
  return page({ families: FAM, css, body, safe: [65, 240, 1015, 1680] });
}

// Prayer cards: Sakina's ivory editorial page with Athar's functional hierarchy. Two calendars side by side, each
// headed by an emerald band (name + its own Hijri date); large names and times; a gold rhombus marks any prayer whose
// time differs between the calendars, so the difference is visible at a glance.
const prayerCss = `${markCss}
body{background:${C.ivory};color:${C.ink};}
.pd,.pw{position:absolute;inset:60px 64px 54px;display:flex;flex-direction:column;direction:rtl;}
.pd.en,.pw.en{direction:ltr;}
.mast{display:flex;justify-content:space-between;align-items:center;padding-bottom:20px;border-bottom:1px solid ${C.rule};direction:rtl;}
.kind{font-family:'PlexAr';font-weight:500;font-size:25px;color:${C.em};}
.en .kind{font-family:'PlexAr';}
.date{font-family:'Amiri';font-weight:700;font-size:58px;line-height:1.2;margin-top:28px;}
.en .date{font-family:'Newsreader';font-weight:500;font-size:56px;}
.date2{font-family:'Newsreader';font-size:30px;color:${C.inkSoft};direction:ltr;text-align:right;margin-top:4px;}
.cals{display:grid;grid-template-columns:1fr 1fr;column-gap:26px;margin-top:30px;}
.cal-t{background:${C.em};color:${C.lt};font-family:'PlexAr';font-weight:500;font-size:24px;line-height:1.35;padding:16px 22px 4px;min-height:96px;display:flex;align-items:center;}
.en .cal-t{font-size:24px;}
.cal-h{background:${C.em};color:${C.goldL};font-family:'PlexAr';font-weight:500;font-size:27px;padding:0 22px 16px;margin-bottom:6px;}
.row{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid ${C.rule};padding:34px 8px 30px;}
.nm{font-family:'PlexAr';font-weight:500;font-size:37px;display:flex;align-items:center;gap:12px;}
.tm{font-family:'PlexAr';font-weight:500;font-size:64px;line-height:1.05;font-variant-numeric:tabular-nums lining-nums;direction:ltr;}
.sfx{font-family:'PlexAr';font-size:22px;color:${C.inkSoft};margin-left:6px;}
.row.df .nm::after{content:'';width:12px;height:12px;background:${C.gold};transform:rotate(45deg);}
.row.df .tm{color:${C.em};}
.foot{margin-top:auto;display:flex;justify-content:space-between;align-items:center;border-top:1px solid ${C.rule};padding-top:16px;gap:24px;}
.src{font-family:'PlexAr';font-size:23px;color:rgba(23,33,30,.84);max-width:760px;line-height:1.4;}
.handle{font-family:'Newsreader';font-size:25px;color:${C.em};direction:ltr;white-space:nowrap;}
.title{font-family:'Amiri';font-weight:700;font-size:50px;line-height:1.2;margin-top:24px;}
.en .title{font-family:'Newsreader';font-weight:500;}
.sub{font-family:'PlexAr';font-weight:500;font-size:26px;color:${C.em};margin-top:6px;}
.tbl{margin-top:22px;}
.tr{display:grid;grid-template-columns:196px repeat(6,1fr);align-items:center;border-bottom:1px solid ${C.rule};padding:21px 0 19px;}
.tr.th{background:${C.em};border:0;padding:12px 0;}
.th .c{font-family:'PlexAr';font-weight:500;font-size:22px;text-align:center;color:${C.lt};}
.th .c.d{text-align:start;padding-inline-start:14px;}
.c.d{padding-inline-start:14px;}
.c.d b{display:block;font-family:'PlexAr';font-weight:500;font-size:27px;line-height:1.15;}
.c.d span{display:block;font-family:'PlexAr' !important;font-size:21px;color:rgba(23,33,30,.8);line-height:1.3;}
.c.d span.hj{color:${C.em};font-weight:500;}
.c.d span.oc{color:#7A5B20;font-size:19px;}
.pw.en .tr{grid-template-columns:250px repeat(6,1fr);}
.pw.en .c.d span{font-size:19px;}
.c.t{font-family:'PlexAr';font-weight:500;font-size:40px;text-align:center;font-variant-numeric:tabular-nums lining-nums;direction:ltr;line-height:1.05;}
.c.t small{display:block;font-size:16px;color:${C.inkSoft};font-weight:400;}
.c.t.hl{color:${C.em};}
.tr.fri{background:rgba(181,154,95,.13);}`;

// mark the prayers whose time differs between the two calendars (data-driven; today: Maghrib)
function markDiffs(d) {
  if (!d.cals || d.cals.length !== 2) return d;
  const diff = d.cals[0].rows.map((r, i) => r[1] !== d.cals[1].rows[i][1] || r[2] !== d.cals[1].rows[i][2]);
  return { ...d, cals: d.cals.map((c) => ({ ...c, rows: c.rows.map((r, i) => [r[0], r[1], r[2], diff[i]]) })) };
}
const dailyHtml = (d, extraCss = '', safe) => page({ families: FAM, css: prayerCss.replace(/\.row\.hl/g, '.row.df') + extraCss, body: prayerDailyBody(markDiffs(d), mark(46, 'ink')).replace(/class="row hl"/g, 'class="row df"'), width: 1080, height: safe ? 1920 : 1350, safe });
const prayerDaily = (d) => dailyHtml(d);
const prayerWeekly = (d) => page({ families: FAM, css: prayerCss, body: prayerWeeklyBody(d, mark(44, 'ink')), width: 1080, height: 1350 });

// Dua / dhikr: Sakina's ivory page, the lockup and rule; verified Quran text only; larger, upright translation.
function verseCard(d) {
  const css = `${markCss}
body{background:${C.ivory};color:${C.ink};}
.vc{position:absolute;inset:60px 70px 60px;}
.mast{display:flex;justify-content:space-between;align-items:center;padding-bottom:20px;border-bottom:1px solid ${C.rule};direction:rtl;}
.kind{font-family:'PlexAr';font-weight:500;font-size:25px;color:${C.em};}
.content{position:absolute;top:150px;left:0;right:0;height:930px;display:flex;flex-direction:column;justify-content:center;}
.arabic{font-family:'Q';direction:rtl;text-align:center;line-height:1.85;color:${C.ink};}
.arabic .end{color:${C.em};}
.translation{text-wrap:pretty;font-family:'Newsreader';font-weight:400;color:${C.inkSoft};line-height:1.45;margin-top:36px;text-align:center;}
.ref{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;align-items:center;direction:rtl;border-top:1px solid ${C.rule};padding-top:18px;font-family:'PlexAr';font-weight:500;font-size:28px;color:${C.em};}`;
  return page({ families: FAM, css, body: verseCardBody(d, mark(46, 'ink'), `<span>${esc(d.refAr)}</span><span style="font-family:'Newsreader';font-weight:400;color:${C.inkSoft};direction:ltr">${esc(d.refEn)}</span>`), width: 1080, height: 1350, fit: { arMax: 100, arMin: 40, arW: 940, arH: 640, enMax: 38, enMin: 30, avail: 900, gap: 36 } });
}

function story(d) {
  if (d.kind === 'prayer') return dailyHtml(d, `.pd{inset:300px 64px 270px;} .cals{margin-top:48px;} .row{padding:33px 8px 29px;} .tm{font-size:66px;} .nm{font-size:38px;} .date{font-size:64px;}`, [40, 250, 1040, 1670]);
  const css = `${markCss}${epCss}
body{background:${C.mid} url(${d.bg}) center/cover;}
.grade{position:absolute;inset:0;background:rgba(12,20,26,.30);}
.vig{position:absolute;inset:0;background:${vignette};}
.top{position:absolute;top:300px;left:0;width:100%;display:flex;flex-direction:column;align-items:center;gap:12px;${shadow};}
.lab{font-family:'PlexAr';font-size:30px;color:${C.ltSoft};}
.epw{position:absolute;top:600px;left:0;width:100%;display:flex;justify-content:center;}
.sur{position:absolute;top:900px;left:0;width:100%;text-align:center;font-family:'Amiri';font-weight:700;font-size:136px;line-height:1.15;color:${C.lt};${shadow};}
.rng{position:absolute;top:1086px;left:0;width:100%;text-align:center;font-family:'PlexAr';font-weight:500;font-size:46px;color:${C.goldL};direction:rtl;${shadow};}
.rc{position:absolute;top:1160px;left:0;width:100%;text-align:center;font-family:'PlexAr';font-size:32px;color:${C.ltSoft};direction:rtl;${shadow};}`;
  const body = `<div class="grade"></div><div class="vig"></div>
<div class="top">${mark(64)}<div class="lab">تلاوة اليوم${RH}الحلقة ${ar(d.partNo)}</div></div>
<div class="epw">${ep(d.partNo, 160, 88)}</div>
<div class="sur">سورة ${esc(d.surahAr)}</div><div class="rng">الآيات ${ar(d.from)}–${ar(d.to)}</div><div class="rc">${esc(d.reciterAr)}${RH}<span style="font-family:'Newsreader'">${esc(d.reciterEn)}</span></div>`;
  return page({ families: FAM, css, body, safe: [40, 250, 1040, 1670] });
}

// Profile-picture concepts, all from the same lockup, sized for the circular crop (the word fills ~62% of the
// circle's width so it survives 32 px).
const AVATARS = {
  'avatar-emerald': { bg: C.em, tone: 'lt', note: 'Ivory wordmark on emerald, gold nuqta' },
  'avatar-ivory': { bg: C.ivory, tone: 'em', note: 'Emerald wordmark on ivory, gold nuqta' },
  'avatar-midnight': { bg: C.mid, tone: 'lt', note: 'Ivory wordmark on midnight, gold nuqta' },
  'avatar-emerald-ring': { bg: C.em, tone: 'lt', ring: true, note: 'Emerald, with a fine gold ring inside the circular crop' },
};
function avatar(key = 'avatar-emerald') {
  const v = AVATARS[key];
  // wordmark sized to ~76% of the circle so it still reads at 32 px (tested at 320/150/110/56/32/22 px)
  const css = `${markCss} body{background:${v.bg};display:flex;align-items:center;justify-content:center;} .wm{transform:translateY(-4%);}
.ring{position:absolute;left:64px;top:64px;width:952px;height:952px;border-radius:50%;border:5px solid ${C.gold};opacity:.85;}`;
  return page({ families: FAM, css, body: (v.ring ? '<div class="ring"></div>' : '') + mark(v.ring ? 380 : 410, v.tone), width: 1080, height: 1080 });
}

module.exports = {
  id: 'basaer', nameAr: 'بصائر', nameEn: 'Basaer (unified)', textColor: C.lt, darkText: false, supportBox: [150, 1112, 780, 116],
  env: { WAVE: '0', FOOTAGE_SCRIM: '0', FOOTAGE_GRADE: 'eq=brightness=-0.03:contrast=1.04:saturation=0.94,colorbalance=rs=0.02:bs=-0.02', FOOTAGE_ADAPTIVE: '1', ADAPT_BOX: '80,440,920,820', ADAPT_BOX2: '150,1112,780,116' },
  overlay, cover, prayerDaily, prayerWeekly, verseCard, story, avatar, AVATARS,
};

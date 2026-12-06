// Shared markup for the still formats (prayer cards, verse cards). Each direction skins it with its own CSS and
// adds its own signature pieces; the markup is shared so the data path stays identical across directions.
const { ar, esc } = require('./lib');

function prayerDailyBody(d, mark) {
  return `
<div class="pd ${d.lang}">
  <div class="mast">${mark}<div class="kind">${d.lang === 'ar' ? 'مواقيت الصلاة · البحرين' : 'Prayer times · Bahrain'}</div></div>
  <div class="date">${esc(d.date1)}</div>${d.date2 ? `<div class="date2">${esc(d.date2)}</div>` : ''}
  <div class="cals">${d.cals.map((c) => `
    <div class="cal">
      <div class="cal-t">${esc(c.title)}</div>
      <div class="cal-h">${esc(c.hijri)}</div>
      ${c.rows.map((r) => `<div class="row${r[3] ? ' hl' : ''}"><span class="nm">${esc(r[0])}</span><span class="tm">${esc(r[1])}<span class="sfx">${esc(r[2])}</span></span></div>`).join('')}
    </div>`).join('')}
  </div>
  <div class="foot"><div class="src">${esc(d.src)}</div><div class="handle">@basaer.media.bh</div></div>
</div>`;
}

function prayerWeeklyBody(d, mark) {
  return `
<div class="pw ${d.lang}">
  <div class="mast">${mark}<div class="kind">${esc(d.kind)}</div></div>
  <div class="title">${esc(d.title)}</div>
  <div class="sub">${esc(d.sub)}</div>
  <div class="tbl">
    <div class="tr th"><div class="c d">${d.lang === 'ar' ? 'اليوم' : 'Day'}</div>${d.heads.map((h) => `<div class="c">${esc(h)}</div>`).join('')}</div>
    ${d.days.map((x) => `<div class="tr${x.fri ? ' fri' : ''}"><div class="c d"><b>${esc(x.name)}</b><span>${esc(x.date)}</span><span class="hj">${esc(x.hijri)}</span>${x.occ ? `<span class="oc">${esc(x.occ)}</span>` : ''}</div>${x.times.map((t, i) => `<div class="c t${i === 4 && d.hlMaghrib ? ' hl' : ''}">${esc(t[0])}<small>${esc(t[1])}</small></div>`).join('')}</div>`).join('')}
  </div>
  <div class="foot"><div class="src">${esc(d.src)}</div><div class="handle">@basaer.media.bh</div></div>
</div>`;
}

// Verse card (Quranic dua / dhikr): the words come straight from the API, drawn as spans like the Reels.
function verseCardBody(d, mark, refLine) {
  return `
<div class="vc">
  <div class="mast">${mark}<div class="kind">${esc(d.labelAr)} · ${esc(d.labelEn)}</div></div>
  <div class="content" data-qa-box="content">
    <div class="arabic" id="arabic">${d.ayahs.map((a) => a.words.map((w) => `<span>${w.replace(/ /g, ' ')}</span>`).join(' ') + ` <span class="end">﴿${ar(a.n)}﴾</span>`).join(' ')}</div>
    <div class="translation" id="translation">${esc(d.translation)}</div>
  </div>
  <div class="ref">${refLine}</div>
</div>`;
}

module.exports = { prayerDailyBody, prayerWeeklyBody, verseCardBody };

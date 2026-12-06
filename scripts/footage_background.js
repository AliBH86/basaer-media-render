// FOOTAGE BACKGROUND (owner-approved 2026-10-10): real-footage background for render_reel.js (style 'footage') from the
// approved clip library data/footage_library.json (owner-picked Pexels clips, checked frame by frame: no people, no writing
// or calligraphy, no logos; stored on R2 already 1080x1920 and brand-graded). Cuts land on ayah starts (and the
// Bismillah -> first ayah join); any piece longer than MAX_SHOT is split so no shot overstays. The mood runs night -> dusk ->
// day -> dusk -> night, opens and ends on a mosque at night, and never repeats a clip inside a Reel; FOOTAGE_SEED (set by
// render_reel.js from the passage) moves the starting point so consecutive Reels open on different clips. A navy scrim is
// baked in behind the text area so footage never fights the Arabic. Any failure here makes render_reel.js fall back to the
// procedural 'mist' background, so a Reel is always produced.
//
// Usage: FOOTAGE_SEED=<n> CHROME_BIN=... node scripts/footage_background.js <timeline.json> <out.mp4>
const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const [, , tlPath, outPath] = process.argv;
// FOOTAGE_STYLE=energetic (owner, 2026-10-13: "more energetic, our reels feel cold"): short shots with a steady push-in,
// a warmer and brighter grade, a lighter scrim and quick white-flash cuts. Unset = the calm approved look.
const ENERGETIC = process.env.FOOTAGE_STYLE === 'energetic';
// FOOTAGE_STYLE=warm (Quran Reels sample, 2026-10-13): the calm identity kept (soft fades, same scrim), with a warmer
// grade, a slow push-in and ~5 s shots instead of 6.5 s.
const WARM = process.env.FOOTAGE_STYLE === 'warm';
const W = 1080, H = 1920, FPS = 30, XF = ENERGETIC ? 0.35 : 0.6, MAX_SHOT = Number(process.env.FOOTAGE_MAX_SHOT) || (ENERGETIC ? 3.4 : WARM ? 5 : 6.5); // FOOTAGE_MAX_SHOT: calmer, longer shots for a slow item
const CHROME = process.env.CHROME_BIN || 'google-chrome';
// FOOTAGE_SCRIM / FOOTAGE_GRADE (design lab only, 2026-12-06): scrim strength (0 = none) and an extra ffmpeg grade.
// Unset = the production look, unchanged.
const cfg = { scrim: process.env.FOOTAGE_SCRIM !== undefined && process.env.FOOTAGE_SCRIM !== '' ? Number(process.env.FOOTAGE_SCRIM) : 1.15 };
const GRADE = process.env.FOOTAGE_GRADE ? ',' + process.env.FOOTAGE_GRADE : '';
// FOOTAGE_ADAPTIVE=1 (design lab only, 2026-12-07): text protection measured per shot instead of one fixed shade.
// Each graded shot is sampled inside the text area; the 90th-percentile linear luminance there decides how much of a soft
// local shade that shot gets: just enough for the text target (ivory text >= ADAPT_TARGET:1), never less than a whisper,
// never more than ADAPT_MAX. Dark shots stay as they are; only bright skies/water get darkened, and only behind the text.
// The shade dissolves with the shots. Unset = production, unchanged.
const ADAPT = process.env.FOOTAGE_ADAPTIVE === '1';
const ADAPT_BOX = (process.env.ADAPT_BOX || '80,440,920,720').split(',').map(Number); // x,y,w,h of the text area
// ADAPT_BOX2: the thin reference/reciter lines, measured on their own so small lights behind them are not averaged away
const ADAPT_BOX2 = process.env.ADAPT_BOX2 ? process.env.ADAPT_BOX2.split(',').map(Number) : null;
const ADAPT_DARK = Number(process.env.ADAPT_DARK || 0.03);
const ADAPT_TARGET = Number(process.env.ADAPT_TARGET || 5.6), ADAPT_MIN = Number(process.env.ADAPT_MIN || 0.06), ADAPT_MAX = Number(process.env.ADAPT_MAX || 0.82);
const TEXT_LUM = 0.87, SHADE_LUM = 0.006; // ivory #F7F2E8 and midnight #0C141A, relative luminance
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
function measure(file, len, pre = '', box = ADAPT_BOX, pct = 0.9) {
  // worst sampled frame decides (one bright second is enough to fail the text), at 1/4 resolution so small lights count
  const [x, y, w, h] = box, sw = 230, shh = Math.round(h * sw / w), N = 12;
  const buf = execSync(`ffmpeg -nostdin -loglevel error -i "${file}" -vf "${pre}fps=${(N / len).toFixed(4)},crop=${w}:${h}:${x}:${y},scale=${sw}:${shh}" -f rawvideo -pix_fmt rgb24 -`, { maxBuffer: 256 << 20, shell: '/bin/bash' });
  const fsz = sw * shh * 3, frames = [];
  for (let o = 0; o + fsz <= buf.length; o += fsz) {
    const L = [];
    for (let i = o; i < o + fsz; i += 3) L.push(0.2126 * lin(buf[i]) + 0.7152 * lin(buf[i + 1]) + 0.0722 * lin(buf[i + 2]));
    L.sort((a, b) => a - b);
    frames.push({ p90: L[Math.floor(L.length * pct)], median: L[Math.floor(L.length / 2)] });
  }
  if (!frames.length) return { p90: 0, median: 0 };
  return { p90: Math.max(...frames.map((f) => f.p90)), median: frames.map((f) => f.median).sort((a, b) => a - b)[frames.length >> 1] };
}
const adaptLog = [];
const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'cine-bg-'));
const sh = (cmd) => { console.log('+ ' + cmd.slice(0, 240)); return execSync(cmd, { stdio: ['ignore', 'pipe', 'inherit'], shell: '/bin/bash' }).toString(); };
const ff = (args) => sh(`ffmpeg -nostdin -loglevel error -y ${args}`);
const TOTAL = tl.durationSec + 0.5;

// 1. cut points: ayah starts (the first ayah's start is where the Bismillah ends), then split long pieces
const starts = tl.ayahs.map((a) => a.ayahStartMs / 1000).filter((s) => s > 0.5);
const raw = [0, ...starts, TOTAL];
const cuts = [0];
for (let i = 1; i < raw.length; i++) {
  const a = raw[i - 1], b = raw[i], n = Math.ceil((b - a) / MAX_SHOT);
  for (let k = 1; k <= n; k++) cuts.push(+(a + (b - a) * k / n).toFixed(3));
}
const pieces = cuts.slice(0, -1).map((c, i) => ({ start: i === 0 ? 0 : c - XF / 2, end: i === cuts.length - 2 ? TOTAL : cuts[i + 1] + XF / 2 }));
console.log(`footage: ${pieces.length} shots over ${TOTAL.toFixed(2)}s, cuts at ${cuts.slice(1, -1).join(', ')}`);

// 1b. shots from the approved library (see the header).
{
  const lib = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'footage_library.json'), 'utf8'));
  const seed = Number(process.env.FOOTAGE_SEED || 1);
  // FOOTAGE_ARC (series Reels, 2026-10-11): a comma list of pools matching the words of that part; unset = the Khatm arc.
  let ARC = process.env.FOOTAGE_ARC ? process.env.FOOTAGE_ARC.split(',').map((p) => p.trim()).filter(Boolean) : ['mosqueN', 'skyN', 'lake', 'dusk', 'mosqueN', 'sea', 'day', 'stream', 'mosqueD', 'valley', 'dusk', 'skyDusk', 'mosqueN', 'snow', 'seaNight', 'skyN', 'mosqueN'];
  // FOOTAGE_ARC_ROTATE=1 (nature Reels/Shorts, owner 2026-10-21: "new scenes so it will not be boring"): start the arc at a
  // seed-dependent pool, so consecutive videos open on different kinds of scene instead of always the first pool.
  if (process.env.FOOTAGE_ARC && process.env.FOOTAGE_ARC_ROTATE === '1') { const r = (seed * 7) % ARC.length; ARC = ARC.slice(r).concat(ARC.slice(0, r)); }
  const pools = {};
  for (const c of lib.clips) (pools[c.pool] = pools[c.pool] || []).push(c);
  const used = new Set(), next = {};
  const pick = (pool) => {
    const list = pools[pool] || [];
    for (let k = 0; k < list.length; k++) {
      next[pool] = (next[pool] ?? (seed * 3) % list.length);
      const c = list[(next[pool] + k) % list.length];
      if (!used.has(c.id)) { used.add(c.id); next[pool] = (next[pool] + k + 1) % list.length; return c; }
    }
    return null;
  };
  // the last piece echoes the opening pool so the Reel ends where it began (unless the arc names a pool for every shot)
  const echo = !process.env.FOOTAGE_ARC || ARC.length < pieces.length;
  const arc = pieces.map((_, i) => (echo && i === pieces.length - 1 && pieces.length > 2 ? (process.env.FOOTAGE_ARC ? ARC[0] : 'mosqueN') : ARC[i % ARC.length]));
  cfg.shots = arc.map((pool, i) => {
    // with FOOTAGE_ARC an emptied pool repeats its own clip rather than borrowing another pool's
    const c = pick(pool) || (process.env.FOOTAGE_ARC && pools[pool] ? pools[pool][0] : null) || pick('dusk') || pick('skyN') || pick('day') || pick('mosqueD') || pick('mosqueN') || lib.clips[(seed + i) % lib.clips.length];
    return { src: lib.base + c.id + '-vertical.mp4', _what: c.what + ' [' + pool + ']', at: 0.3 + ((seed + i) % 3) };
  });
}
// the local shades (2B): (1) a soft full-width band over the Arabic + translation, feathered top and bottom;
// (2) a separate, narrower soft strip behind the reference/reciter lines, so a bright object low in the frame (a floodlit
// minaret) only darkens where those thin lines sit, not the whole text area. Opacity of each is set per shot in ffmpeg.
const _shades = {};
function shadePng(box, kind) {
  if (_shades[kind]) return _shades[kind];
  const [x, y, w, h] = box, f = path.join(work, `shade_${kind}.html`), png = path.join(work, `shade_${kind}.png`);
  const bg = kind === 'band'
    ? `linear-gradient(180deg, rgba(12,20,26,0) ${y - 170}px, rgba(12,20,26,.92) ${y - 20}px, rgba(12,20,26,1) ${y + 80}px, rgba(12,20,26,1) ${y + h - 40}px, rgba(12,20,26,.9) ${y + h + 10}px, rgba(12,20,26,0) ${y + h + 120}px)`
    : `linear-gradient(180deg, rgba(12,20,26,0) ${y - 70}px, rgba(12,20,26,1) ${y}px, rgba(12,20,26,1) ${y + h}px, rgba(12,20,26,0) ${y + h + 70}px);-webkit-mask-image:linear-gradient(90deg, transparent ${Math.max(0, x - 110)}px, #000 ${x}px, #000 ${x + w}px, transparent ${x + w + 110}px)`;
  fs.writeFileSync(f, `<html><body style="margin:0;width:${W}px;height:${H}px;background:transparent"><div style="position:absolute;inset:0;background:${bg}"></div></body></html>`);
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-'));
  sh(`"${CHROME}" --headless --disable-gpu --hide-scrollbars --default-background-color=00000000 --window-size=${W},${H} --user-data-dir="${prof}" --screenshot="${png}" "file://${f}" 2>&1 | tail -1`);
  return (_shades[kind] = png);
}
// 2. one segment per piece
const segs = [];
const cache = {};
for (const [i, p] of pieces.entries()) {
  const s = cfg.shots[i % cfg.shots.length], len = p.end - p.start;
  if (!cache[s.src]) { cache[s.src] = path.join(work, `src_${Object.keys(cache).length}.mp4`); if (process.env.R2_BASAER_ENDPOINT && s.src.startsWith('https://basaer-media.ahbrandsbh.com/')) sh(`node "${path.join(__dirname, 'r2_download.js')}" "${cache[s.src]}" "${s.src}"`); else sh(`curl -sSL --fail -o "${cache[s.src]}" "${s.src}"`); }
  const src = cache[s.src];
  const full = Number(sh(`ffprobe -v error -show_entries format=duration -of csv=p=0 "${src}"`));
  if (full - (s.at || 0) < len) s.at = Math.max(0, full - len - 0.1);
  const avail = full - (s.at || 0) - 0.05;
  // a clip shorter than its piece is slowed (sky, water and silhouettes read well slower); never sped up
  const slow = Math.max(1, len / avail);
  if (slow > 2.5) throw new Error(`shot ${i} (${s._what}) is too short: ${avail.toFixed(2)}s for ${len.toFixed(2)}s`);
  const drift = (i % 2 ? 1 : -1) * 36;
  const seg = path.join(work, `seg_${i}.mp4`);
  // energetic: a steady push-in (every third shot pulls out), warmer and brighter; calm: the slow side drift
  const z = i % 3 === 2 ? `(1.16-0.14*t/${len.toFixed(3)})` : `(1.02+0.14*t/${len.toFixed(3)})`;
  const zw = `(1.02+0.08*t/${len.toFixed(3)})`;
  const move = ENERGETIC
    ? `scale=w='trunc(${W}*${z}/2)*2':h=-2:eval=frame,crop=${W}:${H}:(iw-${W})/2:(ih-${H})/2,eq=brightness=0.03:saturation=1.18:contrast=1.06,colorbalance=rs=0.06:gs=0.02:bs=-0.06:rm=0.05:bm=-0.04`
    : WARM
    ? `scale=w='trunc(${W}*${zw}/2)*2':h=-2:eval=frame,crop=${W}:${H}:(iw-${W})/2:(ih-${H})/2,eq=brightness=0.02:saturation=1.1:contrast=1.04,colorbalance=rs=0.05:gs=0.015:bs=-0.05:rm=0.04:bm=-0.03`
    : `scale=-2:${H + 110},crop=${W}:${H}:x='(iw-${W})/2+${drift}*(t/${len.toFixed(3)}-0.5)':y='(ih-${H})/2+24*(t/${len.toFixed(3)}-0.5)'`;
  ff(`-ss ${s.at || 0} -i "${src}" -an -vf "setpts=${slow.toFixed(4)}*PTS,${move}${GRADE},fps=${FPS},format=yuv420p,setsar=1" ` +
    `-t ${len.toFixed(3)} -c:v libx264 -crf 17 -preset veryfast "${seg}"`);
  if (ADAPT) {
    // alpha a so that (1-a)*p90 + a*SHADE_LUM <= limit, where limit is the background luminance giving ADAPT_TARGET:1
    let m = measure(seg, len);
    const limit = (TEXT_LUM + 0.05) / ADAPT_TARGET - 0.05;
    // night shots (2B refinement): a dark shot is lifted (gamma, midtones only) instead of being left murky; the lift is
    // reduced if it would push the text area past what a light shade can protect.
    let lift = 0;
    if (m.median < ADAPT_DARK) {
      for (const g of [1.22, 1.14, 1.07]) {
        const ml = measure(seg, len, `eq=gamma=${g},`);
        if (ml.p90 <= limit * 1.6 || g === 1.07) { m = ml; lift = g; break; }
      }
    }
    const needOf = (p) => (p > limit ? (p - limit) / (p - SHADE_LUM) : 0);
    const a = Math.min(ADAPT_MAX, Math.max(ADAPT_MIN, needOf(m.p90)));
    // reference strip: the band fades out over the reference lines (about 40% of its strength left there), so the strip adds
    // only the remaining opacity the lines need: (1-0.4a)(1-a2) <= 1-n2
    let a2 = 0;
    if (ADAPT_BOX2) { const m2 = measure(seg, len, lift ? `eq=gamma=${lift},` : '', ADAPT_BOX2, 0.97); m.p90ref = m2.p90; const n2 = needOf(m2.p90); if (n2 > 0) a2 = Math.min(0.9, 1 - (1 - n2) / Math.max(0.1, 1 - 0.4 * a)); }
    const shaded = path.join(work, `segA_${i}.mp4`);
    const strip = a2 > 0 ? ` -loop 1 -i "${shadePng(ADAPT_BOX2, 'ref')}"` : '';
    const fc = `[0:v]${lift ? `eq=gamma=${lift}:saturation=1.04` : 'null'}[b];[1:v]format=rgba,colorchannelmixer=aa=${a.toFixed(3)}[s];[b][s]overlay=shortest=1[c]` +
      (a2 > 0 ? `;[2:v]format=rgba,colorchannelmixer=aa=${a2.toFixed(3)}[s2];[c][s2]overlay=shortest=1,format=yuv420p` : ';[c]format=yuv420p');
    ff(`-i "${seg}" -loop 1 -i "${shadePng(ADAPT_BOX, 'band')}"${strip} -filter_complex "${fc}" -t ${len.toFixed(3)} -c:v libx264 -crf 17 -preset veryfast "${shaded}"`);
    adaptLog.push({ shot: i, what: s._what, lift, p90: +m.p90.toFixed(4), p90ref: m.p90ref !== undefined ? +m.p90ref.toFixed(4) : null, median: +m.median.toFixed(4), shade: +a.toFixed(3), refStrip: +a2.toFixed(3), contrastBefore: +((TEXT_LUM + 0.05) / (m.p90 + 0.05)).toFixed(2) });
    console.log(`adaptive shot ${i}: p90 ${m.p90.toFixed(3)} -> shade ${a.toFixed(2)}`);
    segs.push(shaded);
  } else segs.push(seg);
  console.log(`shot ${i}: ${s._what} ${len.toFixed(2)}s${slow > 1 ? ` (slowed x${slow.toFixed(2)})` : ''}`);
}

// 3. scrim behind the text area (same gradient as the 9 s cinematic tests)
const scrimHtml = path.join(work, 'scrim.html'), scrim = path.join(work, 'scrim.png');
const k = cfg.scrim * (ENERGETIC ? 0.72 : 1), al = (x) => Math.min(0.92, x * k).toFixed(2);
fs.writeFileSync(scrimHtml, `<html><body style="margin:0;width:${W}px;height:${H}px;background:linear-gradient(180deg,
  rgba(11,31,42,${al(0.20)}) 0px, rgba(11,31,42,${al(0.38)}) 280px, rgba(11,31,42,${al(0.55)}) 560px, rgba(11,31,42,${al(0.55)}) 1180px,
  rgba(11,31,42,${al(0.18)}) 1420px, rgba(11,31,42,0.0) 1650px, rgba(11,31,42,${al(0.35)}) 1920px)"></body></html>`);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'chrome-'));
sh(`"${CHROME}" --headless --disable-gpu --hide-scrollbars --default-background-color=00000000 --window-size=${W},${H} --user-data-dir="${prof}" --screenshot="${scrim}" "file://${scrimHtml}" 2>&1 | tail -1`);

// 4. dissolves on the cuts, scrim on top, exact length
let chain = '', prev = '[0:v]';
for (let j = 1; j < segs.length; j++) { chain += `${prev}[${j}:v]xfade=transition=${ENERGETIC ? 'fadewhite' : 'fade'}:duration=${XF}:offset=${(cuts[j] - XF / 2).toFixed(3)}[x${j}];`; prev = `[x${j}]`; }
chain += `${prev}[${segs.length}:v]overlay[bg]`;
ff(`${segs.map((s) => `-i "${s}"`).join(' ')} -i "${scrim}" -filter_complex "${chain}" -map "[bg]" -t ${TOTAL.toFixed(3)} -r ${FPS} -c:v libx264 -crf 17 -preset veryfast -pix_fmt yuv420p "${outPath}"`);
if (ADAPT) fs.writeFileSync(process.env.ADAPT_LOG || path.join(path.dirname(outPath), 'footage_adaptive.json'), JSON.stringify({ target: ADAPT_TARGET, min: ADAPT_MIN, max: ADAPT_MAX, box: ADAPT_BOX, shots: adaptLog }, null, 1));
console.log(`footage background -> ${outPath}`);

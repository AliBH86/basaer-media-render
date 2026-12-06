// Design lab QA helpers: read the in-page QA record (design/lib.js) and measure text contrast against the real,
// moving background. Read-only checks; they never change a render.
const { execSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const CHROME = process.env.CHROME_BIN || 'google-chrome';
let prof = null;
const profile = () => (prof = prof || fs.mkdtempSync(path.join(os.tmpdir(), 'qa-chrome-')));

function dumpQa(htmlPath, w = 1080, h = 1920) {
  const dom = execSync(`"${CHROME}" --headless --disable-gpu --hide-scrollbars --window-size=${w},${h} --user-data-dir="${profile()}" --virtual-time-budget=2500 --dump-dom "file://${htmlPath}" 2>/dev/null`, { shell: '/bin/bash', encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const m = dom.match(/data-qa="([^"]*)"/);
  if (!m) return { error: 'no QA record (script did not finish)' };
  const json = m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
  try { return JSON.parse(json); } catch (e) { return { error: 'bad QA json' }; }
}

function shot(htmlPath, pngPath, w, h) {
  execSync(`"${CHROME}" --headless --disable-gpu --disable-software-rasterizer --hide-scrollbars --default-background-color=00000000 --window-size=${w},${h} --user-data-dir="${profile()}" --virtual-time-budget=2500 --screenshot="${pngPath}" "file://${htmlPath}" 2>&1 | tail -1`, { shell: '/bin/bash', stdio: 'inherit' });
}

const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
const lum = (r, g, b) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const hexLum = (hex) => { const n = parseInt(hex.replace('#', ''), 16); return lum((n >> 16) & 255, (n >> 8) & 255, n & 255); };

// Contrast of the text colour against what sits behind the text box, over the whole video (1 frame a second):
// the plate = the overlay with the Quran and translation hidden, composited on the real background video.
// For light text the 90th-percentile brightest background pixel is used (dark text: the 10th darkest), so a bright
// sky patch behind a word counts. Text shadows are ignored, so the figure is conservative.
function contrast(bgVideo, overlayHtml, box, textHex, darkText, workDir) {
  const plateHtml = path.join(workDir, 'qa_plate.html'), platePng = path.join(workDir, 'qa_plate.png');
  fs.writeFileSync(plateHtml, fs.readFileSync(overlayHtml, 'utf8').replace('</head>', '<style>#arabic,#translation{visibility:hidden !important}</style></head>'));
  shot(plateHtml, platePng, 1080, 1920);
  const [x, y, w, h] = box.map((v) => Math.max(0, Math.round(v)));
  const cw = Math.min(w, 1080 - x) & ~1, ch = Math.min(h, 1920 - y) & ~1;
  const raw = execSync(`ffmpeg -v error -nostdin -i "${bgVideo}" -i "${platePng}" -filter_complex "[0:v]fps=1[b];[b][1:v]overlay,crop=${cw}:${ch}:${x}:${y},format=rgb24" -f rawvideo -`, { shell: '/bin/bash', maxBuffer: 1024 * 1024 * 1024 });
  const frameBytes = cw * ch * 3, frames = Math.floor(raw.length / frameBytes);
  const Lt = hexLum(textHex), per = [];
  for (let f = 0; f < frames; f++) {
    const ls = [];
    for (let i = f * frameBytes; i < (f + 1) * frameBytes; i += 3 * 7) ls.push(lum(raw[i], raw[i + 1], raw[i + 2])); // every 7th pixel
    ls.sort((a, b) => a - b);
    const Lb = darkText ? ls[Math.floor(ls.length * 0.10)] : ls[Math.floor(ls.length * 0.90)];
    per.push(+(darkText ? (Lb + 0.05) / (Lt + 0.05) : (Lt + 0.05) / (Lb + 0.05)).toFixed(2));
  }
  const worst = per.length ? Math.min(...per) : null;
  return { frames, box: [x, y, cw, ch], worstRatio: worst, medianRatio: per.length ? per.slice().sort((a, b) => a - b)[Math.floor(per.length / 2)] : null, passAA: worst !== null && worst >= 4.5, perSecond: per };
}

module.exports = { dumpQa, shot, contrast, hexLum };

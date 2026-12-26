// Saad Al-Ghamdi (Quran.com audio id 13), for the YouTube Shorts (owner, 2026-12-26: YouTube blocks Hani Ar-Rifai).
// Quran.com has his recitation of all 114 surahs with a start/end time for every ayah, but no word times, so his Shorts
// show the text per ayah without the word-by-word highlight, like al-Ajmi (scripts/fetch_timeline.js, ajmiTimeline).
// The API's ayah times are exact (checked 2026-12-26 on 24 ayahs of Al-Ma'idah: each falls on the quietest moment, right
// before the next ayah starts). His recordings carry an echo, so the pauses are not silent: every cut must be at least
// 12 dB below the recitation around it, otherwise the render stops. An ayah is never cut inside a word.
const { execSync } = require('child_process');
const path = require('path');
const { getJson } = require('./ajmi_audio');

const GHAMDI_ID = 13;
const MOVE_SEC = 0.12, MIN_DIP_DB = 12, SR = 8000, STEP = 0.02;

// Loudness (RMS, dBFS) of a file in 20 ms steps.
function envelope(file) {
  const pcm = execSync(`ffmpeg -nostdin -loglevel error -i "${file}" -ac 1 -ar ${SR} -f s16le -`, { maxBuffer: 256 * 1024 * 1024 });
  const n = Math.round(SR * STEP), out = [];
  for (let i = 0; (i + n) * 2 <= pcm.length; i += n) {
    let e = 0;
    for (let j = 0; j < n; j++) { const v = pcm.readInt16LE((i + j) * 2) / 32768; e += v * v; }
    out.push(10 * Math.log10(Math.max(e / n, 1e-9)));
  }
  return out;
}

// One WAV per ayah (from..to) in dir; returns { ayahNumber: file }.
async function ayahFiles(surah, from, to, dir) {
  const af = (await getJson(`https://api.qurancdn.com/api/qdc/audio/reciters/${GHAMDI_ID}/audio_files?chapter=${surah}&segments=true`)).audio_files[0];
  const t = (n) => { const v = af.verse_timings.find((x) => x.verse_key === `${surah}:${n}`); if (!v) throw new Error(`no Al-Ghamdi timing for ${surah}:${n}`); return v; };
  const last = Math.max(...af.verse_timings.map((v) => Number(v.verse_key.split(':')[1])));
  const mp3 = path.join(dir, `ghamdi_${surah}_${from}.mp3`), win = path.join(dir, `ghamdi_${surah}_${from}.wav`);
  execSync(`curl -sSL --fail -o "${mp3}" "${af.audio_url}"`);
  const w0 = Math.max(0, t(from).timestamp_from / 1000 - 3), w1 = t(to).timestamp_to / 1000 + 3;
  execSync(`ffmpeg -nostdin -loglevel error -y -ss ${w0} -to ${w1} -i "${mp3}" -vn -map 0:a:0 -ar 44100 -ac 2 "${win}"`);
  const env = envelope(win);
  const snap = (sec, what) => {
    const k = Math.round(sec / STEP), m = Math.round(MOVE_SEC / STEP), r = Math.round(1.5 / STEP);
    let best = -1;
    for (let i = Math.max(1, k - m); i <= Math.min(env.length - 2, k + m); i++) if (best < 0 || env[i] < env[best]) best = i;
    const near = env.slice(Math.max(0, k - r), k + r).sort((x, y) => y - x), speech = near[Math.floor(near.length * 0.2)];
    if (best < 0 || speech - env[best] < MIN_DIP_DB) throw new Error(`Al-Ghamdi ${what}: no pause at the API time ${(w0 + sec).toFixed(2)} s`);
    const t = (best + 0.5) * STEP;
    console.log(`Al-Ghamdi cut ${what}: API ${(w0 + sec).toFixed(2)} s -> ${(w0 + t).toFixed(2)} s, ${(speech - env[best]).toFixed(0)} dB below his voice`);
    return t;
  };
  const cuts = { [from]: from === 1 ? 0 : snap(t(from).timestamp_from / 1000 - w0, `before ${surah}:${from}`) };
  for (let n = from; n <= to; n++) cuts[n + 1] = n === last ? null : snap(t(n).timestamp_to / 1000 - w0, `after ${surah}:${n}`);
  if (from !== 1) cuts[from] = Math.max(0, cuts[from] - 0.1); // a short lead-in before his first word (the renderer fades it in)
  const files = {};
  for (let n = from; n <= to; n++) {
    if (cuts[n + 1] !== null && cuts[n + 1] - cuts[n] < 0.5) throw new Error(`Al-Ghamdi ${surah}:${n}: two cuts fell in the same pause`);
    files[n] = path.join(dir, `ghamdi_${surah}_${n}_ayah.wav`);
    execSync(`ffmpeg -nostdin -loglevel error -y -ss ${cuts[n].toFixed(3)} ${cuts[n + 1] === null ? '' : `-to ${cuts[n + 1].toFixed(3)}`} -i "${win}" "${files[n]}"`);
  }
  return files;
}

// His surah files open with "A'udhu billah" (most of them) and the Bismillah before ayah 1. On screen only the Bismillah is
// shown, so the opening is cut by hand-checked times: surah -> [Bismillah starts, ayah 1 starts] in seconds. A surah that is
// not listed here cannot be rendered from ayah 1, and data/youtube_reciters.json has no length for such a part.
const OPENING = { 5: [3.76, 9.06] };

module.exports = { GHAMDI_ID, OPENING, ayahFiles };

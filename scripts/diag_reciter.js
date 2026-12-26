const { execSync } = require('child_process'); const { getJson } = require('./ajmi_audio');
(async () => {
  for (const s of process.argv.slice(2)) {
    const f = (await getJson(`https://api.qurancdn.com/api/qdc/audio/reciters/13/audio_files?chapter=${s}&segments=true`)).audio_files[0];
    execSync(`ffmpeg -nostdin -loglevel error -y -t 16 -i "${f.audio_url}" -ac 1 -ar 16000 /tmp/s${s}.wav`);
    const pcm = execSync(`ffmpeg -nostdin -loglevel error -i /tmp/s${s}.wav -f s16le -`, { maxBuffer: 1e8 });
    const N = 320, e = []; for (let i = 0; (i + N) * 2 <= pcm.length; i += N) { let q = 0; for (let j = 0; j < N; j++) { const v = pcm.readInt16LE((i + j) * 2) / 32768; q += v * v; } e.push(10 * Math.log10(Math.max(q / N, 1e-9))); }
    const loud = e.slice().sort((a, b) => b - a)[Math.floor(e.length * 0.2)], dips = [];
    for (let i = 10; i < e.length - 10; i++) if (loud - e[i] >= 14 && e[i] === Math.min(...e.slice(i - 10, i + 11))) dips.push(`${(i * 0.02).toFixed(2)}(${Math.round(loud - e[i])})`);
    console.log(`OUT ${s} a1end ${f.verse_timings[0].timestamp_to} dips ${dips.join(' ')} | ` + execSync(`python scripts/hear.py /tmp/s${s}.wav /tmp/o.json`, { encoding: 'utf8' }).trim());
  }
})();

const { execSync } = require('child_process'); const { getJson } = require('./ajmi_audio');
(async () => {
  const f = (await getJson('https://api.qurancdn.com/api/qdc/audio/reciters/13/audio_files?chapter=5&segments=true')).audio_files[0];
  execSync(`curl -sSL --fail -o /tmp/s5.mp3 "${f.audio_url}"`);
  const pcm = execSync('ffmpeg -nostdin -loglevel error -i /tmp/s5.mp3 -vn -map 0:a:0 -ac 1 -ar 8000 -f s16le -', { maxBuffer: 2e9 });
  const N = 400, env = []; for (let i = 0; i + N <= pcm.length / 2; i += N) { let s = 0; for (let j = 0; j < N; j++) { const v = pcm.readInt16LE((i + j) * 2); s += v * v; } env.push(Math.round(10 * Math.log10(Math.max(s / N, 1) / 1073741824))); }
  for (const v of f.verse_timings.filter((v) => { const n = +v.verse_key.split(':')[1]; return [1, 6, 7, 8, 9, 10, 11, 14, 15, 16, 32, 33, 34, 41, 42, 43, 51, 52, 53, 84, 85, 86, 87, 88].includes(n); })) {
    const k = Math.round(v.timestamp_to / 50); console.log(`OUT ${v.verse_key} end ${v.timestamp_to} : ${env.slice(k - 24, k).join(' ')} | ${env.slice(k, k + 24).join(' ')}`);
  }
  console.log('OUT start ' + env.slice(0, 200).join(' '));
})();

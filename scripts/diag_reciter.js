const { execSync } = require('child_process'); const { getJson } = require('./ajmi_audio');
(async () => {
  for (const s of [1, 5, 10, 15, 20, 24, 114]) {
    const f = (await getJson(`https://api.qurancdn.com/api/qdc/audio/reciters/13/audio_files?chapter=${s}&segments=true`)).audio_files[0];
    execSync(`ffmpeg -nostdin -loglevel error -y -t 14 -i "${f.audio_url}" -ac 1 -ar 16000 /tmp/s${s}.wav`);
    console.log(`OUT == ${s} (ayah 1 ends ${f.verse_timings[0].timestamp_to}, ayah 2 ${f.verse_timings[1].timestamp_to})`);
    console.log(execSync(`python scripts/studio_transcribe.py /tmp/s${s}.wav medium /tmp/o${s}.json`, { encoding: 'utf8' }).split('\n').map((l) => 'OUT ' + l).join('\n'));
    console.log('OUT W ' + JSON.parse(require('fs').readFileSync(`/tmp/o${s}.json`)).words.map((w) => `${w.w}@${w.start}-${w.end}`).join(' '));
  }
})();

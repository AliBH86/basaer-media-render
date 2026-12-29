"""New look, step 1: word times from the SOUND, and proof that the clip really starts and ends on its own words.

Reads the finished usual Reel (its own audio is what goes out) and its timeline.json, and writes <out>/look_timeline.json
(same shape, new wordTimings) and <out>/look_checks.json. Any failed check means: keep the usual design for this part.
Works for every reciter: the published word times are only used to know which words he repeats.

Usage: python scripts/look/prepare.py <reel.mp4> <timeline.json> <render_stats.json> <out dir>
"""
import json, re, subprocess, sys, unicodedata, difflib, os
reel, tl_path, st_path, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)
tl, st = json.load(open(tl_path, encoding='utf-8')), json.load(open(st_path, encoding='utf-8'))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', reel], capture_output=True, text=True, check=True).stdout)
wav = os.path.join(out, 'voice.wav')
subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-i', reel, '-vn', '-ac', '1', '-ar', '16000', wav], check=True)

# the words in the order they are recited (a repeated passage appears twice)
seq = []                                                                    # (ayah index or -1 for the Bismillah, word index, text)
if tl.get('bismillah'):
    seq += [(-1, i, w) for i, w in enumerate(tl['bismillah']['words'])]
for ai, a in enumerate(tl['ayahs']):
    lo, hi = a.get('wordRange') or [0, len(a['arabicWords']) - 1]
    order = list(range(lo, hi + 1)) if tl.get('ayahLevel') else [w['wordIndex'] for w in sorted(a['wordTimings'], key=lambda w: w['startMs']) if lo <= w['wordIndex'] <= hi]
    clean = []
    for w in order:
        if not clean or clean[-1] != w: clean.append(w)
    seen = set(clean)
    if len(seen) != hi - lo + 1: clean = list(range(lo, hi + 1))            # untimed words in the published data: take the plain order
    seq += [(ai, w, a['arabicWords'][w]) for w in clean]

def plain(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c) and c not in 'ـۖۗۘۙۚۛۜ۞۩')
    return re.sub('[^ء-ي]', '', re.sub('[أإآٱ]', 'ا', s).replace('ى', 'ي').replace('ة', 'ه').replace('ؤ', 'و').replace('ئ', 'ي').replace('ء', ''))
def like(a, b):                                                             # the script writes many long vowels as small marks, so compare loosely
    a, b = plain(a).replace('ا', ''), plain(b).replace('ا', '')
    return difflib.SequenceMatcher(None, a, b).ratio()

import torch
from ctc_forced_aligner import generate_emissions, get_alignments, get_spans, load_alignment_model, load_audio, postprocess_results, preprocess_text
def align(words):
    global _m
    try: _m
    except NameError: _m = load_alignment_model('cpu', dtype=torch.float32)
    model, tok = _m; wave = load_audio(wav, model.dtype, model.device)
    global _e
    try: _e
    except NameError: _e = generate_emissions(model, wave, batch_size=4)
    em, stride = _e; ts, xs = preprocess_text(' '.join(w.replace(' ', '') for w in words), romanize=True, language='ara')
    seg, sc, blank = get_alignments(em, ts, tok); r = postprocess_results(xs, get_spans(ts, seg, blank), stride, sc)
    if len(r) != len(words): raise SystemExit(f'aligner returned {len(r)} of {len(words)} words')
    return [dict(s=float(x['start']), e=float(x['end']), p=float(x.get('score', 0))) for x in r]
A = align([w for _, _, w in seq])

from faster_whisper import WhisperModel
wm = WhisperModel(os.environ.get('LOOK_WHISPER', 'large-v3'), device='cpu', compute_type='int8')
def hear(a, b):
    p = os.path.join(out, 'p.wav'); subprocess.run(['ffmpeg', '-nostdin', '-loglevel', 'error', '-y', '-ss', f'{a:.2f}', '-t', f'{b - a:.2f}', '-i', wav, p], check=True)
    import wave, numpy as np
    with wave.open(p) as f: x = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
    g, _ = wm.transcribe(x, language='ar', word_timestamps=True, vad_filter=False, beam_size=5, condition_on_previous_text=False, temperature=0)
    return [dict(w=w.word.strip(), t=round(w.start + a, 2), p=round(w.probability, 2)) for q in g for w in q.words]
heard = {'whole': hear(0, dur), 'end': hear(max(0, dur - 7), dur), 'start': hear(0, min(dur, 7))}

want, got = ''.join(plain(w).replace('ا', '') for _, _, w in seq), ''.join(plain(x['w']).replace('ا', '') for x in heard['whole'])
last, first = seq[-1][2], seq[0][2]
checks = {
    'text_heard': round(difflib.SequenceMatcher(None, want, got, autojunk=False).ratio(), 3),
    'last_word': round(max([like(last, x['w']) for x in heard['end'][-2:]] + [like(last, x['w'] + y['w']) for x, y in zip(heard['end'][-2:], heard['end'][-1:])] + [0]), 2),
    'first_word': round(max([like(first, x['w']) for x in heard['start'][:2]] + [like(first, ''.join(x['w'] for x in heard['start'][:2])), 0]), 2),
    'last_word_ends_before_clip_end_sec': round(dur - A[-1]['e'], 2),
    'align_mean': round(sum(x['p'] for x in A) / len(A), 3),
    'very_short_words': sum(1 for x in A if x['e'] - x['s'] < .06),
}
rules = {'text_heard': checks['text_heard'] >= .80, 'last_word': checks['last_word'] >= .55, 'first_word': checks['first_word'] >= .45,
         'clip_end': -.2 <= checks['last_word_ends_before_clip_end_sec'] <= 2.5, 'no_squeezed_words': checks['very_short_words'] <= max(2, len(A) // 25)}

pub = {}
new = {ai: [] for ai in range(-1, len(tl['ayahs']))}
for k, ((ai, w, _), x) in enumerate(zip(seq, A)):
    end = A[k + 1]['s'] if k + 1 < len(A) else dur
    new[ai].append(dict(wordIndex=w, startMs=int(x['s'] * 1000), endMs=int(max(end, x['s'] + .05) * 1000)))
if tl.get('bismillah'): tl['bismillah']['wordTimings'] = new[-1]
shift = []
for ai, a in enumerate(tl['ayahs']):
    old = {w['wordIndex']: w['startMs'] for w in a['wordTimings']}
    if not tl.get('ayahLevel'): shift += [n['startMs'] - old[n['wordIndex']] for n in new[ai] if n['wordIndex'] in old]
    a['wordTimings'] = new[ai]
checks['published_times_off_by_ms_median'] = sorted(shift)[len(shift) // 2] if shift else None
tl['durationSec'], tl['ayahLevel'] = dur, False
for k in ('reciterName', 'reciterNameArabic'): tl[k] = st[k]
ok = all(rules.values())
json.dump(tl, open(f'{out}/look_timeline.json', 'w'), ensure_ascii=False)
json.dump(dict(ok=ok, rules=rules, checks=checks, heard=heard, seq=[[a, w, t, round(x['s'], 2), round(x['p'], 2)] for (a, w, t), x in zip(seq, A)]), open(f'{out}/look_checks.json', 'w'), ensure_ascii=False)
print('SOUND CHECK', 'PASS' if ok else 'FAIL', json.dumps(checks), json.dumps({k: v for k, v in rules.items() if not v}))

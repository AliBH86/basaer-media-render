"""New look: rules a scene plan must pass. Any failure = the usual design is used for that part.

Usage: python scripts/look/check_plan.py <plan.json> [look_timeline.json]      one plan (with the timeline: words and English too)
       python scripts/look/check_plan.py --all                                 every plan, and how different they are from each other
"""
import json, os, re, sys, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import PAL, PLACES, POSE
HERE = os.path.dirname(os.path.abspath(__file__)); PLANS = os.path.join(HERE, '..', '..', 'data', 'look', 'plans')
# Text about these is shown with landscape and light only, never with a person in the picture.
NO_PEOPLE = r"angel|messenger|prophet|spirit|jinn|satan|ibl[eī]s|devil|hell|fire|paradise|punish|torment|resurrect|the hour|\bday\b|curse|retribution|destroy|throne|gardens? (?:beneath|of)|mu[ḥh]ammad|\badam\b|\beve\b|noah|abraham|ishmael|isaac|jacob|joseph|moses|aaron|david|solomon|jonah|\bjob\b|zechariah|\bjohn\b|jesus|mary|elijah|elisha|\blot\b|h[ūu]d\b|[ṣs][āa]li[ḥh]|shu.?ayb|imr[āa]n|pharaoh|gabriel|michael|kill|slay|slaughter|fight|fought|adulter|intercourse"
GOD = r"all[āa]h|\blord\b|\bhe\b|\bhis\b|\bhim\b|\bwe\b|\bour\b"
def check(plan, tl=None):
    bad = []; S, ph = plan['scenes'], plan['phrases']
    if [p['scene'] for p in ph] != sorted(p['scene'] for p in ph) or set(p['scene'] for p in ph) != set(range(len(S))): bad.append('phrases and scenes do not follow each other')
    for k, s in enumerate(S):
        if s['pal'] not in PAL or s['place'] not in PLACES: bad.append(f'scene {k}: unknown place or colours'); continue
        text = ' '.join(p['en'] for p in ph if p['scene'] == k).lower()
        if not s.get('about'): bad.append(f'scene {k}: does not say what it shows')
        if s.get('people'):
            m = re.search(NO_PEOPLE, text)
            if m: bad.append(f'scene {k}: people drawn on "{m.group(0)}"')
            if re.search(GOD, text) and 'ordinary' not in s.get('about', ''): bad.append(f'scene {k}: mentions Allah, so the plan must say which ordinary people are shown')
            for q in s['people']:
                for d in q.get('do', []):
                    if d[1] not in POSE: bad.append(f'scene {k}: unknown action {d[1]}')
    for a, b in zip(S, S[1:]):
        if a['place'] == b['place'] or a['pal'] == b['pal']: bad.append(f'two scenes in a row look alike ({a["place"]}, {a["pal"]})')
    for p in ph:
        if p['w'][1] - p['w'][0] + 1 > 16: bad.append(f'too many words on screen at {p["a"]}:{p["w"][0]}')
    if tl:
        norm = lambda t: re.sub(r'\s+', ' ', t).strip()
        for a in tl['ayahs']:
            lo, hi = a.get('wordRange') or [0, len(a['arabicWords']) - 1]; mine = [p for p in ph if p['a'] == a['number']]
            if [i for p in mine for i in range(p['w'][0], p['w'][1] + 1)] != list(range(lo, hi + 1)): bad.append(f'ayah {a["number"]}: the words are not all shown, once, in order')
            en, full = norm(' '.join(p['en'] for p in mine)), norm(a['translation'])
            if (en != full) if not a.get('wordRange') else (en not in full): bad.append(f'ayah {a["number"]}: the English is not the approved translation, word for word')
        if {p['a'] for p in ph} != {a['number'] for a in tl['ayahs']}: bad.append('the plan is for other ayahs')
    return bad
def variety(plans):                                                       # plans of one channel, in posting order
    bad = []
    for i, p in enumerate(plans):
        o = p['scenes'][0]; me = {(s['place'], s['pal']) for s in p['scenes']}
        for back, q in enumerate(reversed(plans[max(0, i - 28):i]), 1):
            r = q['scenes'][0]; w = f"part {p['part']} and part {q['part']}"
            if (o['place'], o['pal']) == (r['place'], r['pal']): bad.append(f'{w} open the same way')
            if back <= 6 and o['place'] == r['place']: bad.append(f'{w} open in the same place')
            if back <= 5 and o['pal'] == r['pal']: bad.append(f'{w} open in the same colours')
            if back <= 10 and me & {(s['place'], s['pal']) for s in q['scenes']}: bad.append(f'{w} share a scene: {sorted(me & {(s["place"], s["pal"]) for s in q["scenes"]})}')
    return bad
if __name__ == '__main__':
    if sys.argv[1] == '--all':
        P = [json.load(open(f, encoding='utf-8')) for f in glob.glob(PLANS + '/*.json')]; bad = [f"part {p['part']}: {b}" for p in P for b in check(p)]
        for ch in ('reels', 'shorts'): bad += variety(sorted((p for p in P if p.get('channel', 'reels') == ch), key=lambda p: p['part']))
        print(len(P), 'plans')
    else: bad = check(json.load(open(sys.argv[1], encoding='utf-8')), json.load(open(sys.argv[2], encoding='utf-8')) if len(sys.argv) > 2 else None)
    print('PLAN CHECK', 'PASS' if not bad else 'FAIL'); [print(' -', b) for b in bad]; sys.exit(1 if bad else 0)

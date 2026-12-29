"""New look, step 3: is the finished film right? Usage: check_film.py <film.mp4> <usual reel.mp4> <look_timeline.json> <plan.json>"""
import json, subprocess, sys, re
import numpy as np
film, usual, tlp, planp = sys.argv[1:5]; tl, plan, log = json.load(open(tlp)), json.load(open(planp)), json.load(open(film + '.text.json')); bad = []
def info(f): return json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,r_frame_rate,pix_fmt:format=duration,size', '-of', 'json', f], capture_output=True, text=True, check=True).stdout)
i = info(film); v = next(s for s in i['streams'] if 'width' in s)
if (v['codec_name'], v['width'], v['height'], v['r_frame_rate'], v['pix_fmt']) != ('h264', 1080, 1920, '30/1', 'yuv420p'): bad.append(f'wrong format {v}')
if abs(float(i['format']['duration']) - tl['durationSec']) > .15: bad.append('wrong length')
if int(i['format']['size']) > 95e6: bad.append('file too large')
pcm = lambda f: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(int)
a, b = pcm(film), pcm(usual); n = min(len(a), len(b))
if abs(len(a) - len(b)) > 1600 or np.abs(a[:n] - b[:n]).max() > 60: bad.append('the recitation is not the same as in the usual Reel')
words = {x['number']: x['arabicWords'] for x in tl['ayahs']}
for p, l in zip(plan['phrases'], [l for l in log if l['ayah']]):
    if l['arabic'] != words[p['a']][p['w'][0]:p['w'][1] + 1] or l['english'] != p['en']: bad.append(f'the drawn text differs at {p["a"]}:{p["w"][0]}')
if len([l for l in log if l['ayah']]) != len(plan['phrases']): bad.append('a piece of text is missing')
r = subprocess.run(['ffmpeg', '-nostdin', '-v', 'info', '-i', film, '-vf', 'freezedetect=n=0.00003:d=0.4,blackdetect=d=0.1', '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
if re.search('freeze_start|black_start', r): bad.append('a frozen or black moment')
print('FILM CHECK', 'PASS' if not bad else 'FAIL'); [print(' -', x) for x in bad]; sys.exit(1 if bad else 0)

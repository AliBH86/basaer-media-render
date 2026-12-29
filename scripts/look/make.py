"""New look, step 2: draw the film for one part.
Usage: python scripts/look/make.py <plan.json> <look_timeline.json> <audio.m4a> <out.mp4>      | --stills t1,t2,.. <out prefix>"""
import sys, os, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from film import *
from multiprocessing import Pool
def _still(t): Image.fromarray(F.frame(t)).save(f'{PREFIX}_{t:05.1f}.png')
def _frame(i): return F.frame(i/FPS).tobytes()
if __name__ == '__main__':
    cv2.setNumThreads(1); plan = json.load(open(sys.argv[1], encoding='utf-8')); tl = json.load(open(sys.argv[2], encoding='utf-8'))
    if os.environ.get('HANDLE'): plan['handle'] = os.environ['HANDLE']
    if os.environ.get('CTA') == '1': plan['cta'] = 1
    if os.environ.get('PART_LABEL'): tl['partLabel'] = os.environ['PART_LABEL']
    F = Film(tl, plan); procs = os.cpu_count() or 2
    if sys.argv[3] == '--stills':
        PREFIX = sys.argv[5]
        with Pool(procs) as p: p.map(_still, [float(q) for q in sys.argv[4].split(',')], chunksize=1)
        print([(l['ayah'], l['size'], l['lines']) for l in F.x.log], [round(b, 2) for b in F.b]); sys.exit()
    N = int(round(F.D*FPS)); out = sys.argv[4]
    for t in [b+.3 for b in F.b[:-1]]+[F.D-.05]: F.frame(t)                 # a mistake in the plan stops here, before the long part
    p = subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',sys.argv[3],'-map','0:v','-map','1:a','-c:v','libx264','-crf','24','-pix_fmt','yuv420p','-r',str(FPS),'-c:a','copy','-movflags','+faststart','-shortest',out], stdin=subprocess.PIPE)
    with Pool(procs) as pool:
        for i, b in enumerate(pool.imap(_frame, range(N), chunksize=6)):
            p.stdin.write(b)
            if i % 300 == 0: print(i, N, flush=True)
    p.stdin.close(); json.dump(F.x.log, open(out+'.text.json', 'w'), ensure_ascii=False, indent=1); sys.exit(p.wait())

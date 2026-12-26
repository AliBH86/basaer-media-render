import json,sys,wave,numpy as np
from faster_whisper import WhisperModel
w=wave.open(sys.argv[1]); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
m=WhisperModel("medium",device="cpu",compute_type="int8")
segs,_=m.transcribe(a,language="ar",word_timestamps=True,beam_size=5,condition_on_previous_text=False,temperature=0)
W=[[x.word.strip(),round(float(x.start),2),round(float(x.end),2)] for s in segs for x in s.words]
json.dump(W,open(sys.argv[2],"w"),ensure_ascii=False); print(" ".join(f"{x[0]}@{x[1]}" for x in W))

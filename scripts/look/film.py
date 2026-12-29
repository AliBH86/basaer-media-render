"""New look: the ayah text over the scenes, and the page-turn between scenes. plan = data/look/plans/<id>.json."""
from engine import *
from kit import scene, PAL
import re
AR=lambda n: ''.join('٠١٢٣٤٥٦٧٨٩'[int(c)] for c in str(n))
def balance(t,f,width):
    n=len(wrap(t,f,width)); w=width
    while w>300 and len(wrap(t,f,w-10))==n: w-=10
    return wrap(t,f,w)
# YouTube only: the same "Like, Share, Subscribe" pill as the usual Shorts (scripts/yt_cta.js; Material Symbols, Apache 2.0)
ICON={"like": "M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z", "share": "M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z", "subscribe": "M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"}
def svgpath(c,d):
    T=re.findall(r'[A-Za-z]|-?(?:\d*\.\d+|\d+)',d); i=0; x=y=sx=sy=0; cmd=''; lx=ly=None
    def n(): nonlocal i; i+=1; return float(T[i-1])
    while i<len(T):
        if T[i].isalpha(): cmd=T[i]; i+=1
        r=cmd.islower(); k=cmd.upper(); ox,oy=(x,y) if r else (0,0)
        if k=='M': x,y=ox+n(),oy+n(); c.move_to(x,y); sx,sy=x,y; cmd='l' if r else 'L'; lx=None
        elif k=='L': x,y=ox+n(),oy+n(); c.line_to(x,y); lx=None
        elif k=='H': x=ox+n(); c.line_to(x,y); lx=None
        elif k=='V': y=oy+n(); c.line_to(x,y); lx=None
        elif k in 'CS':
            if k=='C': a,b=ox+n(),oy+n()
            else: a,b=(2*x-lx,2*y-ly) if lx is not None else (x,y)
            e,f=ox+n(),oy+n(); x,y=ox+n(),oy+n(); c.curve_to(a,b,e,f,x,y); lx,ly=e,f
        elif k=='Z': c.close_path(); x,y=sx,sy; lx=None
def pill():
    su=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(su); X,Y,w,h,r=190,1336,700,122,61
    c.new_sub_path(); c.arc(X+w-r,Y+r,r,-math.pi/2,math.pi/2); c.arc(X+r,Y+r,r,math.pi/2,1.5*math.pi); c.close_path(); c.set_source_rgba(.024,.07,.098,.80); c.fill_preserve(); c.set_source_rgba(.94,.80,.43,.85); c.set_line_width(2); c.stroke()
    for i,k in enumerate(('like','share','subscribe')):
        c.save(); c.translate(X+36+i*225,Y+40); c.scale(40/24,40/24)
        if k=='share': c.translate(24,0); c.scale(-1,1)
        c.set_source_rgb(*((.94,.80,.43) if k=='subscribe' else (.97,.945,.90))); svgpath(c,ICON[k]); c.fill(); c.restore()
        if i: c.set_source_rgba(.94,.80,.43,.45); c.rectangle(X+18+i*225,Y+38,1,46); c.fill()
    im=np.frombuffer(su.get_data(),np.uint8).reshape(H,W,4).astype(np.float32); al=im[...,3]/255; rgb=im[...,2::-1].copy()
    for i,(ar,en) in enumerate((('أعجبني','LIKE'),('شارك','SHARE'),('اشترك','SUBSCRIBE'))):
        for t,f,yy,cc,rtl in ((ar,font('AmiriB.ttf',31),Y+60,(240,203,110),True),(en,font('News5.ttf',17),Y+96,(247,241,230),False)):
            m,ox,oy,ad=glyphs(t,f,rtl); x0,y0=int(X+150+i*225-ad/2+ox),int(yy+oy); a=m[...,None]; rgb[y0:y0+m.shape[0],x0:x0+m.shape[1]]=rgb[y0:y0+m.shape[0],x0:x0+m.shape[1]]*(1-a)+np.array(cc,np.float32)*a; al[y0:y0+m.shape[0],x0:x0+m.shape[1]]=np.maximum(al[y0:y0+m.shape[0],x0:x0+m.shape[1]],m)
    return rgb[1300:1480],al[1300:1480,:,None]
class Text:
    def __init__(s,tl,plan):
        A={a['number']:a for a in tl['ayahs']}; s.ph=[]; s.log=[]; ph=list(plan['phrases'])
        if tl.get('bismillah'): b=tl['bismillah']; A[0]=dict(number=0,arabicWords=b['words'],wordTimings=b['wordTimings']); ph=[dict(a=0,w=[0,len(b['words'])-1],en='',scene=ph[0]['scene'])]+ph
        lab=tl.get('partLabel') or ''; L1=f"  (الجزء {AR(lab[0])} من {AR(lab[2])})" if lab else ''; L2=f' (part {lab})' if lab else ''
        for p in ph:
            n,(f,l),en=p['a'],p['w'],p['en']; P=PAL[plan['scenes'][p['scene']]['pal']]; a=A[n]; words=a['arabicWords'][f:l+1]; wt=[(w['wordIndex']-f,w['startMs']/1000,w['endMs']/1000) for w in a['wordTimings'] if f<=w['wordIndex']<=l]
            for size in range(92,50,-2):
                fn=font('AmiriQuran.ttf',size); sp=size*.27; ms=[glyphs(q.replace(' ','\u00a0'),fn) for q in words]; L=[[]]; w=0
                for i,m in enumerate(ms):
                    if L[-1] and w+sp+m[3]>880: L.append([]); w=0
                    w+=(sp if L[-1] else 0)+m[3]; L[-1].append(i)
                es=38 if size>60 else 34; ef=font('News5.ttf',es); E=balance(en,ef,860) if en else []; lh=size*1.9; tot=lh*len(L)+(34+len(E)*es*1.3 if E else 0)
                if tot<=452 and len(L)<=3: break
            else: raise ValueError(f'the text of {n}:{f}-{l} does not fit its space')
            if len(L)>1 and len(L[-1])==1 and len(L[-2])>2: L[-1].insert(0,L[-2].pop())
            y=402+(452-tot)*.3; pos={}
            for k,q in enumerate(L):
                wd=sum(ms[i][3] for i in q)+sp*(len(q)-1); x=W/2+wd/2; b=y+lh*k+size*1.18
                for i in q: pos[i]=(ms[i][0],x-ms[i][3]+ms[i][1],b+ms[i][2]); x-=ms[i][3]+sp
            st=[]; ey=y+lh*len(L)+34+es*.8
            for k,q in enumerate(E): g=glyphs(q,ef,False); st.append((g[0],W/2-g[3]/2+g[1],ey+k*es*1.3+g[2],.94))
            ref=str(tl['ayahs'][0]['number']) if n==0 else str(n)
            g=glyphs(f"سورة {tl['surahNameArabic']}  {AR(ref)}{L1}  ·  {tl['reciterNameArabic']}",font('AmiriB.ttf',40)); st.append((g[0],W/2-g[3]/2+g[1],286+g[2],.95))
            g=glyphs(f"{tl['surahNameEnglish']} {tl['surah']}:{ref}{L2}  ·  {tl['reciterName']}",font('News5.ttf',30),False); st.append((g[0],W/2-g[3]/2+g[1],328+g[2],.9))
            if plan.get('handle'): g=glyphs(plan['handle'],font('News5.ttf',28),False); st.append((g[0],W/2-g[3]/2+g[1],240+g[2],.75))
            hal=np.zeros((H,W),np.float32)
            for m,x,yy,*_ in list(pos.values())+st: s.add(hal,m,x,yy)
            hal=np.clip(cv2.GaussianBlur(hal,(0,0),15)*1.5+cv2.GaussianBlur(hal,(0,0),4)*.55,0,1)
            s.ph.append(dict(pos=pos,st=st,wt=wt,c=hx(P['ink']),cu=hx(P['hot']),ha=hx(P['halo']),hs=P['hs'],hal=hal,scene=p['scene'],t0=wt[0][1])); s.log.append(dict(ayah=n,first=f,last=l,arabic=words,english=en,size=size,lines=len(L)))
        for i,p in enumerate(s.ph): p['t1']=s.ph[i+1]['t0'] if i+1<len(s.ph) else 1e9
    @staticmethod
    def add(img,m,x,y):
        x,y=int(round(x)),int(round(y)); h,w=m.shape; img[y:y+h,x:x+w]=np.maximum(img[y:y+h,x:x+w],m)
    @staticmethod
    def put(img,m,x,y,c,k):
        x,y=int(round(x)),int(round(y)); h,w=m.shape; q=(m*k)[...,None]; r=img[y:y+h,x:x+w]; r*=1-q; r+=c*q
    def draw(s,img,t):
        for i,p in enumerate(s.ph):
            t0=0 if i==0 else p['t0']-.10; k=(1 if i==0 else ez((t-t0)/.32))*(1-ez((t-(p['t1']-.46))/.26))
            if t<t0 or k<=0: continue
            y0,y1=200,920; h=(p['hal'][y0:y1]*p['hs']*k)[...,None]; img[y0:y1]=img[y0:y1]*(1-h)+p['ha']*h
            for m,x,y,q in p['st']: s.put(img,m,x,y,p['c'],q*k)
            now=[w for w in p['wt'] if w[1]<=t]; now=now[-1] if now else None; first={}
            for j,a,b in p['wt']: first.setdefault(j,a)
            for j,(m,x,y) in p['pos'].items():
                on=ez((t-first.get(j,1e9)+.06)/.22); cur=0
                if now and now[0]==j: cur=ez((t-now[1]+.06)/.18)
                elif t>=first.get(j,1e9): lst=max([b for q,a,b in p['wt'] if q==j and a<=t]); cur=1-ez((t-lst)/.4)
                s.put(img,m,x,y,p['c']*(1-cur)+p['cu']*cur,(.60+.40*on)*k)
class Film:
    def __init__(s,tl,plan):
        s.x=Text(tl,plan); s.D=tl['durationSec']; s.sc=plan['scenes']; s.cta=pill() if plan.get('cta') else None; b=[next(p['t0'] for p in s.x.ph if p['scene']==k) for k in range(len(s.sc))]; s.b=[0]+b[1:]+[s.D+.5]
        A={a['number']:a for a in tl['ayahs']}; s.cue=[]                    # cues: seconds inside the scene at which word "ayah:word" starts
        for k in range(len(s.sc)): off=s.b[k]-(.62 if k else 0); s.cue.append({f"{n}:{w['wordIndex']}":w['startMs']/1000-off for n,a in A.items() for w in reversed(a['wordTimings'])})
    def shot(s,i,t):
        a,b=s.b[i],s.b[i+1]; u=t-a+(.62 if i else 0); im=scene(s.sc[i],u,b-a+(.62 if i else 0),s.cue[i]).i
        z=1+.055*ez(cl(u/(b-a+.6))) if i%2==0 else 1.055-.05*ez(cl(u/(b-a+.6))); return cv2.warpAffine(im,np.float32([[z,0,540*(1-z)],[0,z,1250*(1-z)+s.sc[i].get('shift',20)]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    def frame(s,t):
        i=max(k for k in range(len(s.sc)) if t>=s.b[k]-(.62 if k else 0)); im=s.shot(i,t); k=(t-(s.b[i]-.62))/.80
        if i and k<1:                                                    # the next sheet of paper is drawn up over the last one
            o=s.shot(i-1,t); e=ez(k); x=np.arange(W,dtype=np.float32); ed=H+90-(H+240)*e+46*np.sin(x*.0052+i)+12*np.sin(x*.021+2*i); yy=np.arange(H,dtype=np.float32)[:,None]; m=np.clip(yy-ed[None]+.5,0,1); sh=np.clip(1-(ed[None]-yy)/70,0,1)*(yy<ed[None])*.45
            rim=np.clip(1-np.abs(yy-ed[None]-3)/3,0,1)*m; im=(o*(1-sh**1.6)[...,None])*(1-m[...,None])+(im+60*rim[...,None])*m[...,None]
        im=np.clip(im,0,255); s.x.draw(im,t); left=s.D-t
        if s.cta and left<5: k=ez((5-left)/.4); im[1300:1480]=im[1300:1480]*(1-s.cta[1]*k)+s.cta[0]*k
        return np.clip(im,0,255).astype(np.uint8)

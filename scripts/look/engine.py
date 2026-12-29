"""New look: the paper engine. Cut paper with shadow, grain and lit edge; simple people with blank faces; the ayah text.
Everything is drawn by this code (no video model, no stock pictures). A frame is a pure function of time."""
import cairo, cv2, json, math, sys, os, subprocess, zlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont
FPS=30
W,H=1080,1920
def hx(c): c=c.lstrip('#'); return np.array([int(c[i:i+2],16) for i in (0,2,4)],np.float32)
_rng=np.random.default_rng(4)
def _low(sy,sx):
    """periodic noise, so a shifted copy never shows a seam"""
    f=np.fft.rfft2(_rng.normal(0,1,(H,W))); fy=np.fft.fftfreq(H)[:,None]; fx=np.fft.rfftfreq(W)[None]
    n=np.fft.irfft2(f*np.exp(-2*(math.pi**2)*((fy*sy)**2+(fx*sx)**2)),(H,W)); return (n/n.std()).astype(np.float32)
def _paper(): return _low(1.1,1.1)*1.5+_low(5,5)*.9+_low(26,26)*1.0+_low(130,130)*1.3+_low(.7,6)*1.4
PAPER=_paper()
def smooth(c,p,closed=True,t=.5):
    n=len(p); c.move_to(*p[0])
    for i in range(n if closed else n-1):
        a,b,d,e=(p[(i-1)%n],p[i],p[(i+1)%n],p[(i+2)%n]) if closed else (p[max(0,i-1)],p[i],p[i+1],p[min(n-1,i+2)])
        c.curve_to(b[0]+(d[0]-a[0])*t/3,b[1]+(d[1]-a[1])*t/3,d[0]-(e[0]-b[0])*t/3,d[1]-(e[1]-b[1])*t/3,*d)
    if closed: c.close_path()
def blob(p,t=1.0): 
    def f(c): smooth(c,p,True,t); c.fill()
    return f
def poly(p):
    def f(c): c.move_to(*p[0]); [c.line_to(*q) for q in p[1:]]; c.close_path(); c.fill()
    return f
def line(p,w,t=1.0):
    def f(c): c.set_line_width(w); smooth(c,p,False,t); c.stroke()
    return f
def ell(x,y,rx,ry,rot=0):
    def f(c): c.save(); c.translate(x,y); c.rotate(rot); c.scale(max(abs(rx),1e-2),max(abs(ry),1e-2)); c.arc(0,0,1,0,7); c.restore(); c.fill()
    return f
def dune(pts):
    def f(c): smooth(c,pts,False,1.0); c.line_to(W+40,H+40); c.line_to(-40,H+40); c.close_path(); c.fill()
    return f
FONTS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','data','look','fonts')
def font(n,s): return ImageFont.truetype(os.path.join(FONTS,n),s,layout_engine=ImageFont.Layout.RAQM)
def glyphs(text, fnt, rtl=True):
    """alpha mask + (x offset, baseline offset, advance)"""
    kw = dict(direction='rtl', language='ar') if rtl else dict(direction='ltr')
    x0, y0, x1, y1 = fnt.getbbox(text, anchor='ls', **kw); p = 6
    im = Image.new('L', (int(x1 - x0) + 2 * p, int(y1 - y0) + 2 * p), 0)
    ImageDraw.Draw(im).text((p - x0, p - y0), text, font=fnt, fill=255, anchor='ls', **kw)
    return np.asarray(im, np.float32) / 255, x0 - p, y0 - p, fnt.getlength(text, **kw)
def wrap(t, fnt, width):
    out = ['']
    for w in t.split():
        c = (out[-1] + ' ' + w).strip()
        if fnt.getlength(c) > width and out[-1]: out.append(w)
        else: out[-1] = c
    return out
cl=lambda x,a=0.,b=1.: max(a,min(b,x))
def ez(x): x=cl(x); return x*x*(3-2*x)
def out(x): x=cl(x); return 1-(1-x)**3
def back(x,s=1.25): x=cl(x)-1; return 1+x*x*((s+1)*x+s)
def seg(t,a,b): return ez((t-a)/(b-a))
def mix(a,b,k): return tuple(p+(q-p)*k for p,q in zip(a,b)) if isinstance(a,(tuple,list)) else a+(b-a)*k
def cm(c1,c2,k): a,b=col(c1),col(c2); return a+(b-a)*k
def key(t,*ks):
    """ks: (time,value)... eased between keys"""
    if t<=ks[0][0]: return ks[0][1]
    for (a,u),(b,v) in zip(ks,ks[1:]):
        if t<=b: return mix(u,v,ez((t-a)/(b-a)))
    return ks[-1][1]
_REC=cairo.RecordingSurface
YY,XX=np.mgrid[0:H//4,0:W//4].astype(np.float32)*4+2
def col(c): return hx(c) if isinstance(c,str) else np.asarray(c,np.float32)
def fblur(m,s):
    if s<=7: return cv2.GaussianBlur(m,(0,0),s)
    h,w=m.shape; q=cv2.resize(m,(max(1,w//4),max(1,h//4)),interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(q,(0,0),s/4),(w,h),interpolation=cv2.INTER_LINEAR)
_q=np.clip(np.maximum(np.abs(np.arange(W)-540)[None]/470,np.abs(np.arange(H)-590)[:,None]/350)-.86,0,.28)/.28
TXT=(.10+.90*_q).astype(np.float32)          # quieter where the ayah sits
class Art:
    def __init__(s,top,bot):
        a,b=col(top),col(bot); g=np.linspace(0,1,H,dtype=np.float32)[:,None,None]; s.i=np.broadcast_to(a*(1-g)+b*g,(H,W,3)).copy(); s.i+=PAPER[...,None]*1.3; s.off=(0.,0.); s.k=0
    def cut(s,fn,c,c2=None,sh=.34,blur=9,dy=9,dx=3,edge=.10,tex=1.5,al=1.0,clip=None):
        rec=_REC(cairo.CONTENT_ALPHA,None); q=cairo.Context(rec); s._st(q); fn(q); x,y,w,h=rec.ink_extents()
        if w<=0 or h<=0: return
        ox,oy=s.off; m=int(blur*2.6+max(dx,dy))+3 if sh else 3
        x0,y0,x1,y1=[int(v) for v in (max(0,math.floor(x+ox)-m),max(0,math.floor(y+oy)-m),min(W,math.ceil(x+w+ox)+m),min(H,math.ceil(y+h+oy)+m))]
        if x1-x0<2 or y1-y0<2: return
        p=m if sh else 2                                                   # drawn a little larger, so a shadow at the frame edge stays right
        X0,Y0,wd,hd=x0-p,y0-p,x1-x0+2*p,y1-y0+2*p
        su=cairo.ImageSurface(cairo.FORMAT_A8,wd,hd); q=cairo.Context(su); q.set_antialias(cairo.ANTIALIAS_GOOD); s._st(q); q.translate(ox-X0,oy-Y0); fn(q); su.flush()
        M=np.frombuffer(su.get_data(),np.uint8).reshape(hd,su.get_stride())[:,:wd].astype(np.float32)/255
        if clip is not None: M=M*clip.take(np.arange(Y0,Y0+hd),0,mode='clip').take(np.arange(X0,X0+wd),1,mode='clip')
        t=s.i[y0:y1,x0:x1]
        if sh:
            S=cv2.warpAffine(M,np.float32([[1,0,dx],[0,1,dy]]),(wd,hd)); S=fblur(S,blur)[p:-p,p:-p]*sh*al; t*=(1-S)[...,None]
        E=np.clip(M-cv2.warpAffine(M,np.float32([[1,0,1],[0,1,2]]),(wd,hd)),0,1)[p:-p,p:-p][...,None] if edge else 0
        M=(M[p:-p,p:-p]*al)[...,None]; a=col(c)
        if c2 is not None:
            b=col(c2); g=np.clip((np.arange(y0,y1,dtype=np.float32)-y-oy)/max(1,h),0,1)[:,None,None]; a=a*(1-g)+b*g
        if tex:
            r=zlib.crc32(str(c if isinstance(c,str) else len(c)).encode()); a=a+PAPER.take(np.arange(y0,y1)-int(oy)+r%907,0,mode='wrap').take(np.arange(x0,x1)-int(ox)+r%577,1,mode='wrap')[...,None]*tex
        t*=1-M; t+=(a+255*edge*E)*M
    def _st(s,q): q.set_line_cap(cairo.LINE_CAP_ROUND); q.set_line_join(cairo.LINE_JOIN_ROUND)
    def glow(s,x,y,r,c,a,sy=1.0):
        if a<=.004: return
        x+=s.off[0]; y+=s.off[1]; g=np.exp(-(((XX-x)**2+((YY-y)/sy)**2)/r**2))*a; g=cv2.resize(g,(W,H),interpolation=cv2.INTER_LINEAR)[...,None]; s.i+=(col(c)-s.i*.55)*g*(1-.25*g)
# ---------- people ----------
def ik(sh,hand,l1=212,l2=205,bend=1):
    dx,dy=hand[0]-sh[0],hand[1]-sh[1]; d=min(math.hypot(dx,dy),(l1+l2)*.995); a=math.atan2(dy,dx); q=math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d+1e-6),-1,1))
    e=(sh[0]+l1*math.cos(a+bend*q),sh[1]+l1*math.sin(a+bend*q)); return [sh,e,(sh[0]+d*math.cos(a),sh[1]+d*math.sin(a))]
class Fig:
    """local units: a standing adult is about 1000 tall, feet at (0,0), facing +x"""
    def __init__(s,art,x,y,sc,flip=False): s.a,s.x,s.y,s.k,s.f=art,x,y,sc,-1 if flip else 1
    def P(s,p): return [(s.x+s.f*a*s.k,s.y+b*s.k) for a,b in p]
    def blob(s,p,c,c2=None,t=1.0,**k): s.a.cut(blob(s.P(p),t),c,c2,**{**dict(sh=.26,blur=7,dy=6),**k})
    def line(s,p,w,c,**k): s.a.cut(line(s.P(p),w*s.k),c,**{**dict(sh=.26,blur=7,dy=6),**k})
    def ell(s,x,y,rx,ry,c,rot=0,**k): (X,Y),=s.P([(x,y)]); s.a.cut(ell(X,Y,rx*s.k,ry*s.k,rot*s.f),c,**{**dict(sh=.2,blur=6,dy=5),**k})
    def arm(s,p,w0,w1,c,skin,**k):
        q=s.P(p); n=16; pts=[]
        for i in range(len(q)-1): pts+=[(q[i][0]+(q[i+1][0]-q[i][0])*j/n,q[i][1]+(q[i+1][1]-q[i][1])*j/n) for j in range(n)]
        pts=np.array(pts+[q[-1]]); pad=np.pad(pts,((4,4),(0,0)),'edge'); pts=np.stack([np.convolve(pad[:,d],np.ones(9)/9,'valid') for d in (0,1)],1)
        d=pts[-1]-pts[-7]; d=d/(np.hypot(*d)+1e-6); h=pts[-1]+d*w1*s.k*.62; L=len(pts)
        s.a.cut(ell(h[0],h[1],w1*s.k*.62,w1*s.k*.36,math.atan2(d[1],d[0])),skin,sh=.2,blur=5,dy=4)
        Q=[]; N=np.gradient(pts,axis=0); N=np.stack([-N[:,1],N[:,0]],1); N/=np.hypot(N[:,0],N[:,1])[:,None]+1e-6; r=(w0+(w1-w0)*np.arange(L)/L)[:,None]*s.k/2
        def f(c):
            A=pts+N*r; B=(pts-N*r)[::-1]; c.move_to(*A[0]); [c.line_to(*z) for z in A[1:]]; [c.line_to(*z) for z in B]; c.close_path(); c.set_fill_rule(cairo.FILL_RULE_WINDING); c.fill()
            for z,R in ((pts[0],r[0,0]),(pts[-1],r[-1,0])): c.arc(z[0],z[1],R,0,7); c.fill()
            m=pts[L//2]; c.arc(m[0],m[1],r[L//2,0],0,7); c.fill()
        s.a.cut(f,c,**{**dict(sh=.3,blur=7,dy=6),**k}); return h
def rot(x,y,tilt): c,n=math.cos(tilt),math.sin(tilt); return lambda p:[(x+a*c-b*n,y+a*n+b*c) for a,b in p]
def head_man(g,x,y,skin,cloth,cloth2,agal='#1f1b1a',tilt=0,sway=0):
    r=rot(x,y,tilt); w=lambda p:r([(a-sway*max(0,b)/170,b) for a,b in p])
    g.blob(r([(-30,40),(-34,95),(34,95),(24,40)]),skin,sh=0)
    g.blob(w([(-80,-30),(-104,60),(-118,170),(-70,200),(-20,150),(-10,60)]),cloth2)
    g.blob(r([(-34,-52),(10,-62),(44,-40),(52,-6),(50,30),(30,60),(4,66),(-26,44),(-42,0)]),skin,sh=.12)
    g.blob(w([(50,-34),(40,-66),(4,-86),(-44,-76),(-76,-36),(-84,30),(-92,110),(-74,176),(-34,150),(-18,96),(-14,40),(-2,-4),(22,-30)]),cloth)
    if agal: g.line(r([(-74,-42),(-30,-64),(14,-66),(48,-46)]),13,agal,sh=.15,blur=3,dy=2); g.line(r([(-75,-28),(-30,-50),(14,-52),(50,-33)]),9,agal,sh=0)
def head_woman(g,x,y,skin,cloth,tilt=0):
    r=rot(x,y,tilt); g.blob(r([(56,-14),(44,-62),(2,-84),(-48,-70),(-78,-20),(-86,50),(-108,140),(-40,190),(50,170),(60,90),(44,58)]),cloth); g.blob(r([(20,-44),(44,-28),(50,8),(40,42),(16,54),(0,34),(-4,-10)]),skin,sh=0)
def standing(g,robe,robe2,b=0,hem=0): g.blob([(-88+b*.7,-790),(-128+b*.4,-600),(-140,-300),(-158+hem,-10),(-60+hem,8),(60+hem,8),(138+hem,-10),(118,-320),(108+b*.4,-600),(92+b*.8,-760),(40+b,-836),(-36+b,-838)],robe,robe2,t=.9,sh=.34)
def feet(g,walk=0,c='#5a3a28'):
    for x,s in ((-50,1),(66,-1)): u=x+58*math.sin(walk)*s; y=-20*max(0,math.cos(walk)*s)*abs(math.sin(walk)) if walk else 0; g.blob([(u-44,-14+y),(u+30,-18+y),(u+62,4+y),(u+40,16+y),(u-44,16+y)],c,sh=.3)
WH='#f3ecdd'; SK='#b67a52'; SK2='#9a6240'
rise=lambda t,d,h=520,s=1.1,T=.8: (0,(1-back((t-d)/T,s))*h)
def seated(g,t,robe,robe2,cl_,cl2,sk,lean=0,nod=0,woman=False,agal='#1f1b1a',ph=0):
    g.blob([(-190,-60),(-120,-190),(60,-200),(210,-110),(250,-20),(120,20),(-120,20)],robe2,sh=.35)
    L=lambda p:[(x+lean*(-y/600),y) for x,y in p]; br=3*math.sin(t*1.8+ph)
    g.blob(L([(-100,-560-br),(-150,-380),(-160,-150),(-60,-90),(90,-110),(110,-300),(92,-500-br),(50,-590-br),(-40,-600-br)]),robe,robe2)
    if woman: head_woman(g,10+lean*1.1,-655-br,sk,cl_,tilt=nod)
    else: head_man(g,10+lean*1.1,-670-br,sk,cl_,cl2,tilt=nod,sway=6*math.sin(t*1.4+ph),agal=agal)
def beard(g,x,y,tilt,c='#d9d4c8'): g.blob(rot(x,y,tilt)([(-22,30),(20,36),(50,26),(44,70),(18,104),(-14,84)]),c,sh=.12,blur=4,dy=3)
def palm(a,t,x,b,s,d=.1,g=('#4f8a5c','#5f9b66'),trunk='#8a6a45'):
    a.off=rise(t,d,560); sw=9*math.sin(t*1.3+x); a.cut(line([(x,b),(x+14*s,b-160*s),(x+4*s+sw,b-300*s)],24*s,.9),trunk,sh=.25)
    for i,th in enumerate((-2.9,-2.5,-2.05,-1.57,-1.1,-.65,-.25)):
        X,Y=x+4*s+sw,b-300*s; th+=.07*math.sin(t*1.9+i); e=(X+190*s*math.cos(th),Y+130*s*math.sin(th)+60*s*abs(math.cos(th))); m=((X+e[0])/2,(Y+e[1])/2-36*s); a.cut(blob([(X,Y),(m[0],m[1]-13*s),e,(m[0]+4*s,m[1]+16*s)],.9),g[i<4],sh=.25,blur=6)
    a.off=(0,0)
def birds(a,t,c,y,v=80,n=5,x0=-60,s=1.0):
    for i in range(n): x=x0+(t*v+i*66)*(1 if v>0 else 1); yy=y+30*abs(i-n//2)+12*math.sin(t*1.3+i); f=math.sin(t*8+i)*13*s; a.cut(line([(x-22*s,yy-f),(x-8*s,yy-2),(x,yy+3),(x+8*s,yy-2),(x+22*s,yy-f)],4.5*s,.8),c,sh=0,edge=0,tex=0)
def arch(x,w,tp,b):
    def f(c): c.move_to(x-w,b); c.line_to(x-w,tp+w*.9); c.curve_to(x-w,tp+w*.3,x-w*.45,tp+w*.12,x,tp); c.curve_to(x+w*.45,tp+w*.12,x+w,tp+w*.3,x+w,tp+w*.9); c.line_to(x+w,b); c.close_path(); c.fill()
    return f
def walkman(a,t,x,y,s,robe,robe2,cl_,cl2,sk,wk,flip=False,b=6,tilt=.04,hem=1,agal='#1f1b1a',bd=None):
    G=Fig(a,x,y-(7*abs(math.sin(wk)) if wk else 0),s,flip); feet(G,wk); standing(G,robe,robe2,b,8*math.sin(wk) if wk else 0); head_man(G,12+b*.8,-905,sk,cl_,cl2,tilt=tilt,sway=6*math.sin(t*1.9+x*.01),agal=agal)
    if bd: beard(G,12+b*.8,-905,tilt,bd)
    return G
def moonp(x,y,r,p):
    th=np.linspace(-math.pi/2,math.pi/2,24); return poly([(x+r*math.cos(q),y+r*math.sin(q)) for q in th]+[(x+r*(1-2*p)*math.cos(q),y+r*math.sin(q)) for q in th[::-1]])
def dhow(a,x,y,s,t,hull='#6b3f26',sail='#f6ead0',sail2='#e2cda0',ph=0,f=1):
    r=.03*math.sin(t*1.1+ph); y+=7*s*math.sin(t*1.4+ph); c_,n_=math.cos(r),math.sin(r); P=lambda p:[(x+f*(u*c_-v*n_)*s,y+(u*n_+v*c_)*s) for u,v in p]
    a.cut(line(P([(-20,-30),(-6,-330)]),12*s),'#4d2f1e',sh=.2)
    b=18*math.sin(t*1.3+ph); a.cut(blob(P([(-120,-90),(-10,-330),(96,-420),(84+b,-250),(130+b*.6,-84),(10,-70)]),.55),sail,sail2,sh=.35)
    a.cut(blob(P([(-190,-62),(-120,-30),(80,-34),(190,-86),(150,14),(60,40),(-110,36),(-160,0)]),.6),hull,'#4a2918',sh=.35); a.cut(line(P([(-172,-36),(-100,-12),(70,-14),(172,-52)]),6*s),'#d9a458',sh=0,edge=0)
def sea(a,t,y0,cols,n=5,amp=9,gap=74):
    for i in range(n):
        y=y0+i*gap*(1+.12*i); a.cut(dune([(x+(34*math.sin(t*.9+i)),y+amp*math.sin(x*.011+t*(1.1+.1*i)+i*1.7)) for x in range(-160,1300,90)]),cols[min(i,len(cols)-1)],sh=.22,blur=12,dy=-3)
def sheet(a,x,y,w,h,t,lines,c='#4b3527',tilt=0.,skew=0):
    R=rot(x,y,tilt); a.cut(poly(R([(-w/2+skew,-h/2),(w/2+skew,-h/2),(w/2,h/2),(-w/2,h/2)])),'#fffaf0','#efe1be',sh=.38,blur=12)
    for j,k in enumerate(lines):
        if k>0: yy=-h/2+22+j*(h-34)/max(1,len(lines)); L=(w-44)*(1,.92,.97,.8,.95,.62)[j%6]; a.cut(line(R([(w/2-22,yy),(w/2-22-L*k*.5,yy+2*math.sin(j)),(w/2-22-L*k,yy)]),5.4,.6),c,sh=0,edge=0,tex=0)
def desk(a,x,y,w,c1='#8a5631',c2='#5f3720'):
    a.cut(poly([(x-w*.46,y-34),(x+w*.46,y-34),(x+w/2,y),(x-w/2,y)]),c1,'#74452a',sh=.4); a.cut(poly([(x-w/2,y),(x+w/2,y),(x+w/2,y+20),(x-w/2,y+20)]),c2,sh=.3)
    for s in (-1,1): a.cut(poly([(x+s*w*.44-12,y+20),(x+s*w*.44+12,y+20),(x+s*w*.44+8,y+88),(x+s*w*.44-8,y+88)]),c2,sh=.3)
def handL(g,sh,p,x,y,sc,flip,l=225,w=(92,50),bend=1):          # hand target given in page coordinates
    f=-1 if flip else 1; return lambda c,sk: g.arm(ik(sh,(f*(p[0]-x)/sc,(p[1]-y)/sc),l,l-10,bend),*w,c,sk)
def reed(a,h,p): a.cut(line([(h[0]+2,h[1]-46),(h[0]+10,h[1]-10),p],7,.5),'#6b4a24',sh=.3,blur=4,dy=4)
def child(a,x,y,s,flip,t,robe,robe2,hand,walk=0,sk=SK,hair='#2e211c'):
    C=Fig(a,x,y,s,flip); feet(C,walk) if walk is not None else None
    C.blob([(-120,-60),(-100,-300),(-60,-520),(50,-530),(100,-300),(130,-60),(40,-30),(-70,-30)],robe,robe2,sh=.35); C.ell(0,-610,96,108,sk); C.blob([(-104,-600),(-96,-700),(-10,-744),(80,-712),(98,-640),(20,-672),(-50,-650),(-70,-570)],hair,sh=.1)
    C.arm(ik((10,-430),hand,150,142,1),80,56,robe,sk); return C
def camel(a,x,y,s,t,c='#b5764a',c2='#96593a',ph=0):
    P=lambda p:[(x+u*s,y+v*s+4*s*math.sin(t*4+ph)) for u,v in p]
    for i,u in enumerate((-70,-44,58,84)): k=24*math.sin(t*4+ph+i*1.7); a.cut(line([(x+u*s,y-120*s),(x+(u+k*.5)*s,y-60*s),(x+(u+k)*s,y)],15*s,.6),c2,sh=.1)
    a.cut(blob(P([(-110,-150),(-70,-190),(-20,-262),(30,-196),(90,-176),(150,-190),(176,-276),(196,-300),(238,-292),(236,-268),(204,-262),(186,-160),(110,-104),(-60,-104)]),.8),c,c2,sh=.25); a.cut(blob(P([(-64,-196),(-18,-256),(28,-200),(20,-140),(-52,-140)]),.7),'#a63a2e',sh=.2)


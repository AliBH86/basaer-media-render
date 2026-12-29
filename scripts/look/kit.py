"""New look: the reusable set. A scene is written as data (place, colours, light, things, people and what they do, each at a
word of the ayah) and drawn here. Nothing here ever draws Allah, a prophet, an angel, a named person or the unseen."""
from engine import *
from engine import _REC
def _p(top,bot,l1,l2,l3,acc,ink,hot,halo,hs,dark=0): return dict(sky=(top,bot),l=(l1,l2,l3),acc=acc,ink=ink,hot=hot,halo=halo,hs=hs,dark=dark)
C='#fbf3e2'; G='#ffd27a'
PAL=dict(
 dawn=_p('#c3d3e8','#fbd9b6','#b3a5b8','#9c8794','#c79f78','#e08a5a','#2a2a44','#b0451f','#f3eeee',.55),
 morning=_p('#bfe0e2','#fbe3b4','#a9cdb2','#86b38c','#dcc08e','#e0803c','#17383d','#b0451f','#eaf3e6',.55),
 noon=_p('#9fd0de','#f4efd0','#9cc7c4','#7fb39a','#cdb67c','#d9583f','#14343f','#a8381c','#e8f3ee',.55),
 gold=_p('#f3e0b6','#e8bd80','#dcae74','#c98a52','#b0713f','#7c2f2a','#2b1a12','#a5381f','#fbeccb',.58),
 coral=_p('#f3c9b4','#fbe6c6','#e9ab8d','#dd9d78','#e7bd8a','#2f7f86','#4a1f1c','#a8381c','#fdeedd',.55),
 mint=_p('#cfe4c6','#f7ecc8','#b0cf9f','#8fb77f','#b9a76a','#c9417a','#23381f','#a8381c','#eff5de',.55),
 rose=_p('#eec6d2','#fbe9dd','#d79fae','#bd8092','#d8b294','#5b7f6b','#45203a','#a3301f','#fbeef0',.55),
 lilac=_p('#c6c3ea','#f3dfe2','#a59cce','#877db3','#b7a2a4','#d98a3c','#272250','#a8381c','#efedfa',.55),
 pale=_p('#bccfe2','#eef1ee','#a9bccd','#8ea5b8','#dfe3df','#c05a3a','#1c2e46','#a8381c','#eef3f7',.55),
 olive=_p('#dfe0b4','#f4e6bb','#b6b578','#96985a','#b48f56','#8c3a2c','#2f2f14','#a5381f','#f6f4d8',.55),
 dusk=_p('#45386c','#ee9c86','#7a5a7e','#684563','#54364e','#f0c070','#fdf1e2',G,'#2b2450',.66,1),
 night=_p('#10203c','#35527a','#27405f','#1f3450','#26443f','#e9b25a',C,G,'#0f1d36',.70,1),
 plum=_p('#3a2740','#7a4a48','#5a3a50','#4a2e40','#a5673f','#5e8a86','#fbf0dc','#ffcb74','#2a1a2e',.68,1),
 teal=_p('#163f48','#3b7f78','#28635f','#1f5054','#c08d4e','#e0a24a','#fdf3df','#ffcf74','#103640',.66,1),
 ember=_p('#2a1a22','#96452e','#6d332a','#4c231e','#331613','#f0905a','#fbeee0','#ffc27a','#241318',.72,1),
 storm=_p('#39465a','#8d9ba3','#5c6c78','#4b5a66','#3d4953','#f0d9a0','#f8f3e6',G,'#28323f',.70,1),
 indigo=_p('#1d1a4a','#6a5aa8','#443c80','#363068','#5a4a78','#f2b8a0','#f8f1ff','#ffd98a','#17143c',.70,1),
)
LAND={'dunes','mountains','sea','plain','soil','waterfall','river','canyon','forest','field','road','hill','clouds'}   # places with nobody in them unless the plan adds people
def rng(P,n): return np.random.default_rng(zlib.crc32((str(P['sky'][0])+str(n)).encode()))
def lands(a,P,t,ys,amp=34,seed=1,n=6,drift=0,al=1):
    for i,y in enumerate(ys):
        r=rng(P,seed*10+i); c=P['l'][min(i,2)]; a.cut(dune([(-60+j*1200/(n-1),y+r.uniform(-amp,amp)) for j in range(n)]),c,cm(c,'#000000',.16) if not isinstance(c,np.ndarray) else c,sh=.32,blur=18)
def tree(a,x,b,s,t,g=1,c=('#3f7a4c','#5a9a5e','#6fae66'),fruit=None,seed=3,n=70):
    if g<=.02: return
    q=np.random.default_rng(seed); h=(.35+.65*g)*s; sw=6*math.sin(t*1.1+x); a.cut(blob([(x-24*h,b),(x-12*h,b-190*h),(x-16*h,b-330*h),(x+14*h,b-335*h),(x+16*h,b-190*h),(x+30*h,b)],.8),'#6b4630','#432a1c',sh=.35)
    for e in ((-120,-370),(110,-400),(0,-460)): a.cut(line([(x,b-270*h),(x+e[0]*.5*h+sw*.4,b+(e[1]+60)*h),(x+e[0]*h+sw,b+e[1]*h)],17*h,.8),'#573824',sh=.2)
    for i in range(int(n*cl(g*1.4-.4))+1):
        th=q.uniform(0,6.28); R=q.uniform(0,1)**.6; X=x+R*220*h*math.cos(th)+sw*1.4; Y=b-430*h+R*140*h*math.sin(th); z=q.uniform(24,40)*h; a.cut(ell(X+3*math.sin(t*2+i),Y,z,z*.5,th+.25*math.sin(t*1.8+i)),c[i%3],sh=.2,blur=5,dy=4)
        if fruit and i%9==0 and g>.85: a.cut(ell(X,Y+20,11*h,12*h),fruit,sh=.25,blur=3)
def houses(a,P,t,y,n=5,seed=2,lit=None,cols=None,s=1.0):
    q=rng(P,seed); xs=sorted(q.uniform(-20,1060,n)); cols=cols or [cm(P['l'][1],'#fff0d8',.55),cm(P['l'][2],'#fff0d8',.45),cm(P['l'][0],'#fff0d8',.6)]
    if P['dark']: cols=[cm(P['l'][0],'#8a7a98',.25),cm(P['l'][1],'#8a7a98',.2),cm(P['l'][0],'#a08a98',.3)]
    for i in range(n):
        x=40+i*1000/(n-1)+q.uniform(-30,30); w=q.uniform(70,112)*s; h=q.uniform(150,290)*s; c=cols[i%3]; a.off=rise(t,.05*i,260); Y=y-h
        a.cut(poly([(x-w,Y),(x+w,Y-5),(x+w,y+260),(x-w,y+260)]),c,cm(P['l'][2],'#000000',.05),sh=.33,blur=14)
        if i%2==0: a.cut(lambda k,x=x,w=w,Y=Y: ([k.rectangle(x-w+j*w*2/5,Y-12,w*2/9,16) for j in range(5)],k.fill()),c,sh=.15)
        for j,(u,v) in enumerate(((-.5,50),(.28,50),(-.5,128),(.28,128))):
            if v<h-20:
                on=0 if lit is None else seg(t,lit+.22*((i*3+j*2)%11),lit+.22*((i*3+j*2)%11)+.3); X=x+w*u; a.cut(poly([(X,Y+v),(X+24,Y+v),(X+24,Y+v+38),(X,Y+v+38)]),cm(cm(P['l'][1],'#20243a',.45),'#ffd58c',on),sh=0,edge=0,tex=0)
                if on>.5 and P['dark']: a.glow(X+12,Y+v+18,60,'#ffcf82',.20*on)
        a.off=(0,0)
def grass(a,P,t,y,n=26,seed=4,c=('#6f9e58','#8fb566','#5a8a4e'),g=1.):
    if g<=.03: return
    q=np.random.default_rng(seed); c=c if not P['dark'] else tuple(cm(v,'#16303a',.45) for v in c)
    for i in range(n):
        x=q.uniform(-10,W+10); Y=y+q.uniform(0,150); h=q.uniform(40,84)*g; sw=9*math.sin(t*1.8+x*.01)
        def f(k,x=x,Y=Y,h=h,sw=sw):
            for d,z in ((-20,.72),(0,1.),(19,.8)): k.move_to(x-6+d*.2,Y); k.curve_to(x+d*.4,Y-h*z*.5,x+d+sw*.6,Y-h*z*.8,x+d*1.5+sw,Y-h*z); k.curve_to(x+d+sw*.6+7,Y-h*z*.7,x+d*.4+8,Y-h*z*.4,x+7+d*.2,Y); k.close_path()
            k.fill()
        a.cut(f,c[i%3],sh=.15,blur=4)
def flowers(a,t,y,g,n=16,seed=7,c=('#e8745a','#f2a65a','#f4efe4','#d9688a')):
    q=np.random.default_rng(seed)
    for i in range(n):
        x=q.uniform(20,W-20); Y=y+q.uniform(0,190); k=back(cl(g*1.6-.6*i/n)); h=q.uniform(70,130)*k; sw=8*math.sin(t*1.7+i)
        if k<=.03: continue
        a.cut(line([(x,Y),(x+sw*.4,Y-h*.6),(x+sw,Y-h)],6,.8),'#4d8c52',sh=.15); a.cut(ell(x+16,Y-h*.4,18*k,8*k,-.5),'#6aa65e',sh=.15)
        for j in range(6): z=j*math.pi/3+sw*.03; a.cut(ell(x+sw+16*k*math.cos(z),Y-h+16*k*math.sin(z),14*k,10*k,z),c[i%4],sh=.15,blur=3,dy=3)
        a.cut(ell(x+sw,Y-h,9*k,9*k),'#f4c95d',sh=.1,blur=2)
# ---------- places ----------
def p_dunes(a,P,t,D,o): lands(a,P,t,(1130,1290,1500),amp=46,seed=o.get('v',1))
def p_plain(a,P,t,D,o): lands(a,P,t,(1190,1300,1440),amp=14,seed=o.get('v',1)); 
def p_hill(a,P,t,D,o): lands(a,P,t,(1180,1330),amp=40,seed=o.get('v',1)); a.cut(dune([(-60,1720),(180,1650),(540,1560),(900,1640),(1140,1730)]),P['l'][2],cm(P['l'][2],'#000000',.25),sh=.42,blur=22)
def p_mountains(a,P,t,D,o):
    for i,(y,h,k) in enumerate(((1270,330,0),(1360,270,1),(1470,170,1))):
        r=rng(P,o.get('v',1)*7+i); xs=np.linspace(-120,1200,7 if i else 6); pts=[(-140,H)]
        for j,x in enumerate(xs): pts+=[(x+r.uniform(-20,20),y-(h*r.uniform(.72,1.05) if j%2 else h*r.uniform(.05,.3)))]
        pts+=[(1220,H)]; c=cm(P['l'][0],P['sky'][1],.35) if i==0 else P['l'][k]; a.cut(poly(pts),c,cm(P['l'][k],'#000000',.12),sh=.35,blur=20)
        if i<2 and o.get('snow',1):
            for x,yy in pts[1:-1]:
                if yy<y-h*.6: a.cut(poly([(x,yy+2),(x-34,yy+58),(x-12,yy+46),(x+4,yy+66),(x+18,yy+44),(x+36,yy+60)]),'#fbf6ea',sh=0,edge=0,al=.85 if not P['dark'] else .4)
    a.cut(dune([(-40,1560),(300,1530),(760,1580),(1120,1540)]),P['l'][2],cm(P['l'][2],'#000000',.2),sh=.35,blur=18)
def water(P): return [cm(cm(P['l'][0],'#2f8f98',.72),'#000000',.05*i+(.25 if P['dark'] else 0)) for i in range(5)]
def p_sea(a,P,t,D,o): sea(a,t,o.get('y',1170),water(P),6,amp=o.get('amp',10),gap=84)
def p_harbour(a,P,t,D,o):
    sea(a,t,1130,water(P)[:1],1); dhow(a,-140+t*46,1150,.46,t,ph=1); dhow(a,1240-t*34,1178,.6,t,'#7a4a2c','#f2c27c','#dd9a52',ph=2,f=-1); sea(a,t+3,1210,water(P)[1:],3,gap=80)
    a.cut(poly([(-40,1560),(1120,1530),(1120,1960),(-40,1960)]),P['l'][2],cm(P['l'][2],'#000000',.25),sh=.45,blur=20,dy=-4)
    for j in range(9): a.cut(line([(60+j*128,1556),(20+j*140,1910)],3.5),cm(P['l'][2],'#000000',.3),sh=0,edge=0,tex=0,al=.5)
def p_garden(a,P,t,D,o):
    lands(a,P,t,(1120,1250),amp=22,seed=o.get('v',1)); fr=o.get('fruit','#d9583f'); q=o.get('v',1)
    for i,(x,s) in enumerate(((120,.78),(930,.9),(560,.5))): tree(a,x+30*math.sin(q*2+i),1420-60*(i==2),s,t,fruit=fr,seed=3+i+q)
    a.cut(dune([(-40,1430),(400,1400),(800,1430),(1120,1410)]),'#8fb566' if not P['dark'] else '#3c6448',P['l'][2],sh=.35,blur=18); grass(a,P,t,1450,18,seed=q+4)
def p_courtyard(a,P,t,D,o):
    w=cm(P['l'][2],'#fff4dc',.55 if not P['dark'] else .12); a.cut(poly([(-20,1060),(1100,1044),(1100,1700),(-20,1700)]),w,cm(w,'#000000',.12),sh=.28,blur=16)
    for x in (150,540,930): a.cut(arch(x,100,1110,1500),cm(w,'#000000',.2),sh=.3); a.cut(arch(x,78,1136,1500),cm(P['acc'],P['l'][0],.55),cm(P['acc'],P['l'][1],.75),sh=0,edge=0)
    a.cut(poly([(-20,1030),(1100,1014),(1100,1062),(-20,1078)]),cm(w,'#ffffff',.3),sh=.3); a.cut(dune([(-40,1500),(540,1490),(1120,1502)]),P['l'][2],cm(P['l'][2],'#000000',.25),sh=.35,blur=16)
    for i in range(8): X=-20+i*160; a.cut(poly([(X,1660),(X+80,1630),(X+160,1660),(X+80,1690)]),cm(P['l'][2],'#ffffff',.18),sh=0,edge=0,al=.6)
    if o.get('fountain'):
        a.cut(ell(540,1512,126,22),'#7fb0b5',sh=.3); a.cut(ell(540,1506,112,16),'#c8e8e8',sh=0); a.cut(poly([(531,1506),(549,1506),(545,1404),(535,1404)]),'#6b9ca2',sh=.2)
        for i in range(26): u=((t*.9+i/26)%1); s=-1 if i%2 else 1; v=(.35+.65*((i*7)%13)/13); a.cut(ell(540+s*92*v*u,1402-120*u*(1-u)*2.2*v+100*u*u,4.5,6),'#eafafa',sh=0,edge=0,tex=0,al=.9*(1-u*.4))
def p_village(a,P,t,D,o):
    lands(a,P,t,(1130,),amp=20,seed=o.get('v',1)); houses(a,P,t,1300,5,seed=o.get('v',1)+1,lit=o.get('lit'),s=.72); a.cut(dune([(-40,1310),(500,1290),(1120,1316)]),P['l'][1],P['l'][2],sh=.3,blur=16)
    houses(a,P,t,1520,o.get('n',4),seed=o.get('v',1)+5,lit=o.get('lit'),s=1.0); a.cut(dune([(-40,1540),(400,1520),(1120,1546)]),P['l'][2],cm(P['l'][2],'#000000',.25),sh=.38,blur=18)
def p_field(a,P,t,D,o):
    lands(a,P,t,(1130,),amp=24,seed=o.get('v',1)); g=o.get('grow'); g=1 if g is None else seg(t,g,g+3.2); c=cm('#b98f55','#d9b04a',g) if not P['dark'] else cm('#6b5538','#8f7a3f',g)
    for r in range(6):
        y=1240+r*92+r*r*5; a.cut(dune([(-40,y),(540,y-10),(1120,y+4)]),cm(P['l'][1],c,.35+.1*r),cm(P['l'][2],'#000000',.15),sh=.25,blur=12); q=np.random.default_rng(r+1); n=34-3*r
        for i in range(n):
            x=(i+.5)*W/n+q.uniform(-9,9); h=(52+15*r)*(.12+.88*g)*q.uniform(.85,1.1); sw=(9+3*r)*math.sin(t*1.7+x*.008+r*.6)
            a.cut(line([(x,y+26),(x+sw*.4,y+26-h*.6),(x+sw,y+26-h)],3.4+.5*r,.8),'#8d9a46' if g<.7 else c,sh=0,edge=0)
            if g>.5: k=(g-.5)*2; a.cut(ell(x+sw*1.1,y+26-h-9*k,(5+r*.8)*k,(15+2.2*r)*k,.1+sw*.02),'#e8bb4c',sh=.12,blur=3,dy=2)
def p_road(a,P,t,D,o):
    lands(a,P,t,(1150,1260),amp=26,seed=o.get('v',1)); a.cut(dune([(-40,1360),(540,1340),(1120,1366)]),P['l'][2],cm(P['l'][2],'#000000',.22),sh=.35,blur=18)
    a.cut(blob([(530,1346),(560,1346),(640,1440),(560,1540),(700,1700),(980,1960),(160,1960),(330,1700),(300,1560),(470,1440)],.9),cm(P['l'][2],'#fff0d0',.5 if not P['dark'] else .28),cm(P['l'][2],'#fff0d0',.25),sh=.2,blur=12)
def p_river(a,P,t,D,o):
    lands(a,P,t,(1130,1230),amp=34,seed=o.get('v',1)); g='#7fae62' if not P['dark'] else '#35604a'; a.cut(dune([(-40,1330),(540,1310),(1120,1340)]),g,cm(g,'#000000',.25),sh=.35,blur=18)
    A=[(560,1316),(600,1316),(690,1420),(560,1520),(690,1680),(1010,1960),(300,1960),(380,1700),(300,1540),(500,1420)]; wv=water(P); a.cut(blob(A,.9),cm(wv[0],'#ffffff',.25),wv[2],sh=.3,blur=10)
    for i in range(26): u=((t*.14+i/26)%1); y=1340+580*u**1.4; w_=26+300*u**1.6; x=560-60*math.sin(u*5)+(((i*37)%17)/17-.5)*w_; a.cut(line([(x-22*(.4+u),y),(x,y+4),(x+22*(.4+u),y)],2+2.4*u),'#f2fbf8',sh=0,edge=0,tex=0,al=.65)
    grass(a,P,t,1500,10,seed=9)
def p_waterfall(a,P,t,D,o):
    r=cm(P['l'][1],'#6a5a50',.4); lands(a,P,t,(1090,),amp=16,seed=o.get('v',1)); wv=water(P)
    a.cut(poly([(-40,980),(360,960),(400,1040),(410,1620),(-40,1700)]),r,cm(r,'#000000',.35),sh=.45,blur=22); a.cut(poly([(1120,940),(720,968),(690,1040),(676,1620),(1120,1700)]),cm(r,'#ffffff',.08),cm(r,'#000000',.35),sh=.45,blur=22)
    a.cut(poly([(384,1000),(712,1000),(690,1640),(400,1640)]),cm(wv[0],'#ffffff',.62),cm(wv[1],'#ffffff',.3),sh=.2)
    for i in range(46): q=(i*61%97)/97; x=396+q*300; y=1000+((t*(300+90*(i%4))+i*83)%640); a.cut(line([(x,y),(x+2,y+60+30*(i%3))],2.4+(i%3)),'#ffffff',sh=0,edge=0,tex=0,al=.55)
    a.cut(dune([(-40,1620),(540,1650),(1120,1610)]),wv[1],wv[3],sh=.35,blur=16)
    for i in range(22): u=(t*.5+i/22)%1; x=540+(((i*37)%23)/23-.5)*380; a.cut(ell(x+30*math.sin(i),1640-70*u,34*(1-u)+8,20*(1-u)+5),'#ffffff',sh=0,edge=0,tex=0,al=.42*(1-u))
    for i,(x,y,s) in enumerate(((80,1660,1.),(240,1690,.8),(860,1670,.9),(1010,1700,1.1))):
        for j in range(7): th=-math.pi/2+(j-3)*.33+.05*math.sin(t*1.8+j); a.cut(ell(x+62*s*math.cos(th),y+76*s*math.sin(th),34*s,13*s,th),('#4f8a5c','#6aa65e')[j%2],sh=.2,blur=4)
def p_canyon(a,P,t,D,o):
    lands(a,P,t,(1180,),amp=18,seed=o.get('v',1)); 
    for i,(x,s) in enumerate(((0,1),(1080,-1))):
        for k,(w,y) in enumerate(((330,980),(250,1120),(180,1300))): c=cm(P['l'][k],P['acc'],.18); a.cut(blob([(x-s*60,y-20),(x+s*w*.7,y),(x+s*w,y+60),(x+s*w*.86,y+260),(x+s*w*1.05,H),(x-s*60,H)],.5),c,cm(c,'#000000',.2),sh=.42,blur=22); [a.cut(line([(x,y+90+j*70),(x+s*w*.86,y+80+j*74)],4),cm(c,'#000000',.18),sh=0,edge=0,al=.5) for j in range(4)]
    a.cut(dune([(-40,1600),(540,1570),(1120,1610)]),P['l'][2],cm(P['l'][2],'#000000',.25),sh=.35,blur=18)
def p_forest(a,P,t,D,o):
    lands(a,P,t,(1120,),amp=20,seed=o.get('v',1)); G_=[('#5f9a6a','#77b07a','#4b8258'),('#3f7a52','#558f60','#2f6644')] if not P['dark'] else [('#2c4f5c','#365d66','#22424f'),('#1f3c48','#284a52','#17303c')]
    for i in range(7): tree(a,-10+i*180,1330+10*(i%2),.62,t,c=G_[0],seed=20+i,n=36)
    a.cut(dune([(-40,1330),(540,1320),(1120,1340)]),P['l'][1],P['l'][2],sh=.3,blur=18)
    for i,x in enumerate((60,340,790,1040)): tree(a,x,1560+14*(i%2),.98,t,c=G_[1],seed=30+i,n=58)
    a.cut(dune([(-40,1560),(540,1540),(1120,1566)]),G_[1][2],cm(G_[1][2],'#000000',.3),sh=.35,blur=18); grass(a,P,t,1600,16,seed=5,c=G_[0])
def p_soil(a,P,t,D,o):                                                       # what the ground hides: a cut through the earth
    lands(a,P,t,(1080,),amp=22,seed=o.get('v',1)); y0=1200; g='#7fae62' if not P['dark'] else '#3f6b4c'; a.cut(dune([(-40,y0-6),(300,y0-20),(760,y0+4),(1120,y0-12)]),g,sh=.35,blur=16); a.cut(dune([(-40,y0+34),(300,y0+20),(760,y0+46),(1120,y0+28)]),'#8a5a3a','#3a2219',sh=.45,blur=14)
    for i,(y,c) in enumerate(((1400,'#75492f'),(1560,'#5f3a27'),(1720,'#4a2c20'))): a.cut(dune([(-40,y),(260,y-26),(620,y+20),(1120,y-14)]),c,sh=.3,blur=14)
    q=np.random.default_rng(6)
    for i in range(36): x,y=q.uniform(0,W),q.uniform(1300,1880); a.cut(ell(x,y,q.uniform(8,26),q.uniform(6,18),q.uniform(0,3)),('#a5795a','#c09a78','#6d4630')[i%3],sh=.25,blur=4)
    c0=o.get('show',1.5); g_=o.get('dur',3.2)/3.2; k=seg(t,c0,c0+3.2*g_); X=o.get('x',540); a.glow(X,1470,220,'#ffd98a',.55*seg(t,c0-.6,c0+.6)); a.cut(ell(X,1470,40,30,.3),'#d9a25a','#a8713a',sh=.4)
    for i in range(7): th=math.pi/2+(i-3)*.34; P_=[(X,1484)]; [P_.append((P_[-1][0]+math.cos(th+.3*math.sin(j*1.7+i))*46*k,P_[-1][1]+math.sin(th+.3*math.sin(j*1.7+i))*50*k)) for j in range(5)]; k>.05 and a.cut(line(P_,8-1.1*abs(i-3),.9),'#f0dcb0',sh=.2,blur=4)
    s=seg(t,c0+.8*g_,c0+3.4*g_); top=1460-(1460-(y0-10))*cl(s*1.7); a.cut(line([(X,1450),(X+8*math.sin(t),(1450+top)/2),(X,top)],13),'#9cc36a',sh=.25)
    if s>.55: tree(a,X,y0+6,.62*(s-.55)/.45,t,g=(s-.55)/.45,c=('#5a9a5e','#6fae66','#8fc070'),seed=4,n=50)
def p_hall(a,P,t,D,o):                                                       # a long hall of plain arches, light at the far end
    w=cm(P['l'][0],'#fff4dc',.45 if not P['dark'] else .10); a.cut(poly([(-20,900),(1100,900),(1100,H),(-20,H)]),'#fff0c8' if not P['dark'] else '#ffce86',P['sky'][1],sh=0); a.glow(540,1240,260,'#fff6dc',.5)
    for k in range(5):
        s_=.30+.19*k; c=cm(w,P['l'][2],.10+.09*k); hw,tp,b=430*s_,1290-330*s_,1350+230*s_
        def f(q,hw=hw,tp=tp,b=b): q.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); q.rectangle(-60,900,W+120,H); q.move_to(540-hw,b); q.line_to(540-hw,tp+hw*.95); q.curve_to(540-hw,tp+hw*.4,540-hw*.45,tp+hw*.14,540,tp); q.curve_to(540+hw*.45,tp+hw*.14,540+hw,tp+hw*.4,540+hw,tp+hw*.95); q.line_to(540+hw,b); q.close_path(); q.fill()
        a.cut(f,c,cm(c,'#000000',.22),sh=.38,blur=22)
        a.cut(poly([(540-hw-6,b),(540+hw+6,b),(540+430*(s_+.19)+30,1350+230*(s_+.19)),(540-430*(s_+.19)-30,1350+230*(s_+.19))]),cm(P['l'][2],'#fff0d0',.30-.05*k),sh=0,edge=0)
def p_room(a,P,t,D,o):
    w=cm(P['l'][0],'#fff4dc',.5 if not P['dark'] else .1); x=o.get('win',760); a.cut(poly([(-20,890),(1100,890),(1100,1560),(-20,1560)]),w,cm(w,'#000000',.1),sh=.1,blur=20); a.cut(arch(x,150,980,1390),cm(w,'#000000',.22),sh=.3); a.cut(arch(x,126,1006,1366),cm(P['sky'][0],'#ffffff',.1),P['sky'][1],sh=0,edge=0); a.glow(x,1200,260,'#fff0c4' if not P['dark'] else '#9fb4e0',.30)
    a.cut(line([(x,1010),(x,1366)],8),cm(w,'#000000',.3),sh=.1); a.cut(line([(x-124,1190),(x+124,1190)],8),cm(w,'#000000',.3),sh=.1)
    a.cut(poly([(-20,1540),(1100,1520),(1100,1960),(-20,1960)]),P['l'][2],cm(P['l'][2],'#000000',.3),sh=.4,blur=18); a.cut(poly([(110,1600),(970,1600),(1080,1850),(0,1850)]),P['acc'],cm(P['acc'],'#000000',.3),sh=.3); a.cut(poly([(150,1620),(930,1620),(1020,1828),(60,1828)]),cm(P['acc'],'#ffffff',.14),sh=0)
    for i in range(10): X=128+i*84; a.cut(poly([(X,1806),(X+28,1786),(X+56,1806),(X+28,1826)]),'#f0cf90',sh=0,edge=0)
def p_roof(a,P,t,D,o):
    houses(a,P,t,1240,6,seed=o.get('v',1),lit=o.get('lit',.3),s=.6); w=cm(P['l'][1],'#fff0dc',.35 if not P['dark'] else .12); a.cut(poly([(-20,1320),(1100,1308),(1100,1470),(-20,1480)]),w,cm(w,'#000000',.2),sh=.4,blur=18)
    for i in range(8): X=-40+i*150; a.cut(poly([(X+30,1360),(X+75,1338),(X+120,1360),(X+120,1430),(X+30,1430)]),cm(w,'#000000',.38),sh=0,edge=0)
    a.cut(dune([(-40,1480),(540,1470),(1120,1482)]),P['l'][2],cm(P['l'][2],'#000000',.25),sh=.35,blur=16)
def p_market(a,P,t,D,o):
    houses(a,P,t,1330,4,seed=o.get('v',1),s=.8); q=o.get('v',1); Cs=(('#c9432f','#fbf0da'),('#2f7f86','#fbf0da'),('#d98a3c','#fff6e2'))
    for b,(X0,s) in enumerate(((60,.8),(640,1.))):
        c1,c2=Cs[(b+q)%3]; w=400*s; y=1130 if b else 1160
        for x in (X0+20,X0+w-20): a.cut(line([(x,y+20),(x,1640)],15),'#7a4d30',sh=.3)
        a.cut(poly([(X0,1430),(X0+w,1430),(X0+w+20,1480),(X0-20,1480)]),'#c98a4c',sh=.4); a.cut(poly([(X0-20,1480),(X0+w+20,1480),(X0+w+20,1640),(X0-20,1640)]),'#a5632f','#80461f',sh=.3)
        for k in range(3):
            fx=X0+w*(k+.5)/3; f=(('#e8862e','#f0a04a'),('#c8402f','#d95a44'),('#7fae4e','#9cc363'),('#7a3d22','#8f4a28'))[(k+b+q)%4]
            for i in range(6): a.cut(ell(fx-44*s+(i%3)*42*s+(21*s if i>2 else 0),1420-(32*s if i>2 else 0),23*s,22*s),f[i%2],sh=.25,blur=4)
        for j in range(8):
            x0,x1=X0-14+j*(w+28)/8,X0-14+(j+1)*(w+28)/8; dp=y+70+8*math.sin(t*2.2+j*.7+b); a.cut(lambda k_,x0=x0,x1=x1,dp=dp,y=y: (k_.move_to(x0+8,y),k_.line_to(x1+8 if j<7 else x1-8,y),k_.line_to(x1,dp-20),k_.curve_to(x1,dp+20,x0,dp+20,x0,dp-20),k_.close_path(),k_.fill()),(c1,c2)[j%2],sh=.3,blur=10)
    a.cut(dune([(-40,1640),(540,1626),(1120,1648)]),P['l'][2],cm(P['l'][2],'#000000',.22),sh=.35,blur=16)
def p_clouds(a,P,t,D,o):
    for i in range(5):
        y=1060+i*150; r=rng(P,i+3); n=10; st=(W+420)/(n-1); v=(14+8*i)*(1 if i%2 else -1); per=st*n; c=cm(P['sky'][1],'#ffffff',.55-.09*i) if not P['dark'] else cm(P['l'][0],P['sky'][1],.6-.12*i); rr=r.uniform(80,150,n)
        a.cut(lambda q,i=i,y=y,rr=rr,v=v: ([(q.arc((j*st+v*t+4*per)%per-210,y+30,rr[j],0,7),q.fill()) for j in range(n)],q.rectangle(-10,y+30,W+20,H),q.fill()),c,cm(c,P['l'][1],.25),sh=.28,blur=22)
PLACES={k[2:]:v for k,v in list(globals().items()) if k.startswith('p_')}
# ---------- light and weather ----------
def sky(a,P,t,D,o,cue):
    k=o['k']; x,y=o.get('x',540),o.get('y',1010); T=lambda q,d=0: cue(o.get(q,d)); c=o.get('c')
    if k=='sun':
        rs,st=o.get('rise'),o.get('set'); u=0
        if rs is not None: u=1-seg(t,T('rise'),T('rise')+o.get('dur',4))
        if st is not None: u=seg(t,T('set'),T('set')+o.get('dur',4))
        Y=y+u*260; R=o.get('r',70); a.glow(x,Y,360,'#fff0c4' if not P['dark'] else '#ffb072',.5*(1-.5*u)); a.cut(ell(x,Y,R,R),'#fff2cc' if not P['dark'] else '#ffc88a','#ffd98a' if not P['dark'] else '#f08a4c',sh=.12)
        if o.get('rays'):
            for j in range(12): z=j*math.pi/6+t*.12; a.cut(poly([(x+math.cos(z-.05)*R*1.35,Y+math.sin(z-.05)*R*1.35),(x+math.cos(z)*R*1.85,Y+math.sin(z)*R*1.85),(x+math.cos(z+.05)*R*1.35,Y+math.sin(z+.05)*R*1.35)]),'#fff3c9',sh=0,edge=0,al=.8)
    elif k=='moon':
        f0,f1=o.get('phase',[.25,.25]); p=f0+(f1-f0)*seg(t,T('at'),T('at')+o.get('dur',4)); a.glow(x,y,170,'#ffeebd',.3); R=o.get('r',54); a.cut(ell(x,y,R,R),cm(P['sky'][1],'#ffffff',.08),sh=0,edge=0,al=.5); a.cut(moonp(x,y,R,p),'#fff1c9','#f4dba0',sh=.12)
    elif k=='stars':
        r=np.random.default_rng(o.get('seed',5)); on=seg(t,T('at'),T('at')+1.6) if 'at' in o else 1
        for i in range(o.get('n',110)): X,Y=r.uniform(0,W),1150*r.uniform(0,1)**1.1; s=r.uniform(1.3,4.2); a.cut(ell(X,Y,s,s),('#fff2cf','#dfe9ff','#ffd9a0')[i%3],sh=0,edge=0,tex=0,al=on*(.55+.45*math.sin(t*(1.5+i%5*.4)+i*2.4)),clip=TXT)
        for i,(c0,X,Y) in enumerate(((2.1,840,160),(5.6,300,120),(9.6,930,980))):
            q=(t-c0)/.9
            if 0<q<1: X,Y=X-300*q,Y+130*q; a.cut(line([(X+130*(1-q)+20,Y-56*(1-q)-8),(X,Y)],4),'#fff4d6',sh=0,edge=0,tex=0,al=on*math.sin(q*math.pi),clip=TXT)
    elif k=='birds': birds(a,t,c or cm(P['l'][1],'#000000',.25),y if 'y' in o else 960,o.get('v',72),o.get('n',5),o.get('x',-120))
    elif k=='clouds':
        r=np.random.default_rng(o.get('seed',6))
        for i in range(o.get('n',5)): l=r.uniform(260,460); Y=o.get('y',980)+r.uniform(-50,90); X=(r.uniform(0,1500)+t*(16+9*i)*(1 if i%2 else -1)+4000)%(W+l+200)-l/2-100; a.cut(blob([(X-l/2,Y+14),(X-l*.3,Y-24),(X-l*.08,Y-16),(X+l*.12,Y-46),(X+l*.32,Y-14),(X+l/2,Y+14),(X+l*.1,Y+24),(X-l*.2,Y+24)],1.),c or cm(P['sky'][1],'#ffffff',.5 if not P['dark'] else .08),sh=.2,blur=12,al=.92)
    elif k=='rain':
        on=seg(t,T('at'),T('at')+1.2)*(1-(seg(t,T('end'),T('end')+1.2) if 'end' in o else 0)); r=np.random.default_rng(3)
        for i in range(90): v=r.uniform(900,1300); X=r.uniform(-40,W+80); Y=930+((r.uniform(0,1000)+t*v)%1000); a.cut(line([(X,Y),(X-9,Y+r.uniform(34,64))],2.6),'#eaf6fb',sh=0,edge=0,tex=0,al=.62*on)
    elif k=='snow':
        r=np.random.default_rng(3)
        for i in range(80): Y=930+((r.uniform(0,1000)+t*r.uniform(50,110))%1000); a.cut(ell(r.uniform(0,W)+26*math.sin(t+i),Y,*(r.uniform(3,7),)*2),'#ffffff',sh=.08,blur=3,edge=0,tex=0,al=.9)
    elif k=='lightning':
        for c0 in o.get('at',[2.0]):
            q=t-cue(c0)
            if 0<=q<.8: f=1-ez((q-.2)/.55); Pn=[(6,0),(-44,150),(-2,160),(-56,300),(-24,306),(-82,480),(-6,290),(-34,284),(22,140),(-16,134),(28,0)]; a.glow(x,1100,420,'#ffe9b0',.7*f,1.3); a.cut(poly([(x+u,o.get('y',930)+w) for u,w in Pn]),'#fff3cf',sh=0,edge=0,tex=0,al=f)
    elif k=='wind':
        r=np.random.default_rng(21)
        for i in range(34): Y=r.uniform(1000,1800); l=r.uniform(120,340); X=(r.uniform(0,1600)+r.uniform(500,1000)*t)%1700-400; a.cut(line([(X,Y),(X+l*.5,Y-8+6*math.sin(t*2+i)),(X+l,Y-12)],r.uniform(1.6,3.6)),c or cm(P['sky'][1],'#ffffff',.4),sh=0,edge=0,tex=0,al=.6)
    elif k=='rays':
        g=seg(t,T('at'),T('at')+2)
        for j in range(14): z=-math.pi+j*math.pi/13+.03*math.sin(t*.6); R1=140+760*g*(1 if j%2 else .72); a.cut(poly([(x+130*math.cos(z-.02),y+130*math.sin(z-.02)),(x+R1*math.cos(z-.05),y+R1*math.sin(z-.05)),(x+R1*math.cos(z+.05),y+R1*math.sin(z+.05)),(x+130*math.cos(z+.02),y+130*math.sin(z+.02))]),'#fff2c4',sh=0,edge=0,tex=0,al=.15*g)
    elif k=='dust':
        r=np.random.default_rng(8)
        for i in range(24): X=(r.uniform(0,W)+t*r.uniform(8,30))%W; Y=r.uniform(980,1800)+12*math.sin(t+i); a.cut(ell(X,Y,*(r.uniform(1.6,3.4),)*2),c or '#fff6dc',sh=0,edge=0,tex=0,al=.45+.4*math.sin(t*2+i))
    elif k=='mist':
        q=seg(t,T('clear'),T('clear')+3) if 'clear' in o else 0; r=np.random.default_rng(5)
        for i in range(9): Y=r.uniform(1080,1700); l=r.uniform(520,900); s=1 if i%2 else -1; X=r.uniform(0,W)+s*(40*t+1500*q); a.cut(blob([(X-l/2,Y+8),(X-l*.28,Y-46),(X-l*.05,Y-30),(X+l*.16,Y-60),(X+l*.36,Y-28),(X+l/2,Y+6),(X+l*.2,Y+22),(X-l*.25,Y+20)],1.),cm(P['sky'][1],'#ffffff',.45),sh=.14,blur=18,al=.78*(1-.3*q))
# ---------- things ----------
def lamp(a,x,y,s,t,on=1.,c=('#c9973f','#94692a')):
    a.glow(x,y-34*s,210*s,'#ffcf7c',(.42+.05*math.sin(t*11+x))*on); a.cut(blob([(x-34*s,y-6*s),(x+34*s,y-6*s),(x+22*s,y+22*s),(x-22*s,y+22*s)],.5),*c,sh=.35); a.cut(blob([(x-26*s,y-8*s),(x-36*s,y-50*s),(x,y-96*s),(x+36*s,y-50*s),(x+26*s,y-8*s)],.7),cm('#8d8a84','#ffe6a8',on),cm('#6d6a66','#ffbe62',on),sh=.12,edge=0)
    if on>.05: a.cut(blob([(x-10*s,y-16*s),(x-13*s,y-42*s),(x+4*math.sin(t*9+x)*s,y-78*s*on),(x+13*s,y-42*s),(x+10*s,y-16*s)],.8),'#fffbe6',sh=0,edge=0,tex=0)
    a.cut(poly([(x-38*s,y-88*s),(x,y-126*s),(x+38*s,y-88*s)]),*c,sh=.2)
def openbook(a,x,y,s,t,cov='#7c2f2a',glow=1):
    if glow: a.glow(x,y-20*s,190*s,'#ffe2a0',.34+.06*math.sin(t*2.2))
    a.cut(poly([(x-112*s,y-16*s),(x,y+22*s),(x+112*s,y-16*s),(x+112*s,y+2*s),(x,y+42*s),(x-112*s,y+2*s)]),cov,sh=.4)
    for q in (-1,1):
        a.cut(blob([(x,y+20*s),(x+q*52*s,y-22*s),(x+q*106*s,y-20*s),(x+q*106*s,y-60*s),(x+q*52*s,y-64*s),(x,y-24*s)],.5),'#fff8e4','#efdfb8',sh=.25,blur=5)
        for j in range(3): a.cut(line([(x+q*20*s,y+(-14+j*9)*s),(x+q*56*s,y+(-40+j*9)*s),(x+q*92*s,y+(-42+j*9)*s)],3*s),'#b59a6c',sh=0,edge=0,tex=0)
def closedbook(a,x,y,s,c,c2): a.cut(poly([(x-70*s,y),(x+70*s,y),(x+70*s,y-190*s),(x-70*s,y-190*s)]),c,c2,sh=.4); a.cut(poly([(x-58*s,y-12*s),(x+58*s,y-12*s),(x+58*s,y-178*s),(x-58*s,y-178*s)]),cm(c,'#ffffff',.08),sh=0); a.cut(poly([(x,y-130*s),(x+30*s,y-95*s),(x,y-60*s),(x-30*s,y-95*s)]),'#e2b85c',sh=.15); a.cut(poly([(x-70*s,y),(x+70*s,y),(x+66*s,y+12*s),(x-66*s,y+12*s)]),'#fff4d8',sh=.2)
def stand(a,x,y,s): a.cut(line([(x-70*s,y+90*s),(x+44*s,y-30*s)],14*s),'#7a4d30',sh=.35); a.cut(line([(x+70*s,y+90*s),(x-44*s,y-30*s)],14*s),'#8d5b36',sh=.35)
def scale_(a,x,y,s,t,tilt): 
    a.cut(poly([(x-60*s,y),(x+60*s,y),(x+40*s,y-18*s),(x-40*s,y-18*s)]),'#94692a',sh=.3); a.cut(poly([(x-7*s,y-14*s),(x+7*s,y-14*s),(x+5*s,y-320*s),(x-5*s,y-320*s)]),'#c79642',sh=.3); ax,ay=150*s*math.cos(tilt),150*s*math.sin(tilt); A,B=(x-ax,y-310*s-ay),(x+ax,y-310*s+ay); a.cut(line([A,(x,y-318*s),B],11*s,.6),'#c79642',sh=.3); a.cut(ell(x,y-322*s,15*s,15*s),'#e2b85c',sh=.25)
    for X,Y in (A,B): [a.cut(line([(X,Y),(X+u*s,Y+150*s)],3*s),'#8f6a2c',sh=.1,edge=0) for u in (-56,56)]; a.cut(blob([(X-68*s,Y+148*s),(X,Y+158*s),(X+68*s,Y+148*s),(X+44*s,Y+180*s),(X,Y+190*s),(X-44*s,Y+180*s)],.8),'#d2a24a','#9f7430',sh=.35)
    return A,B
def door_(a,P,x,b,s,op):
    a.cut(arch(x,176*s,b-560*s,b),cm(P['l'][1],'#000000',.2),sh=.4); a.cut(arch(x,146*s,b-528*s,b),'#3f261b',sh=0,edge=0); a.cut(arch(x,146*s,b-528*s,b),'#ffe0a0','#f0b060',sh=0,edge=0,al=op); a.glow(x,b-250*s,330*s,'#ffd08a',.6*op,1.3); w=292*s*(1-op)
    if w>8: a.cut(poly([(x+146*s-w,b-430*s),(x+146*s,b-430*s),(x+146*s,b),(x+146*s-w,b)]),cm(P['acc'],'#3a2a22',.35),cm(P['acc'],'#000000',.45),sh=.3)
    a.cut(poly([(x-146*s,b),(x+146*s,b),(x+250*s,b+230*s),(x-250*s,b+230*s)]),'#ffd99a',sh=0,edge=0,tex=0,al=.42*op)
def thing(a,P,t,D,o,cue):
    k=o['k']; x,y,s=o.get('x',540),o.get('y',1600),o.get('s',1.); at=cue(o.get('at',-9)); u=t-at; q=seg(t,at,at+o.get('dur',.6)); c=o.get('c')
    if o.get('in')=='rise': a.off=rise(t,max(at,.1),600)
    elif at>-5 and o.get('in')!='none' and k not in('tree','flowers','lamps','scale','door','sheet','books','grass'): 
        if q<=.01: return
        a.off=(0,(1-back(q))*60)
    if k=='tree': tree(a,x,y,s,t,g=1 if at<-5 else seg(t,at,at+o.get('dur',3)),fruit=o.get('fruit'),seed=o.get('seed',3))
    elif k=='palm': palm(a,t,x,y,s,.1 if o.get('in','rise')=='rise' else -3)
    elif k=='flowers': flowers(a,t,y,1 if at<-5 else seg(t,at,at+o.get('dur',3)),o.get('n',16),o.get('seed',7))
    elif k=='grass': grass(a,P,t,y,o.get('n',24),o.get('seed',4),g=1 if at<-5 else seg(t,at,at+3))
    elif k=='lamp': lamp(a,x,y,s,t,1 if at<-5 else q)
    elif k=='lamps':
        n=o.get('n',5)
        for i in range(n): lamp(a,x+(i-(n-1)/2)*o.get('gap',180)*s,y,s,t,1 if at<-5 else seg(t,at+i*o.get('each',.5),at+i*o.get('each',.5)+.4))
    elif k=='book': openbook(a,x,y,s,t,c or '#7c2f2a')
    elif k=='books':
        n=o.get('n',4); Cs=(('#7c2f2a','#5c201d'),('#2f5f6a','#22464f'),('#5b6e3f','#42522c'),('#6a4a7d','#4d355e'),('#a5673f','#7c4a2b'))
        for i in range(n):
            X=x+(i-(n-1)/2)*o.get('gap',210)*s; g=1 if at<-5 else seg(t,at+.45*i,at+.45*i+.6)
            if g>0: a.glow(X,y-90*s,190*s,'#ffe2a0',.38*g); a.cut(poly([(X-86*s,y),(X+86*s,y),(X+70*s,y+150*s),(X-70*s,y+150*s)]),'#8d5b36','#5f3a22',sh=.35); closedbook(a,X,y-(1-back(g))*80,s*.8,*Cs[i%5])
    elif k=='sheet': w,h=o.get('size',[230,280]); z=1 if at<-5 else ez(u/.8); z>.03 and sheet(a,x,y,w*s,h*s*z,t,[cl((u-.8-.35*j)/.6) for j in range(o.get('n',6))],tilt=.01*math.sin(t*1.6))
    elif k=='scale':
        ks=o.get('tilt',[14,0]); g=seg(t,at,at+1.4); w=6*math.exp(-max(0,u-1.4)*1.4)*math.cos((u-1.4)*5) if u>1.4 else 0; A_,B_=scale_(a,x,y,s,t,math.radians(ks[0]+(ks[1]-ks[0])*g+w))
    elif k=='door': door_(a,P,x,y,s,.04 if at<-5 else .04+.96*seg(t,at,at+1.6))
    elif k=='well': a.cut(blob([(x-120*s,y),(x-126*s,y-110*s),(x+126*s,y-110*s),(x+120*s,y)],.3),'#b9a58c','#8a7760',sh=.4); a.cut(ell(x,y-110*s,126*s,26*s),'#2c4c58',sh=.1); [a.cut(line([(x+q*104*s,y-100*s),(x+q*88*s,y-330*s)],15*s),'#7a4d30',sh=.3) for q in(-1,1)]; a.cut(line([(x-110*s,y-326*s),(x+110*s,y-326*s)],17*s),'#8d5b36',sh=.3); a.cut(line([(x,y-326*s),(x,y-170*s+14*math.sin(t))],4),'#4d3a28',sh=0); a.cut(blob([(x-30*s,y-172*s),(x+30*s,y-172*s),(x+22*s,y-116*s),(x-22*s,y-116*s)],.3),'#a5673f',sh=.3)
    elif k=='tent': a.cut(poly([(x-250*s,y),(x,y-330*s),(x+250*s,y)]),c or '#b5552f','#7f3a22',sh=.45); a.cut(poly([(x-60*s,y),(x,y-240*s),(x+60*s,y)]),'#3a2219',sh=0,edge=0); [a.cut(line([(x+j*62*s,y),(x+j*12*s,y-330*s+abs(j)*10*s)],8*s),'#f0dcb0',sh=0,edge=0,al=.7) for j in(-3,-2,2,3)]
    elif k=='camels': [camel(a,x+t*o.get('v',40)+i*150*s/.42,y+8*math.sin(i),s,t,ph=i*1.3,c=('#c08356','#a86c46')[i%2]) for i in range(o.get('n',4))]
    elif k=='dhow': dhow(a,x+t*o.get('v',30),y,s,t,sail=c or '#f6ead0',f=1 if o.get('v',30)>=0 else -1)
    elif k=='sheep':
        for i in range(o.get('n',4)): X=x+i*150*s+t*o.get('v',10); Y=y+20*math.sin(i*2); [a.cut(line([(X+v*s,Y-30*s),(X+v*s+6*math.sin(t*5+v),Y)],9*s),'#4a3a30',sh=.1) for v in(-34,-14,20,38)]; a.cut(blob([(X-60*s,Y-50*s),(X-40*s,Y-92*s),(X,Y-100*s),(X+44*s,Y-92*s),(X+58*s,Y-50*s),(X+20*s,Y-26*s),(X-30*s,Y-26*s)],1.),('#fbf4e4','#efe2c8')[i%2],'#d9c9ab',sh=.3); a.cut(ell(X+66*s,Y-74*s+4*math.sin(t*2+i),22*s,17*s,.4),'#5a463a',sh=.2)
    elif k=='sacks': [a.cut(blob([(X-48*s,y),(X-58*s,y-62*s),(X-26*s,y-122*s),(X+26*s,y-122*s),(X+58*s,y-62*s),(X+48*s,y)],.9),'#d6ab6e','#a87a42',sh=.4) for X in [x+i*82*s for i in range(o.get('n',3))]]
    elif k=='jars': [a.cut(blob([(X-18*s,y-150*s),(X-22*s,y-126*s),(X-46*s,y-70*s),(X-22*s,y),(X+22*s,y),(X+46*s,y-70*s),(X+22*s,y-126*s),(X+18*s,y-150*s)],.8),c or '#c96a45','#94442b',sh=.4) for X in [x+i*96*s for i in range(o.get('n',2))]]
    elif k=='basket':
        a.cut(blob([(x-90*s,y-70*s),(x+90*s,y-70*s),(x+68*s,y),(x-68*s,y)],.4),'#c98f4e','#94632f',sh=.4); f=o.get('fill',['#e8862e','#c8402f','#9cc363'])
        for i in range(9): a.cut(ell(x+(-64+(i%5)*32)*s,y-(78+(22 if i>4 else 0))*s,20*s,19*s),f[i%len(f)],sh=.25,blur=4)
    elif k=='table': desk(a,x,y,300*s)
    elif k=='bread': [a.cut(ell(x+i*70*s,y-14*abs(i%2)*s,44*s,20*s,.1*i),('#edc27c','#e2b066')[i%2],'#b98546',sh=.3) for i in range(o.get('n',3))]
    elif k=='crack':
        r=np.random.default_rng(11); g=seg(t,at,at+2) if at>-5 else 1
        for i in range(14):
            X,Y=r.uniform(0,W),r.uniform(1500,1880); th=r.uniform(-.6,.6); L=[(X,Y)]; [(L.append((L[-1][0]+62*math.cos(th+v),L[-1][1]+34*math.sin(th+v)))) for v in r.uniform(-1.2,1.2,5)]; g>.05 and a.cut(line(L[:max(2,int(1+g*5))],6,.3),'#2a1712',sh=0,edge=0,tex=0,al=.8)
    elif k=='steps': [a.cut(poly([(x-(300-i*42)*s,y-i*46*s),(x+(300-i*42)*s,y-i*46*s),(x+(300-i*42)*s,y+60*s),(x-(300-i*42)*s,y+60*s)]),cm(P['l'][2],'#fff4dc',.15+.12*i),sh=.35) for i in range(o.get('n',6))]
    elif k=='bareTree':
        L=[]; 
        def br(p,an,l,w,d):
            an+=.04*math.sin(t*2.2+d*1.3+an); e=(p[0]+l*math.cos(an),p[1]+l*math.sin(an)); L.append((p,((p[0]+e[0])/2+l*.06,(p[1]+e[1])/2),e,w)); d and (br(e,an-.42,l*.74,w*.66,d-1),br(e,an+.38,l*.7,w*.62,d-1))
        br((x,y),-1.5,190*s,40*s,5); a.cut(lambda k_: [(k_.set_line_width(max(2.2,w)),smooth(k_,[p,m,e],False,1.),k_.stroke()) for p,m,e,w in L],c or '#3a251c',sh=.3,blur=12)
    else: raise ValueError(f'unknown thing {k}')
    a.off=(0,0)
# ---------- people ----------
ROBE=[(WH,'#d8c9ad'),('#c8743f','#a2562b'),('#4e6f86','#3a566a'),('#5d7f58','#456142'),('#7a4a7d','#5b355e'),('#3f7f86','#2b5d64'),('#a65f45','#874a35'),('#c98a3f','#9c6427'),('#6a5a8c','#4d4068'),('#8c4a6b','#6d3653'),('#56757a','#41595d'),('#2f4858','#22343f'),('#7fa7a0','#5c847e'),('#b9803e','#96642c')]
SCARF=['#e9b7a0','#c9a9d6','#e8c9a0','#f3e2c0','#8a4f6d','#d9b0b8']; SKN=[SK,SK2,'#c68c62']
POSE=dict(rest=((78,-380),None,6,.04),give=((330,-560),None,14,.08),take=((320,-540),None,12,.08),heart=((80,-560),None,8,.16),wave=((215,-830),None,4,-.02),point=((330,-660),None,8,.02),up=((200,-1020),None,2,-.16),dua=((190,-690),(150,-650),2,-.14),read=((200,-600),(170,-560),6,.22),carry=((190,-540),(160,-500),4,.04),shoulder=((330,-720),None,10,.06),chin=((70,-770),None,10,.20),down=((60,-400),None,22,.34),work=((230,-330),(180,-300),40,.30),work2=((250,-180),(200,-160),46,.34),hug=((250,-640),(240,-560),16,.10),look=((78,-380),None,0,-.18))
def item(a,k,x,y,s,t,o):
    if k=='purse': a.cut(blob([(x-26*s,y),(x-44*s,y+44*s),(x-30*s,y+76*s),(x+30*s,y+76*s),(x+44*s,y+44*s),(x+26*s,y)],.9),'#7d2f3a','#5a2029',sh=.4); a.cut(ell(x,y+44*s,13*s,13*s),'#e8bb5c',sh=.15)
    elif k=='bread': a.cut(ell(x+8*s,y+4*s,46*s,22*s,-.1),'#edc27c','#b98546',sh=.35)
    elif k=='basket': a.cut(line([(x-44*s,y+36*s),(x-28*s,y-20*s),(x+28*s,y-20*s),(x+44*s,y+36*s)],8*s),'#8d5b2e',sh=.2); [a.cut(ell(x+p*s,y+(28+v)*s,19*s,18*s),c,sh=.2,blur=3) for p,v,c in((-22,6,'#e8862e'),(6,-6,'#c8402f'),(28,3,'#9cc363'))]; a.cut(blob([(x-54*s,y+34*s),(x+54*s,y+34*s),(x+42*s,y+92*s),(x-42*s,y+92*s)],.5),'#c98f4e','#a06a34',sh=.35)
    elif k=='book': openbook(a,x,y,.62*s,t,glow=0)
    elif k=='sheet': sheet(a,x+10*s,y+10*s,120*s,150*s,t,[1,1,1,.7],tilt=.06*math.sin(t*2))
    elif k=='cup': a.cut(blob([(x-20*s,y-30*s),(x+20*s,y-30*s),(x+14*s,y+8*s),(x-14*s,y+8*s)],.4),'#bfe0e4','#7fb0b5',sh=.3)
    elif k=='staff': a.cut(line([(x,y-150*s),(x+4*s,y+330*s)],12*s),'#6b4022',sh=.3)
    elif k=='lamp': lamp(a,x,y+60*s,.6*s,t)
    elif k=='plant': a.cut(blob([(x-26*s,y),(x+26*s,y),(x+18*s,y+40*s),(x-18*s,y+40*s)],.5),'#6d4630',sh=.3); a.cut(line([(x,y),(x+3,y-60*s)],7*s),'#5a9a5e',sh=.2); [a.cut(ell(x+q*22*s,y-(40+18*abs(q))*s,22*s,10*s,-q*.6),'#7dba6a',sh=.2) for q in(-1,1)]
    elif k=='coin': a.cut(ell(x+8*s,y-8*s,20*s,20*s),'#f0c04a','#d79a2c',sh=.3)
    elif k=='key': a.cut(line([(x,y),(x+50*s,y+30*s)],9*s),'#d9a54a',sh=.3); a.cut(ell(x-6*s,y-6*s,18*s,18*s),'#e8bb5c',sh=.25)
def bowed(g,robe,robe2,sk,woman,cl_,k):                                       # k 0..1: the bow of the prayer; the hands rest on the knees
    P0=[(-88,-790),(-128,-600),(-140,-300),(-158,-10),(-60,8),(60,8),(138,-10),(118,-320),(108,-600),(92,-760),(40,-836),(-36,-838)]; P1=[(-90,-560),(-140,-520),(-150,-300),(-150,-10),(-60,8),(30,8),(90,-10),(90,-300),(110,-420),(330,-470),(360,-560),(100,-620)]
    g.blob([mix(u,v,k) for u,v in zip(P0,P1)],robe,robe2,t=.9); h=mix((12,-905),(430,-500),k); (head_woman(g,h[0]+8,h[1],sk,cl_,tilt=.04+1.1*k) if woman else head_man(g,*h,sk,cl_,'#e6dbc4',tilt=.04+1.1*k)); g.arm(ik((mix(10,260,k),mix(-735,-500,k)),mix((80,-380),(110,-230),k),205,200,-1 if k>.5 else 1),88,48,cm(robe,'#000000',.08),sk)
def prostrate(g,robe,robe2,sk,woman,cl_): g.blob([(-190,-20),(-200,-150),(-120,-260),(0,-250),(130,-150),(250,-90),(270,-30),(120,10),(-120,10)],robe,robe2,sh=.35); (head_woman(g,300,-76,sk,cl_,tilt=1.5) if woman else head_man(g,300,-76,sk,cl_,'#e6dbc4',tilt=1.5)); g.arm([(200,-120),(270,-40),(350,-14)],70,44,cm(robe,'#000000',.08),sk)
def kneel(g,t,robe,robe2,sk,woman,cl_,tilt=.05): g.blob([(-170,-20),(-190,-120),(-120,-230),(60,-230),(160,-110),(170,-10),(40,14),(-100,14)],robe2,sh=.35); g.blob([(-96,-560),(-140,-380),(-140,-150),(-40,-100),(90,-120),(108,-320),(90,-500),(44,-590),(-40,-600)],robe,robe2); (head_woman(g,10,-655,sk,cl_,tilt=tilt) if woman else head_man(g,10,-670,sk,cl_,'#e6dbc4',tilt=tilt,sway=5*math.sin(t*1.4)))
def person(a,P,t,D,o,cue):
    who=o.get('who','man'); woman=who in('woman','girl'); kid=who in('boy','girl'); r1,r2=ROBE[o.get('robe',0)%len(ROBE)]; sk=SKN[o.get('skin',0)%3]; cl_=SCARF[o.get('scarf',o.get('robe',0))%6] if woman else '#fbf6ea'; s=o.get('s',.8)*(.56 if kid else 1); y=o.get('y',1640); face=o.get('face',1); ph=o.get('robe',0)*1.3
    x=o.get('x',540); wk=0
    for mv in o.get('walk',[]):                                                # {"from":x,"at":cue,"dur":s} or {"to":x,...}
        t0=cue(mv.get('at',-.6)); d=mv.get('dur',2.2); k=seg(t,t0,t0+d)
        if 'from' in mv: x=mix(mv['from'],x,k)
        if 'to' in mv: x=mix(x,mv['to'],k)
        if t0<t<t0+d: wk=t*7+ph; face=1 if (x-mv['from'] if 'from' in mv and k<1 else mv.get('to',x)-x)>=0 and abs((mv.get('to',o.get('x',540)))-mv.get('from',o.get('x',540)))>1 and (mv.get('to',o.get('x',540))>mv.get('from',o.get('x',540))) else -1
        elif 'to' in mv and t>=t0+d: face=mv.get('then',1 if mv['to']>o.get('x',540) else -1)
    if x<-260 or x>W+260: return
    if o.get('turn') is not None and t>cue(o['turn']): face=-face
    fl=face<0; mode=o.get('mode','stand'); a.off=(0,0)
    if mode=='pray':                                                          # bow, then prostrate, one slow round; used only in groups of ordinary people
        b=cue(o.get('bow',1.)); p=cue(o.get('prostrate',4.)); G=Fig(a,x,y,s,fl)
        if t<p: kb=seg(t,b,b+.9)*(1-.0); feet(G); bowed(G,r1,r2,sk,woman,cl_,kb)
        else:
            q=seg(t,p,p+.9); (prostrate(G,r1,r2,sk,woman,cl_) if q>.55 else kneel(G,t,r1,r2,sk,woman,cl_,.25))
        return
    do=[(cue(d[0]),d[1],d[2] if len(d)>2 else None) for d in o.get('do',[])]; pose=POSE['rest' if mode!='sit' else 'heart']; cur=dict(R=pose[0],L=pose[1],b=pose[2],n=pose[3]); hold=o.get('hold'); la=0
    for t0,p,it in do:
        k=seg(t,t0,t0+.8); q=POSE[p]; cur=dict(R=mix(cur['R'],q[0],k),L=(q[1] if cur['L'] is None and q[1] else (mix(cur['L'],q[1],k) if q[1] and cur['L'] else (cur['L'] if k<.5 else None))) if k>0 else cur['L'],b=mix(cur['b'],q[2],k),n=mix(cur['n'],q[3],k))
        if k>.4 and it: hold=None if it=='-' else it
        if k>0 and p=='wave': cur['R']=(cur['R'][0]+22*math.sin(t*7)*k,cur['R'][1])
        if k>0 and p in('work','work2'): cur['R']=(cur['R'][0]+26*math.sin(t*3.2)*k,cur['R'][1]+22*math.sin(t*6.4)*k)
        la=max(la,k)
    n=cur['n']+.02*math.sin(t*1.7+ph)
    if o.get('nod') is not None: c0=cue(o['nod']); n+=.10*math.sin((t-c0)*4.4)*seg(t,c0,c0+.3)*(1-seg(t,c0+1.6,c0+2))
    yy=y-(7*abs(math.sin(wk)) if wk else 0); G=Fig(a,x,yy,s,fl); arm=cm(r1,'#000000',.09)
    if mode in('sit','kneel'):
        kneel(G,t,r1,r2,sk,woman,cl_,n) if not kid else child(a,x,y,s,fl,t,r1,r2,(140,-330),None,sk); 
        if kid: return
        if who=='elder': beard(G,10,-670,n,'#efeae0')
        o2=lambda h:(h[0],h[1]+235); 
        if cur['L']: G.arm(ik((-6,-480),o2(cur['L']),205,195,1),84,46,cm(r1,'#000000',.16),sk)
        h=G.arm(ik((20,-490),o2(cur['R']),215,205,1),90,50,arm,sk); hold and item(a,hold,h[0]+10*s,h[1]-8*s,s,t,o); return
    if kid:
        hd=mix((120,-300),(170,-560) if any(p in('dua','up','wave','give','take','hug') for _,p,_ in do) else (120,-300),la); C_=child(a,x,yy,s,fl,t,r1,r2,(hd[0],hd[1]+(20*math.sin(t*5) if la>0 else 0)),wk,sk,'#2e211c'); woman and C_.blob([(-110,-560),(-112,-690),(-20,-752),(84,-716),(104,-600),(60,-500),(20,-690),(-40,-660),(-60,-480)],SCARF[o.get('scarf',2)%6],sh=.1); hold and item(a,hold,x+face*(hd[0]+30)*s,yy+hd[1]*s,s,t,o); return
    feet(G,wk); hem=8*math.sin(wk) if wk else 0
    if wk and la<.05: cur['R']=(80+50*math.sin(wk),-380)
    if cur['L']: G.arm(ik((-24,-725),cur['L'],215,205,1),86,48,cm(r1,'#000000',.18),sk)
    standing(G,r1,r2,cur['b'],hem); hxy=(12+cur['b']*.9,-905+cur['b']*.35 if not woman else -885+cur['b']*.35); (head_woman(G,hxy[0]+8,hxy[1],sk,cl_,tilt=n) if woman else head_man(G,*hxy,sk,cl_,'#e6dbc4',tilt=n,sway=6*math.sin(t*1.8+ph),agal='#1f1b1a' if o.get('agal',1) else None)); who=='elder' and beard(G,*hxy,n,'#efeae0'); o.get('beard') and beard(G,*hxy,n,'#4a382c')
    d=math.hypot(cur['R'][0]-14,cur['R'][1]+735); l=cl(d*.62,150,225); h=G.arm(ik((14+cur['b']*.5,-735),cur['R'],l+8,l,1),92,50,arm,sk); hold and item(a,hold,h[0]+(10*face if hold!='purse' else 0)*s,h[1]-4*s,s,t,o)
def rows(a,P,t,D,o,cue):                                                      # rows of ordinary people praying together, seen from the side: men only, or women only, never side by side
    for r in range(o.get('rows',2)):
        n=o.get('n',4)
        for i in range(n): person(a,P,t,D,dict(who=('woman' if o.get('women') else 'man'),x=o.get('x',150)+i*o.get('gap',245)-r*50,y=o.get('y',1560)+r*170,s=o.get('s',.56)+.08*r,robe=(i*3+r*5+o.get('robe',0)),skin=i,mode='pray',bow=o.get('bow',1.),prostrate=o.get('prostrate',4.),face=o.get('face',1)),cue)
# ---------- one scene ----------
def scene(S,t,D,cues=None):
    P=PAL[S['pal']]; cues=cues or {}
    def cue(c):
        if isinstance(c,(int,float)): return float(c)
        w,_,p=str(c).partition('+'); w,_,m=w.partition('-') if '+' not in str(c) else (w,'','')
        if w.endswith('%'): return float(w[:-1])/100*D
        if w not in cues: raise ValueError(f'the plan uses word {w}, which is not in this part')
        return cues[w]+float(p or 0)-float(m or 0)
    top,bot=P['sky']
    if 'to' in S: q=seg(t,cue(S['to'].get('at',.5)),cue(S['to'].get('at',.5))+S['to'].get('dur',4)); Q=PAL[S['to']['pal']]; top,bot=cm(top,Q['sky'][0],q),cm(bot,Q['sky'][1],q); P={**P,'l':tuple(cm(u,v,q) for u,v in zip(P['l'],Q['l'])),'sky':(P['sky'][0],P['sky'][1])}
    a=Art(top,bot); L=S.get('sky',[]); o=dict(S.get('at',{}))
    for k in ('show','grow','lit'):
        if k in o: o[k]=cue(o[k])
    for q in L: q['k'] in('stars','sun','moon','clouds','birds','rays') and sky(a,P,t,D,q,cue)
    PLACES[S['place']](a,P,t,D,o); a.off=(0,0)
    for q in S.get('things',[]): q.get('z',0)<1 and thing(a,P,t,D,q,cue)
    for q in S.get('people',[]): (rows if q.get('who')=='rows' else person)(a,P,t,D,q,cue); a.off=(0,0)
    for q in S.get('things',[]): q.get('z',0)>=1 and thing(a,P,t,D,q,cue)
    for q in L: q['k'] not in('stars','sun','moon','clouds','birds','rays') and sky(a,P,t,D,q,cue)
    return a

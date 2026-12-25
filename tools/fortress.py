# The fortress as a 3D scene. python3 scene.py <pass> <width> <samples>   pass: sky | window | flash | sun
import bpy, sys, math, random, time
from mathutils import Vector, noise, geometry
PASS,W,SPP=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; P=math.pi
class M:
    def __init__(s): s.v=[]; s.f=[]
    def add(s,v,f): n=len(s.v); s.v+=[tuple(p) for p in v]; s.f+=[tuple(i+n for i in q) for q in f]
G={}
def g(m): return G.setdefault(m,M())
def fr(m,cx,cy,z0,z1,r0,r1,n=4,rot=None,sx=1,sy=1,cap=True):
    rot=P/n if rot is None else rot; k=1/math.cos(P/n)
    a=[rot+2*P*i/n for i in range(n)]; v=[(cx+sx*r0*k*math.cos(t),cy+sy*r0*k*math.sin(t),z0) for t in a]+[(cx+sx*r1*k*math.cos(t),cy+sy*r1*k*math.sin(t),z1) for t in a]
    g(m).add(v,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+([tuple(range(n,2*n)),tuple(range(n-1,-1,-1))] if cap else []))
def box(m,cx,cy,z0,z1,w,d): fr(m,cx,cy,z0,z1,.5,.5,4,None,w,d)
class Wall:   # draw on a vertical wall: u along it, z up, o outwards
    def __init__(s,x,y,ang): s.o=Vector((x,y,0)); s.u=Vector((math.cos(ang),math.sin(ang),0)); s.n=Vector((math.sin(ang),-math.cos(ang),0))
    def p(s,u,z,o): return s.o+s.u*u+s.n*o+Vector((0,0,z))
def arch(w,z0,zs,r=1.18,n=14):   # pointed arch outline, from bottom left round to bottom right
    h=w/2; R=w*r/1.0*.62+h*.3; R=max(R,h*1.02); c=R-h; top=math.sqrt(R*R-c*c); a=math.atan2(top,c)
    L=[(-(R*math.cos(a*i/n)-c),zs+R*math.sin(a*i/n)) for i in range(n+1)]
    return [(-h,z0)]+L+[(-x,z) for x,z in L[-2::-1]]+[(h,z0)]
def ring(m,wl,cu,A,B,o0,o1):     # solid band between two outlines
    n=len(A); v=[wl.p(cu+u,z,o) for O,o in((A,o0),(B,o0),(A,o1),(B,o1)) for u,z in O]; f=[]
    for i in range(n-1): f+=[(i,i+1,n+i+1,n+i),(2*n+i,3*n+i,3*n+i+1,2*n+i+1),(i,2*n+i,2*n+i+1,i+1),(n+i,n+i+1,3*n+i+1,3*n+i)]
    g(m).add(v,f)
def pane(m,wl,cu,A,o): g(m).add([wl.p(cu+u,z,o) for u,z in A],[tuple(range(len(A)))])
def lancet(wl,cu,z0,h,w,mat='dark'):
    A=arch(w,z0,z0+h-w*.9); B=arch(w*1.55,z0-w*.25,z0+h-w*.9); C=arch(w*1.95,z0-w*.35,z0+h-w*.9)
    ring('stone',wl,cu,B,A,-.2,.18); ring('stone',wl,cu,C,B,-.2,.36); pane(mat,wl,cu,A,.03)
    if w>1: ring('stone',wl,cu,[(-.07,z0),(-.07,z0+h-w*.1)],[(.07,z0),(.07,z0+h-w*.1)],0,.14)
def cren(cx,cy,z,r,n,h=2.2,per=3,m='stone'):   # corbels, parapet and merlons round an n-sided tower
    k=1/math.cos(P/n); a0=P/n
    fr(m,cx,cy,z-1.6,z,r,r+1,n); fr(m,cx,cy,z,z+1.3,r+1,r+1,n); fr(m,cx,cy,z+1.3,z+1.55,r+1.12,r+1.12,n)
    for i in range(n):
        p,q=[Vector((cx+(r+.6)*k*math.cos(a0+2*P*j/n),cy+(r+.6)*k*math.sin(a0+2*P*j/n),0)) for j in(i,i+1)]; L=(q-p).length; ang=math.atan2(q.y-p.y,q.x-p.x)
        for j in range(per):
            c=p.lerp(q,(j+.5)/per); w=L/per*.56; e=Vector((math.cos(ang),math.sin(ang),0))*w/2; t=Vector((-math.sin(ang),math.cos(ang),0))*.4
            hh=h*random.uniform(.93,1.03); b=[c-e-t,c+e-t,c+e+t,c-e+t]
            g(m).add([(*x.xy,z+1.5) for x in b]+[(*x.xy,z+1.5+hh) for x in b]+[(*c.xy,z+1.5+hh+.45)],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,8),(5,6,8),(6,7,8),(7,4,8)])
        for j in range(per*3):
            c=p.lerp(q,(j+.5)/(per*3)); fr(m,c.x,c.y,z-2.5,z-.4,.16,.34,4,ang+P/4)
def pinn(cx,cy,z,s=1,m='stone'):
    fr(m,cx,cy,z,z+3.4*s,.8*s,.75*s); fr(m,cx,cy,z+3.4*s,z+3.8*s,1.05*s,1.05*s); fr(m,cx,cy,z+3.8*s,z+10*s,.72*s,.05*s,8)
    for i in range(5):
        r=.72*s*(1-i/5.4)
        for a in range(4): fr(m,cx+r*1.1*math.cos(a*P/2+P/4),cy+r*1.1*math.sin(a*P/2+P/4),z+(4.2+i*1.1)*s,z+(4.65+i*1.1)*s,.13*s,.05*s)
    fr('iron',cx,cy,z+10*s,z+11.6*s,.05*s,.02*s)
def spire(cx,cy,z,r,h,n=8):
    fr('roof',cx,cy,z,z+1.6,r*1.12,r*.96,n); fr('roof',cx,cy,z+1.6,z+h,r*.96,.12,n)
    for i in range(n):
        a=P/n+2*P*i/n; k=1/math.cos(P/n); 
        for j in range(int(h/2.2)):
            q=1-j*2.2/h; fr('roof',cx+r*.98*k*q*math.cos(a),cy+r*.98*k*q*math.sin(a),z+1.6+j*2.2*(h-1.6)/h,z+2.3+j*2.2*(h-1.6)/h,.2,.07)
    fr('iron',cx,cy,z+h-1,z+h+6,.16,.03,6); fr('iron',cx,cy,z+h+1.4,z+h+2.3,.05,.42,6); fr('iron',cx,cy,z+h+2.3,z+h+3.2,.42,.05,6)
def tower(cx,cy,z0,z1,r,sp,n=8,bands=(),lit=0,per=2):
    fr('stone',cx,cy,z0,z0+9,r*1.22,r*1.04,n); fr('stone',cx,cy,z0+9,z1,r*1.02,r,n)
    for z in bands: fr('stone',cx,cy,z,z+.5,r+.28,r+.42,n); fr('stone',cx,cy,z+.5,z+.8,r+.42,r+.1,n)
    k=1/math.cos(P/n)
    for i in range(n):   # ribs on the corners and windows on the faces
        a=P/n+2*P*i/n; fr('stone',cx+(r+.02)*k*math.cos(a),cy+(r+.02)*k*math.sin(a),z0+8,z1-1,.62,.5,4,a+P/4)
        b=2*P*i/n+2*P/n; nx,ny=math.cos(b),math.sin(b)
        if ny>.3: continue
        wl=Wall(cx+(r+.04)*nx,cy+(r+.04)*ny,b+P/2)
        zz=[z0+11]+[q+1.6 for q in bands]
        for j,z in enumerate(zz):
            top=(zz+[z1-1.5])[j+1]-2.2; h=min(top-z,r*1.25)
            if h>2.5: lancet(wl,0,z+(top-z-h)*.45,h,r*.27,'lit' if random.random()<lit else 'dark')
    cren(cx,cy,z1,r,n,2,per)
    if sp: fr('stone',cx,cy,z1,z1+5,r*.8,r*.78,n); fr('stone',cx,cy,z1+5,z1+5.6,r*.9,r*.9,n); spire(cx,cy,z1+5.6,r*.84,sp,n)
def buttress(cx,cy,z0,z1,w=2.6,d=5,s=-1,pin=True):
    z=z0; H=z1-z0
    for i,(q,e) in enumerate(((.38,1),(.72,.72),(1,.46))):
        t=z0+H*q; box('stone',cx,cy+s*d*e/2,z,t,w*(1-.06*i),d*e); 
        v=[(cx-w/2,cy,t),(cx+w/2,cy,t),(cx+w/2,cy+s*d*e,t),(cx-w/2,cy+s*d*e,t),(cx-w/2,cy,t+d*e*.55),(cx+w/2,cy,t+d*e*.55)]
        g('stone').add(v,[(3,2,5,4),(0,3,4),(1,5,2)]); box('stone',cx,cy+s*(d*e/2+.12),t-.35,t,w+.4,d*e+.25); z=t
    if pin: pinn(cx,cy+s*d*.24,z1,1.15)
# ---- the great keep: front wall y=0, looking towards -y
HW,EAVE,PEAK=21,54,80; F=Wall(0,0,0)
def holed(outer,holes,o):
    pts=[[Vector((u,z,0)) for u,z in outer]]+[[Vector((u,z,0)) for u,z in h] for h in holes]; tri=geometry.tessellate_polygon(pts); fl=[p for q in pts for p in q]
    g('stone').add([F.p(p.x,p.y,o) for p in fl],tri)
WIN=arch(18,19,36,1.18,24); GATE=arch(8.4,0,8,1.2,16)
holed([(-HW,-4),(HW,-4),(HW,EAVE),(0,PEAK),(-HW,EAVE)],[arch(24,16.5,36,1.18,24),arch(14,0,8,1.2,16)],0)
for i in range(6):    # orders of mouldings, each deeper than the last
    a,b=24-i,23-i; ring('stone',F,0,arch(a+.0,16.5+i*.42,36,1.18,24),arch(b,16.5+(i+1)*.42,36,1.18,24),-4.4,.55-i*.62)
    a,b=14-i*.93,14-(i+1)*.93; ring('stone',F,0,arch(a,0,8,1.2,16),arch(b,0,8,1.2,16),-4.4,.5-i*.6)
ring('stone',F,0,arch(26,15.9,36,1.18,24),arch(24,16.5,36,1.18,24),-.3,1.0)
box('stone',0,-.6,14.6,16.6,27,2.4); box('stone',0,-.9,16.3,16.8,28,3)
pane('glass',F,0,WIN,-3.2); pane('dark',F,0,GATE,-4.2)
for u in range(-4,5): box('iron',u*.95,3.6,0,14,.16,.16)
for z in range(1,14): box('iron',0,3.6,z,z+.12,8.4,.12)
# tracery: mullions below the springing would hide the picture, so only the head has them
ring('iron',F,0,[(-9,35.6),(9,35.6)],[(-9,36.3),(9,36.3)],-3.3,-2.6)
def circ(m,cu,cz,r,w,o0,o1,n=40): ring(m,F,cu,[(r*math.cos(2*P*i/n),cz+r*math.sin(2*P*i/n)) for i in range(n+1)],[((r-w)*math.cos(2*P*i/n),cz+(r-w)*math.sin(2*P*i/n)) for i in range(n+1)],o0,o1)
circ('iron',0,43.3,4.3,.5,-3.3,-2.6); circ('iron',0,43.3,1.5,.35,-3.3,-2.7)
for i in range(12):
    a=2*P*i/12; e=(math.cos(a),math.sin(a)); q=(-e[1]*.11,e[0]*.11); ring('iron',F,0,[(1.4*e[0]+q[0],43.3+1.4*e[1]+q[1]),(4*e[0]+q[0],43.3+4*e[1]+q[1])],[(1.4*e[0]-q[0],43.3+1.4*e[1]-q[1]),(4*e[0]-q[0],43.3+4*e[1]-q[1])],-3.25,-2.75)
for s in(-1,1): circ('iron',s*5.8,38.9,2.3,.35,-3.3,-2.7,30); circ('iron',s*5.8,38.9,.8,.2,-3.3,-2.75,20)
ring('iron',F,0,arch(18.2,19,36,1.18,24),arch(17.3,19.4,36,1.18,24),-3.4,-2.6)
box('iron',0,2.95,48,51.5,.35,.6)
for u in(-6,-3,0,3,6): ring('iron',F,0,[(u-.2,19),(u-.2,36)],[(u+.2,19),(u+.2,36)],-3.3,-2.55)
for z in(23.3,27.6,31.9): ring('iron',F,0,[(-9,z-.13),(9,z-.13)],[(-9,z+.13),(9,z+.13)],-3.3,-2.7)
for i in range(6): ring('iron',F,-7.5+3*i,arch(3.1,32,34,1.2,8),arch(2.6,32,34,1.2,8),-3.3,-2.6)
# side walls, roof, gable
for s in(-1,1): box('stone',s*(HW-1),25,-4,EAVE,2,50)
g('roof').add([(-HW-1,1,EAVE-1),(0,1,PEAK+.3),(HW+1,1,EAVE-1),(-HW-1,52,EAVE-1),(0,52,PEAK+.3),(HW+1,52,EAVE-1)],[(0,1,4,3),(1,2,5,4)])
n=15
for s in(-1,1):
    for i in range(n):
        t0,t1=i/n,(i+1)/n; x0,x1=s*HW*(1-t0)*1.04,s*HW*(1-t1)*1.04; z0,z1=EAVE+(PEAK-EAVE)*t0,EAVE+(PEAK-EAVE)*t1
        g('stone').add([(x0,-.9,z0-.6),(x1,-.9,z1-.6),(x1,1.6,z1-.6),(x0,1.6,z0-.6),(x0,-.9,z0+1.1),(x1,-.9,z1+1.1),(x1,1.6,z1+1.1),(x0,1.6,z0+1.1)],[(0,1,5,4),(4,5,6,7),(2,3,7,6),(3,0,4,7),(1,2,6,5),(0,3,2,1)]); fr('stone',(x0+x1)/2,.2,(z0+z1)/2+.9,(z0+z1)/2+2.8,.42,.12)
pinn(0,.2,PEAK,1.7); lancet(F,0,58,11,2.6,'lit')
for s in(-1,1): lancet(F,s*5.4,56.5,7.5,1.8); 
for z in(53.4,): box('stone',0,-.35,z,z+.7,HW*2+.6,.9)
for i in range(26): lancet(F,-HW+1.6+i*(HW*2-3.2)/25,50.2,2.8,.75)
for x in(-HW+.9,-13.9,13.9,HW-.9): buttress(x,0,-4,49 if abs(x)<15 else 57,2.5,6)
for s in(-1,1):
    for z,h in((22,9),(35,9)): lancet(F,s*17.2,z,h,1.7,'lit' if s<0 and z<30 else 'dark')
# towers
tower(-29,3,-14,74,7.6,38,8,(16,34,53),.12,3); tower(29,3,-14,66,7.6,33,8,(14,31,48),.12,3)
fr('stone',0,62,-10,112,17,16,4); 
for z in(66,84,98): fr('stone',0,62,z,z+.8,17.4,17.6,4)
B=Wall(0,62-16.6,0)
for u in(-8,0,8):
    lancet(B,u,84,11,2.8,'lit' if u==0 else 'dark'); lancet(B,u,99.5,8.5,2.4)
Bl=Wall(-16.6,62,-P/2)
for u in(-8,0,8): lancet(Bl,u,84,11,2.8); lancet(Bl,u,99.5,8.5,2.4)
cren(0,62,112,16,4,2.6,8)
for sx in(-1,1):
    for sy in(-1,1): fr('stone',sx*16,62+sy*16,60,118,3,2.9,8); cren(sx*16,62+sy*16,118,2.9,8,1.4,1); spire(sx*16,62+sy*16,119.5,2.9,19)
fr('stone',0,62,112,120,11,10.6,8); cren(0,62,120,10.6,8,1.8,2); spire(0,62,121.5,9.6,52)
tower(-55,16,-26,46,6.2,26,8,(6,24),.15,2); tower(57,20,-26,40,6.2,24,8,(4,21),.15,2); tower(-78,44,-40,30,5.2,20,8,(-4,12),.2,2); tower(80,50,-40,58,5.6,28,8,(4,24,40),.12,2)
tower(-40,58,-10,84,5.4,30,8,(40,62),.1,2); tower(43,54,-10,92,5,34,8,(40,66),.1,2)
def curtain(x0,y0,x1,y1,z0,z1):
    a=math.atan2(y1-y0,x1-x0); L=math.hypot(x1-x0,y1-y0); u=Vector((math.cos(a),math.sin(a))); nn=Vector((math.sin(a),-math.cos(a))); wl=Wall(x0,y0,a)
    def slab(s0,s1,o0,o1,za,zb): g('stone').add([(x0+u.x*s+nn.x*o,y0+u.y*s+nn.y*o,z) for z in(za,zb) for s,o in((s0,o1),(s1,o1),(s1,o0),(s0,o0))],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)])
    slab(0,L,-3,0,z0,z1); slab(0,L,-.5,.9,z1-1,z1+1.2); k=int(L/2.1)
    for i in range(k): slab((i+.22)*L/k,(i+.78)*L/k,.1,.9,z1+1.2,z1+3.1)
    for i in range(k*2): s=(i+.5)*L/k/2; slab(s-.22,s+.22,-.1,.7,z1-2.1,z1-1)
    for i in range(int(L/6)): lancet(wl,(i+.5)*L/int(L/6),z1-9,4.5,.9,'lit' if random.random()<.12 else 'dark')
curtain(-55,12,-32,4,-26,31); curtain(33,4,57,16,-26,28); curtain(-78,40,-56,17,-40,17); curtain(58,20,80,47,-40,20)
# ---- causeway to the gate
def zb(y): return -.2+min(0,(y+30))*.018
for i in range(46):
    y0=-6-i*6; y1=y0-6; ym=(y0+y1)/2; z=zb(ym); box('stone',0,ym,z-1.6,z,11.5,6.02)
    for s in(-1,1):
        box('stone',s*5.6,ym,z,z+1.15,.7,6.02); box('stone',s*5.6,ym,z+1.15,z+1.4,1,6.02)
        for q in(-2,0,2): box('stone',s*5.6,ym+q,z+1.4,z+2.2,.6,1.05)
    if i%4==0 and i>3:
        n=14; yc=ym-12    # pier and arch below the deck
        box('stone',0,ym,-120,z-1.4,10,4.6); box('stone',0,ym,z-12.6,z-12,11.4,5.6)
        for s in(-1,1):
            for q in(-1,1): fr('stone',s*6,ym+q*1.4,-120,z+.5,.9,.7,4)
        pts=[]
        for j in range(n+1): t=j/n; pts.append((ym-2.3-19.4*t,z-1.5-10.5*(1-math.sqrt(max(0,1-(2*t-1)**2)))))
        for j in range(n):
            (ya,za),(yb,zb2)=pts[j],pts[j+1]; zt=z-1.2; g('stone').add([(s*5,y,q) for s in(-1,1) for y,q in((ya,za),(yb,zb2),(yb,zt),(ya,zt))],[(0,1,2,3),(7,6,5,4),(0,4,5,1)])
    if i%4==2:
        for s in(-1,1):
            fr('stone',s*5.6,ym,z,z+3.2,.75,.62,8); fr('stone',s*5.6,ym,z+3.2,z+3.6,.95,.95,8); fr('iron',s*5.6,ym,z+3.6,z+7,.1,.08,6); fr('iron',s*5.6,ym,z+8.6,z+9.4,.6,.05,6); fr('lamp',s*5.6,ym,z+7.1,z+8.5,.3,.42,6); fr('iron',s*5.6,ym,z+6.9,z+7.1,.5,.5,6)
box('stone',0,-3,-6,-.2,26,14)
# ---- ground
def fb(p,o,l=2.03,h=.5,ridge=False):
    a,s,f=1,0,1
    for _ in range(o): n=noise.noise(p*f); s+=a*((1-abs(n)*2)**2-.4 if ridge else n); a*=h; f*=l
    return s
def terrain(name,x0,x1,y0,y1,nx,ny,fn,m):
    v=[];
    for j in range(ny+1):
        for i in range(nx+1): x,y=x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny; v.append((x,y,fn(x,y)))
    g(m).add(v,[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)])
S=1 if W>1000 else .5
def cliff(nt,nz):
    v=[]
    for j in range(nz+1):
        t=j/nz; z=-1.5-150*t**1.15
        for i in range(nt):
            a=2*P*i/nt; c,sn=math.cos(a),math.sin(a); e=(abs(c)**3+abs(sn)**3)**(-1/3); r=1+.10*t**.6+.42*t**2.2
            x,y=e*c*96*r,36+e*sn*(70 if sn>0 else 47)*r; q=Vector((x,y,z*.62))
            d=fb(q*.022+Vector((3,1,7)),7,2.07,.55,True)*15+fb(q*.16,5,2.1,.55,True)*2.4; d+=2.2*math.sin(z*.34+3*noise.noise(q*.03))*noise.noise(q*.05+Vector((9,9,9)))
            k=min(1,t*9+.12); d=(d-9)*k; v.append((x+c*d,y+sn*d,z+(noise.noise(q*.08)*3*k)))
    f=[(j*nt+i,(j+1)*nt+i,(j+1)*nt+(i+1)%nt,j*nt+(i+1)%nt) for j in range(nz) for i in range(nt)]; n=len(v); v.append((0,36,-1)); f+=[(i,(i+1)%nt,n) for i in range(nt)]; g('rock').add(v,f)
cliff(int(1500*S),int(420*S))
for _ in range(1500):   # broken rock along the edge of the plateau
    a=random.uniform(P,2*P) if random.random()<.8 else random.uniform(0,P); c,sn=math.cos(a),math.sin(a); e=(abs(c)**3+abs(sn)**3)**(-1/3); q=random.gauss(.965,.045); x,y=e*c*96*q,36+e*sn*(70 if sn>0 else 47)*q
    if abs(x)<9 and y<0: continue
    r=random.uniform(.5,1.4)*(2.6 if random.random()<.16 else 1); fr('rock',x,y,-3-r*.4,-1.5+r*random.uniform(.5,1.6),r*random.uniform(.9,1.4),r*random.uniform(.25,.7),random.choice((4,5,6)),random.uniform(0,6),random.uniform(.7,1.3),random.uniform(.7,1.3))
def ridge(p,o):   # ridged multifractal: sharp crests, detail only where the ground is high
    v,w,f,am=0,1,1,1
    for _ in range(o): n=max(0,1-abs(noise.noise(p*f)))**2.2*w; v+=n*am; w=min(1,max(0,n*1.7)); f*=2.13; am*=.5
    return v
def far(k,a,seed,sc,x0,dip): return lambda x,y: k+a*(ridge(Vector((x*sc,y*sc,seed)),10)-.75)*(1-dip*math.exp(-((x-x0)/520)**2))
terrain('far1',-1300,1500,380,980,int(900*S),int(230*S),far(-70,150,2.6,.0021,60,.55),'rockfar'); terrain('far2',-2600,3000,1150,2300,int(900*S),int(230*S),far(20,360,7.7,.0011,60,.4),'rockfar')
# ---- materials
def mat(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); return m,nt,b
def node(nt,t,**k):
    n=nt.nodes.new(t)
    for a,v in k.items(): n.inputs[a].default_value=v
    return n
def ramp(nt,src,stops):
    r=nt.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position,e[0].color=stops[0]; e[1].position,e[1].color=stops[-1]
    for p,c in stops[1:-1]: q=e.new(p); q.color=c
    nt.links.new(src,r.inputs[0]); return r.outputs[0]
c=lambda v,t=(1,1,1):(v*t[0],v*t[1],v*t[2],1)
def rocky(name,base,tint,brick,scale,bump):
    m,nt,b=mat(name); L=nt.links.new; geo=nt.nodes.new('ShaderNodeNewGeometry'); pos=geo.outputs['Position']
    big=node(nt,'ShaderNodeTexNoise',Scale=.05*scale,Detail=8,Roughness=.62); L(pos,big.inputs['Vector'])
    mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.9,.9,.05); L(pos,mp.inputs[0]); st=node(nt,'ShaderNodeTexNoise',Scale=1*scale,Detail=5,Roughness=.6); L(mp.outputs[0],st.inputs['Vector'])
    fine=node(nt,'ShaderNodeTexNoise',Scale=1.7*scale,Detail=9,Roughness=.68); L(pos,fine.inputs['Vector'])
    col=ramp(nt,big.outputs[0],[(.3,c(base*.45,tint)),(.52,c(base,tint)),(.72,c(base*1.7,tint))]); s2=ramp(nt,st.outputs[0],[(.38,c(.16)),(.6,c(1.15))])
    mx=nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.85 if brick else .4; L(col,mx.inputs[1]); L(s2,mx.inputs[2]); out=mx.outputs[0]; h=fine.outputs[0]
    if brick:
        sep=nt.nodes.new('ShaderNodeSeparateXYZ'); L(pos,sep.inputs[0]); ad=nt.nodes.new('ShaderNodeMath'); L(sep.outputs[0],ad.inputs[0]); L(sep.outputs[1],ad.inputs[1]); cb=nt.nodes.new('ShaderNodeCombineXYZ'); L(ad.outputs[0],cb.inputs[0]); L(sep.outputs[2],cb.inputs[1])
        br=node(nt,'ShaderNodeTexBrick',Scale=1); br.inputs['Color1'].default_value=c(.55); br.inputs['Color2'].default_value=c(1.25); br.inputs['Mortar'].default_value=c(.4)
        br.inputs['Mortar Size'].default_value=.035; br.inputs['Mortar Smooth'].default_value=.4; br.inputs['Brick Width'].default_value=1.7; br.inputs['Row Height'].default_value=.72; L(cb.outputs[0],br.inputs['Vector'])
        m2=nt.nodes.new('ShaderNodeMixRGB'); m2.blend_type='MULTIPLY'; m2.inputs[0].default_value=.55; L(out,m2.inputs[1]); L(br.outputs[0],m2.inputs[2]); out=m2.outputs[0]
        hh=nt.nodes.new('ShaderNodeMath'); hh.operation='MULTIPLY_ADD'; L(br.outputs[1],hh.inputs[0]); hh.inputs[1].default_value=-.55; L(fine.outputs[0],hh.inputs[2]); h=hh.outputs[0]
    L(out,b.inputs['Base Color']); L(ramp(nt,big.outputs[0],[(.35,c(.3)),(.65,c(.72))]),b.inputs['Roughness']); b.inputs['Specular IOR Level'].default_value=.5
    bp=node(nt,'ShaderNodeBump',Strength=bump,Distance=.35); L(h,bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal']); return m
def emit(name,col,s):
    m,nt,b=mat(name); b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=s; return m
win=PASS=='window'; sky=PASS=='sky'
MAT=dict(stone=rocky('stone',.13,(1,1.0,.95),True,1,.8),rock=rocky('rock',.075,(1,1,.97),False,1.2,1),rockfar=rocky('rockfar',.06,(1,1,1),False,.12,.7),roof=rocky('roof',.045,(.9,1,1.02),True,1.6,.6))
nt=glass_nt=None
m,nt,b=mat('iron'); b.inputs['Base Color'].default_value=(.03,.034,.034,1); b.inputs['Metallic'].default_value=.8; b.inputs['Roughness'].default_value=.45; MAT['iron']=m
m,nt,b=mat('dark'); b.inputs['Base Color'].default_value=(.006,.007,.007,1); b.inputs['Roughness'].default_value=.12; MAT['dark']=m
MAT['glass']=glass=emit('glass',(.09,.85,.36),3.2 if win else 0); MAT['lit']=emit('lit',(1,.42,.1),.55 if sky else 0); MAT['lamp']=emit('lamp',(1,.5,.15),26 if sky else 0)
if win:   # old glass: uneven, dirty, brighter towards the bottom
    nt=glass.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); L=nt.links.new; pos=nt.nodes.new('ShaderNodeNewGeometry').outputs['Position']
    v=node(nt,'ShaderNodeTexVoronoi',Scale=1.5); L(pos,v.inputs['Vector']); no=node(nt,'ShaderNodeTexNoise',Scale=.33,Detail=7,Roughness=.65); L(pos,no.inputs['Vector'])
    sx=nt.nodes.new('ShaderNodeSeparateXYZ'); L(pos,sx.inputs[0]); mr=nt.nodes.new('ShaderNodeMapRange'); L(sx.outputs[2],mr.inputs[0]); mr.inputs[1].default_value=18; mr.inputs[2].default_value=52; mr.inputs[3].default_value=1.5; mr.inputs[4].default_value=.35
    vs=nt.nodes.new('ShaderNodeSeparateColor'); L(v.outputs['Color'],vs.inputs[0]); a1=nt.nodes.new('ShaderNodeMath'); a1.operation='MULTIPLY_ADD'; L(vs.outputs[0],a1.inputs[0]); a1.inputs[1].default_value=.55; a1.inputs[2].default_value=.45
    r1=ramp(nt,no.outputs[0],[(.34,c(.12)),(.66,c(1.5))]); q=a1.outputs[0]
    for z in(r1,mr.outputs[0]): mm=nt.nodes.new('ShaderNodeMath'); mm.operation='MULTIPLY'; L(q,mm.inputs[0]); L(z,mm.inputs[1]); q=mm.outputs[0]
    mm=nt.nodes.new('ShaderNodeMath'); mm.operation='MULTIPLY'; L(q,mm.inputs[0]); mm.inputs[1].default_value=5; L(mm.outputs[0],b.inputs['Emission Strength'])
for k,q in G.items():
    me=bpy.data.meshes.new(k); me.from_pydata(q.v,[],q.f); me.update(); o=bpy.data.objects.new(k,me); sc.collection.objects.link(o); me.materials.append(MAT[k])
    if k=='rockfar':
        for p in me.polygons: p.use_smooth=True
print('faces',sum(len(q.f) for q in G.values()),flush=True)
# ---- light
def lamp(kind,name,loc,rot,e,col,size=None,sy=None):
    l=bpy.data.lights.new(name,kind); l.energy=e; l.color=col; o=bpy.data.objects.new(name,l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    if kind=='AREA': l.shape='RECTANGLE'; l.size=size; l.size_y=sy
    if kind=='SUN': l.angle=size
    return o
def aim(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.55,.78,.8,1); bg.inputs[1].default_value=0
if sky:
    bg.inputs[1].default_value=.10
    aim(lamp('SUN','glow',(260,420,190),(0,0,0),2.6,(.62,.85,.86),.3),(0,0,30))
    aim(lamp('SUN','side',(-300,-60,160),(0,0,0),.13,(.6,.82,.9),.5),(0,0,30))
if win:
    a=lamp('AREA','spill',(0,1.2,33),(0,0,0),90000,(.12,.95,.42),16,24); aim(a,(0,-60,-6)); a.data.spread=1.9
if PASS=='flash': bg.inputs[1].default_value=.25; bg.inputs[0].default_value=(.7,.85,1,1); aim(lamp('SUN','bolt',(-330,120,260),(0,0,0),9,(.78,.9,1),.02),(0,0,30))
# ---- camera
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
co.location=(-88,-196,-34); cam.sensor_width=36; cam.lens=23; cam.clip_end=6000
co.rotation_euler=(Vector((-52,0,53))-co.location).to_track_quat('-Z','Y').to_euler()
H=round(W*9/16/2)*2; r=sc.render; r.resolution_x=W; r.resolution_y=H; r.film_transparent=True; r.engine='CYCLES'; cy=sc.cycles
cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.02; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'; cy.max_bounces=5; cy.diffuse_bounces=3; cy.glossy_bounces=2; cy.sample_clamp_indirect=4; r.threads_mode='FIXED'; r.threads=2
vl=sc.view_layers[0]; vl.use_pass_z=True
from bpy_extras.object_utils import world_to_camera_view as wc
bpy.context.view_layer.update()
print('PANE',[(round(q.x,5),round(1-q.y,5)) for q in(wc(sc,co,Vector(p)) for p in((-8.6,3.2,35.4),(8.6,3.2,35.4),(8.6,3.2,22.5),(-8.6,3.2,22.5),(-8.6,3.2,19.6),(8.6,3.2,19.6)))]); print('TOP',[(round(q.x,3),round(1-q.y,3)) for q in(wc(sc,co,Vector(p)) for p in((0,62,176),(-78,44,30),(80,50,60),(0,-280,0)))],flush=True)
s=r.image_settings
try: s.media_type='MULTI_LAYER_IMAGE'
except Exception as e: print(e)
s.file_format='OPEN_EXR_MULTILAYER'; s.color_depth='16'; import os; r.filepath=os.path.abspath('renders')+f'/{PASS}_{W}.exr'
t=time.time(); bpy.ops.render.render(write_still=True); print('rendered in',round(time.time()-t),'s')

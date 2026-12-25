# The throne hall. python3 hall.py <pass> <width> <samples>   pass: moon | one | two | three | win
src=open('fortress.py').read()
exec(src[:src.index('# ---- the great keep')])
def pillar(m,x,y,z0,z1,r,n=12,rot=0): fr(m,x,y,z0,z1,r,r,n,rot)
def pier(x,y,s):    # s: +1 when the nave lies towards +x
    fr('stone',x,y,0,1.1,2.35,2.35,8); fr('gold',x,y,1.1,1.28,2.38,2.38,8); fr('stone',x,y,1.28,2.6,2.2,2.0,8); fr('stone',x,y,2.6,3.1,2.15,2.15,8); fr('gold',x,y,3.1,3.22,2.0,2.0,8); fr('stone',x,y,3.22,3.9,1.9,1.45,8)
    fr('stone',x,y,3.9,24.6,1.38,1.3,8)
    for i in range(8):
        a=i*P/4+P/8*0; k=1.52 if i%2==0 else 1.42; r=.36 if i%2==0 else .2; px,py=x+k*math.cos(a),y+k*math.sin(a)
        fr('stone',px,py,3.1,4.0,r*1.6,r*1.15,10); pillar('stone',px,py,4,24.4,r,10)
        for z in(10.6,17.4): fr('stone',px,py,z,z+.22,r*1.35,r*1.35,10); fr('gold',px,py,z+.22,z+.3,r*1.3,r*1.3,10)
    fr('gold',x,y,24.3,24.5,1.95,1.95,8); fr('stone',x,y,24.5,25.7,1.7,2.5,8); fr('stone',x,y,25.7,26.4,2.6,2.6,8)
    for i in range(16): a=2*P*i/16; fr('stone',x+2.05*math.cos(a),y+2.05*math.sin(a),24.7,25.8,.16,.36,4,a)
    pillar('stone',x+s*1.3,y,26.4,33,.5,10)
BAY=13; YS=[-59+BAY*i for i in range(10)]; NX=13.5
for y in YS:
    for s in(-1,1): pier(s*NX,y,-s)
    wl=Wall(0,y,0)
    for w0,w1,o0,o1 in((26.4,24.2,-.85,.85),(27.4,26.4,-1.15,1.15),(24.2,23.7,-.4,.4)): ring('stone',wl,0,arch(w0,33,33.1,1.2,26),arch(w1,33,33.1,1.2,26),o0,o1)
    ring('gold',wl,0,arch(24.3,33,33.1,1.2,26),arch(24.05,33,33.1,1.2,26),.4,.9)
VA=arch(28.4,33,33.1,1.2,26); y0,y1=-75,72; n=len(VA); g('vault').add([(u,y,z) for y in(y0,y1) for u,z in VA],[(i,i+1,n+i+1,n+i) for i in range(n-1)])
ring('stone',Wall(0,0,0),0,[(-.35,50.6),(-.35,51.2)],[(.35,50.6),(.35,51.2)],-72,75)
for y in YS[:-1]:            # diagonal ribs
    for s in(-1,1):
        pr=None
        for j in range(25):
            t=j/24; u=VA[0+int(0)][0]; k=2+int(t*(n-5)); q=Vector((VA[k][0]*.985,y+BAY*(t if s>0 else 1-t),VA[k][1]-.15))
            if pr:
                d=(q-pr).normalized(); a=d.cross(Vector((0,0,1))).normalized()*.26; b=Vector((0,0,-.42)); g('stone').add([pr-a,pr+a,pr+a*.5+b,pr-a*.5+b,q-a,q+a,q+a*.5+b,q-a*.5+b],[(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)])
            pr=q
for s in(-1,1):              # arcade, gallery and aisles
    for y in YS[:-1]:
        c=y+BAY/2; wl=Wall(s*NX,c,P/2*s) ; w=BAY-2.6; A=arch(w,14,14.1,1.2,18)
        pts=[(-BAY/2,14),(-BAY/2,33.2),(BAY/2,33.2),(BAY/2,14)]
        holes=[]; outer=[(-BAY/2,14)]+[p for p in A]+[(BAY/2,14),(BAY/2,33.2),(-BAY/2,33.2)]
        gal=[[(u+k*3.1,z) for u,z in arch(2.1,26.6,29.6,1.2,8)] for k in(-1,0,1)]
        P2=[[Vector((u,z,0)) for u,z in outer]]+[[Vector((u,z,0)) for u,z in h] for h in gal]; tri=geometry.tessellate_polygon(P2); fl=[p for q in P2 for p in q]
        for o in(-.7,.7): g('stone').add([wl.p(p.x,p.y,o) for p in fl],tri)
        ring('stone',wl,0,arch(w+1,14,14.1,1.2,18),arch(w-.7,14,14.1,1.2,18),-1,1); ring('stone',wl,0,arch(w-.7,14,14.1,1.2,18),arch(w-1.4,14,14.1,1.2,18),-.5,.5); ring('gold',wl,0,arch(w-.6,14,14.1,1.2,18),arch(w-.8,14,14.1,1.2,18),-1.03,1.03)
        for k in(-1,0,1): ring('stone',wl,k*3.1,arch(2.7,26.4,29.6,1.2,8),arch(1.9,26.6,29.6,1.2,8),-1,1)
        for q in(-1.55,1.55,-4.7,4.7): p=wl.p(q,0,.9); pillar('stone',p.x,p.y,26.4,29.4,.2,8); p=wl.p(q,0,-.9); pillar('stone',p.x,p.y,26.4,29.4,.2,8)
        for z,h,o in((25.3,.5,1.2),(26,.35,1.05),(32.6,.6,1.2)): p=wl.p(0,0,0); box('stone',p.x,p.y,z,z+h,o*2,BAY)
        box('gold',wl.o.x,wl.o.y,25.82,25.95,2.46,BAY)
        for z in(14.2,): pass
        # aisle wall with a tall window, open to the night
        wx=s*27; W2=Wall(wx,c,P/2*s); O=[(-BAY/2,0),(BAY/2,0),(BAY/2,25),(-BAY/2,25)]; H2=arch(4.6,6,15,1.2,12); P2=[[Vector((u,z,0)) for u,z in O],[Vector((u,z,0)) for u,z in H2]]; tri=geometry.tessellate_polygon(P2); fl=[p for q in P2 for p in q]
        g('stone').add([W2.p(p.x,p.y,0) for p in fl],tri); ring('stone',W2,0,arch(5.6,5.6,15,1.2,12),H2,-1.5,.5)
        for u in(-1.15,0,1.15): ring('iron',W2,0,[(u-.09,6),(u-.09,18.4)],[(u+.09,6),(u+.09,18.4)],-.2,0)
        for z in(8,10,12,14,16): ring('iron',W2,0,[(-2.3,z),(2.3,z)],[(-2.3,z+.1),(2.3,z+.1)],-.2,0)
        pillar('stone',wx-s*.4,y,0,20,.7,8)
    g('vault').add([(s*NX,y0,25),(s*28,y0,25),(s*28,y1,25),(s*NX,y1,25)],[(0,1,2,3)])
# ---- floor and the string net carved into it
g('floor').add([(-30,-80,0),(30,-80,0),(30,75,0),(-30,75,0)],[(0,1,2,3)])
def strip(a,b,m,w=.2,z=0):
    a,b=Vector(a),Vector(b); d=(b-a).normalized(); t=Vector((-d.y,d.x,0)); up=Vector((0,0,1)); d0=d*w*.55
    def q(m,o0,o1,za,zb): v=[a-d0+t*o0,b+d0+t*o0,b+d0+t*o1,a-d0+t*o1]; g(m).add([p+up*za for p in v]+[p+up*zb for p in v],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(2,3,7,6)])
    q(m,-w,w,z,z+.02); q('gold',-w-.2,-w,z,z+.07); q('gold',w,w+.2,z,z+.07)
def lev(y): return 'glow1' if y<6 else 'glow2' if y<31 else 'glow3'
y=-68; X=6.2
while y<30:
    m=lambda q:lev(y+q)
    strip((0,y,0),(0,y+4,0),m(2)); 
    for s in(-1,1):
        strip((0,y+4,0),(s*X,y+7.6,0),m(5)); strip((s*X,y+7.6,0),(s*X,y+11.6,0),m(9)); strip((s*X,y+11.6,0),(0,y+15.2,0),m(13)); strip((s*X,y+7.6,0),(s*(X+4.6),y+5,0),m(6),.13); strip((s*X,y+11.6,0),(s*(X+4.6),y+14.2,0),m(13),.13)
    for px,py in((0,y+4),(X,y+7.6),(-X,y+7.6),(X,y+11.6),(-X,y+11.6),(0,y+15.2)): fr('gold',px,py,0,.075,.62,.62,24); fr(lev(py),px,py,.05,.1,.4,.4,24)
    y+=15.2
Y0=y-.0
# ---- dais, steps and throne
NS=22; YB=Y0+1.5; RISE=.3; RUN=.62
for i in range(NS):
    w=25-i*.32; yy=YB+i*RUN; box('stone',0,(yy+66)/2,i*RISE,(i+1)*RISE,w,66-yy); box('gold',0,yy-.0,(i+1)*RISE-.05,(i+1)*RISE+.004,w+.02,.06)
    for s in(-1,1): g('glow3').add([(s*2.2-.13,yy-.012,i*RISE),(s*2.2+.13,yy-.012,i*RISE),(s*2.2+.13,yy-.012,(i+1)*RISE),(s*2.2-.13,yy-.012,(i+1)*RISE),(s*2.2-.13,yy+RUN,(i+1)*RISE+.008),(s*2.2+.13,yy+RUN,(i+1)*RISE+.008)],[(0,1,2,3),(3,2,5,4)])
strip((0,Y0,0),(0,YB,0),'glow3')
strip((-2.2,YB-.2,0),(2.2,YB-.2,0),'glow3')
ZT=NS*RISE; YT=YB+NS*RUN+4.6; MARK={k:len(q.v) for k,q in G.items()}
for i in range(3): box('stone',0,YT+1,ZT+i*.32,ZT+(i+1)*.32,9-i*1.3,8-i*1.2); box('gold',0,YT+1,ZT+(i+1)*.32-.05,ZT+(i+1)*.32+.01,9.04-i*1.3,8.04-i*1.2)
z=ZT+.96
ZS=z; box('iron',0,YT,z,z+1.5,3.3,2.7); box('iron',0,YT-.1,z+1.5,z+1.72,3.6,3.0); box('gold',0,YT-1.62,z+1.35,z+1.5,3.3,.06)
for s in(-1,1):
    box('iron',s*1.62,YT-.15,z+1.6,z+2.9,.5,2.6); box('iron',s*1.62,YT-.2,z+2.9,z+3.15,.72,2.9); fr('gold',s*1.62,YT-1.66,z+2.7,z+3.35,.2,.36,8); fr('iron',s*1.62,YT-1.45,z,z+2.9,.42,.3,6)
T=Wall(0,YT+1.35,0)
def slab(m,O,o0,o1,cu=0):
    n=len(O); g(m).add([T.p(cu+u,q,o) for o in(o0,o1) for u,q in O],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
slab('iron',arch(3.7,z,z+5.6,1.25,14),-.45,.1); ring('gold',T,0,arch(3.4,z+1.7,z+5.6,1.25,14),arch(3.15,z+1.7,z+5.6,1.25,14),.08,.16)
for s in(-1,1):
    for k,(dx,h) in enumerate(((2.25,9.2),(3.05,7.2),(3.75,5.3))): fr('iron',s*dx,YT+1.5,z,z+h*.72,.34,.27,6); fr('iron',s*dx,YT+1.5,z+h*.72,z+h*.75,.42,.42,6); fr('iron',s*dx,YT+1.5,z+h*.75,z+h+1.4,.27,.02,6); fr('gold',s*dx,YT+1.5,z+h*.4,z+h*.415,.36,.36,6)
fr('iron',0,YT+1.5,z+8,z+12.2,.42,.02,6)
for a,b in(((0,z+4.6),(0,z+5.7)),((0,z+4.6),(-.7,z+3.8)),((0,z+4.6),(.7,z+3.8)),((0,z+5.7),(-.7,z+6.5)),((0,z+5.7),(.7,z+6.5))):
    d=Vector((b[0]-a[0],b[1]-a[1])).normalized()*.06; ring('glow3',T,0,[(a[0]-d.y,a[1]+d.x),(b[0]-d.y,b[1]+d.x)],[(a[0]+d.y,a[1]-d.x),(b[0]+d.y,b[1]-d.x)],.1,.17)
TS=1.6
for k,q in G.items():
    for i in range(MARK.get(k,0),len(q.v)): x,y,zz=q.v[i]; q.v[i]=(x*TS,YT+(y-YT)*TS,ZT+(zz-ZT)*TS)
# ---- the great window behind it
BW=Wall(0,68,0); WI=arch(17,9,33,1.18,26); O=[(-15,0),(15,0),(15,52),(-15,52)]; P2=[[Vector((u,q,0)) for u,q in O],[Vector((u,q,0)) for u,q in arch(20,7.6,33,1.18,26)]]; tri=geometry.tessellate_polygon(P2); fl=[p for q in P2 for p in q]; g('stone').add([BW.p(p.x,p.y,0) for p in fl],tri)
for i in range(5): ring('stone',BW,0,arch(20-i*.6,7.6+i*.28,33,1.18,26),arch(19.4-i*.6,7.88+i*.28,33,1.18,26),-3,.6-i*.5)
ring('gold',BW,0,arch(20.4,7.4,33,1.18,26),arch(20,7.6,33,1.18,26),-.1,.75)
pane('glass',BW,0,WI,-2.4)
for u in(-5.6,-2.8,0,2.8,5.6): ring('iron',BW,0,[(u-.17,9),(u-.17,33)],[(u+.17,9),(u+.17,33)],-2.5,-1.8)
for q in(12.5,16.5,20.5,24.5,28.5): ring('iron',BW,0,[(-8.5,q-.1),(8.5,q-.1)],[(-8.5,q+.1),(8.5,q+.1)],-2.5,-2)
for i in range(6): ring('iron',BW,-7.05+2.82*i,arch(2.85,29.5,31.6,1.2,8),arch(2.45,29.5,31.6,1.2,8),-2.5,-1.9)
def cc(cu,cz,r,w,n=40): ring('iron',BW,cu,[(r*math.cos(2*P*i/n),cz+r*math.sin(2*P*i/n)) for i in range(n+1)],[((r-w)*math.cos(2*P*i/n),cz+(r-w)*math.sin(2*P*i/n)) for i in range(n+1)],-2.5,-1.85)
cc(0,40,4.2,.45); cc(0,40,1.4,.3); cc(-5.3,35.7,2.1,.3); cc(5.3,35.7,2.1,.3)
for i in range(12):
    a=2*P*i/12; e=(math.cos(a),math.sin(a)); w=.1; ring('iron',BW,0,[(1.3*e[0]-w*e[1],40+1.3*e[1]+w*e[0]),(3.9*e[0]-w*e[1],40+3.9*e[1]+w*e[0])],[(1.3*e[0]+w*e[1],40+1.3*e[1]-w*e[0]),(3.9*e[0]+w*e[1],40+3.9*e[1]-w*e[0])],-2.5,-1.95)
# ---- hanging fire bowls and banners
FIRE=[]
for i,y in enumerate(YS[1:9]):
    if i%2==1:
        for s in(-1,1):
            x=s*9.3; yy=y+BAY/2; zb=10.2; k=lev(yy); fr('iron',x,yy,zb-1.1,zb-.5,.12,.75,12); fr('iron',x,yy,zb-.5,zb+.15,.75,1.25,12,cap=False); fr('iron',x,yy,zb+.1,zb+.26,1.32,1.32,12,cap=False); fr('gold',x,yy,zb-.02,zb+.06,1.27,1.27,12,cap=False)
            for j in range(3):
                a=2*P*j/3+.4; ax,ay=x+1.2*math.cos(a),yy+1.2*math.sin(a)
                for q in range(17): t=q/17; fr('iron',ax+(x-ax)*t,ay+(yy-ay)*t,zb+.2+q*.42,zb+.52+q*.42,.05,.05,4,q*1.57)
            for q in range(60): fr('iron',x,yy,zb+7.3+q*.42,zb+7.62+q*.42,.07,.07,4,q*1.57)
            FIRE.append((k,(x,yy,zb+1.6)))
def banner(x,y,s):
    nu,nz=16,60; w=2.5; L=13; v=[]
    for j in range(nz+1):
        t=j/nz
        for i in range(nu+1):
            u=(i/nu-.5); zz=23.6-L*t-(1.5*(1-abs(u)*2) if j==nz else 1.5*(1-abs(u)*2)*max(0,t-.9)*10*0)
            v.append((x+s*(.22*math.sin(u*9+t*4+x+y)*(.3+t)+.12*math.sin(u*21+t*9)),y+u*w*(1-.06*math.sin(t*3)),zz-(random.random()*.12 if j>nz-3 else 0)))
    g('cloth').add(v,[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nz) for i in range(nu)]); box('iron',x,y,23.5,23.7,.16,w+.8)
for y in YS[1:8]:
    for s in(-1,1): banner(s*(NX-2.15),y,-s)
# ---- materials
exec(src[src.index('def mat(name):'):src.index("win=PASS=='window'")])
MAT=dict(stone=rocky('stone',.075,(1,1.02,.98),True,1.4,.7),vault=rocky('vault',.05,(1,1.02,1),True,1,.6))
def plain(k,col,ro,me=0): m,nt,b=mat(k); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ro; b.inputs['Metallic'].default_value=me; MAT[k]=m; return m,nt,b
plain('iron',(.035,.037,.037),.38,.9); plain('cloth',(.008,.03,.018),.9)
m,nt,b=plain('gold',(.62,.4,.13),.3,1); no=node(nt,'ShaderNodeTexNoise',Scale=2.2,Detail=8,Roughness=.7); nt.links.new(nt.nodes.new('ShaderNodeNewGeometry').outputs['Position'],no.inputs['Vector']); nt.links.new(ramp(nt,no.outputs[0],[(.35,c(.16)),(.65,c(.6))]),b.inputs['Roughness']); nt.links.new(ramp(nt,no.outputs[0],[(.36,(.62,.4,.13,1)),(.68,(.12,.085,.04,1))]),b.inputs['Base Color'])
m,nt,b=plain('floor',(.02,.022,.021),.2); L=nt.links.new; pos=nt.nodes.new('ShaderNodeNewGeometry').outputs['Position']    # wet black stone: puddles where the noise is low
no=node(nt,'ShaderNodeTexNoise',Scale=.16,Detail=9,Roughness=.62); L(pos,no.inputs['Vector']); br=node(nt,'ShaderNodeTexBrick',Scale=1); br.offset=.5; br.inputs['Color1'].default_value=c(.014); br.inputs['Color2'].default_value=c(.034,(1,1.05,1)); br.inputs['Mortar'].default_value=c(.004); br.inputs['Mortar Size'].default_value=.02; br.inputs['Brick Width'].default_value=2.4; br.inputs['Row Height'].default_value=1.6; L(pos,br.inputs['Vector']); L(br.outputs[0],b.inputs['Base Color'])
L(ramp(nt,no.outputs[0],[(.4,c(.035)),(.5,c(.16)),(.68,c(.5))]),b.inputs['Roughness']); f2=node(nt,'ShaderNodeTexNoise',Scale=3,Detail=8,Roughness=.7); L(pos,f2.inputs['Vector']); mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L(f2.outputs[0],mu.inputs[0]); L(ramp(nt,no.outputs[0],[(.44,c(0)),(.62,c(1))]),mu.inputs[1]); ad=nt.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; L(br.outputs[1],ad.inputs[0]); ad.inputs[1].default_value=-.5; L(mu.outputs[0],ad.inputs[2]); bp=node(nt,'ShaderNodeBump',Strength=.35,Distance=.08); L(ad.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal']); b.inputs['Specular IOR Level'].default_value=.7
ON=dict(one='glow1',two='glow2',three='glow3').get(PASS); GC=(.05,1,.3)
for k in('glow1','glow2','glow3'): MAT[k]=emit(k,GC,9 if k==ON else 0)
MAT['glass']=glass=emit('glass',(1,1,1),0)
if PASS=='win': 
    p0=src.index("    nt=glass.node_tree"); p1=src.index("for k,q in G.items():\n    me="); exec('if 1:\n'+src[p0:p1].replace('=18;','=16;').replace('=52;','=50;').replace('default_value=5;','default_value=7;'))
for k,q in G.items():
    me=bpy.data.meshes.new(k); me.from_pydata(q.v,[],q.f); me.update(); o=bpy.data.objects.new(k,me); sc.collection.objects.link(o); me.materials.append(MAT[k])
    if k=='cloth':
        for p in me.polygons: p.use_smooth=True
print('faces',sum(len(q.f) for q in G.values()),flush=True)
exec(src[src.index('def lamp(kind'):src.index("w=bpy.data.worlds.new")])
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.4,.75,.8,1); bg.inputs[1].default_value=0
if PASS=='moon':
    bg.inputs[1].default_value=.5
    a=lamp('AREA','top',(0,YT-4,49),(0,0,0),9000,(.7,1,.95),5,5); aim(a,(0,YT,0)); a.data.spread=.7
    for s in(-1,1):
        for y in YS[:-1]: a=lamp('AREA','m',(s*30,y+BAY/2,14),(0,0,0),900,(.45,.8,.85),4,11); aim(a,(0,y+BAY/2,4)); a.data.spread=1.6
    a=lamp('AREA','fill',(0,-50,30),(0,0,0),1500,(.5,.85,.85),20,20); aim(a,(0,20,0))
if PASS=='win': a=lamp('AREA','spill',(0,64,32),(0,0,0),26000,(1,1,1),15,30); aim(a,(0,-30,0)); a.data.spread=2.4
for k,p in FIRE:
    if k==ON: l=lamp('POINT','f',p,(0,0,0),3600,(.1,1,.35)); l.data.shadow_soft_size=.7
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; co.location=(0,-15,3.0); cam.sensor_width=36; cam.lens=25; co.rotation_euler=(Vector((0,60,17.5))-co.location).to_track_quat('-Z','Y').to_euler()
tail=src[src.index('H=round(W*9/16/2)*2'):]
a=tail.index("print('PANE'"); b=tail.index("s=r.image_settings"); tail=tail[:a]+"print('THRONE',[tuple(round(v,4) for v in(q.x,1-q.y)) for q in(wc(sc,co,Vector(p)) for p in((0,YT,ZT+8),(0,66,40),(0,66,26),(-9.3,YS[2]+BAY/2,10.3),(9.3,YS[2]+BAY/2,10.3),(-9.3,YS[4]+BAY/2,10.3),(-9.3,YS[6]+BAY/2,10.3),(-9.3,YS[8]+BAY/2,10.3),(-10.6,YS[4]+BAY/2,10.3)))],flush=True)\n"+tail[b:]
exec(tail.replace("/{PASS}_","/hall_{PASS}_").replace('max_bounces=5','max_bounces=5'))

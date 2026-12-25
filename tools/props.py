# An iron frame (to stretch round pictures and tablets) and a dark ashlar wall. python3 props.py frame|wall
import sys; WHAT=sys.argv[1]; sys.argv=['x','none','1200','64']
src=open('fortress.py').read(); exec(src[:src.index('# ---- the great keep')]); exec(src[src.index('def mat(name):'):src.index("win=PASS=='window'")]); exec(src[src.index('def lamp(kind'):src.index("w=bpy.data.worlds.new")])
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.5,.75,.7,1); bg.inputs[1].default_value=.22
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.type='ORTHO'; co.location=(0,0,20)
r=sc.render; r.engine='CYCLES'; sc.cycles.samples=16 if WHAT=='wall' else 64; sc.cycles.use_denoising=True; r.threads_mode='FIXED'; r.threads=2; sc.view_settings.view_transform='Standard'
if WHAT=='frame':
    m,nt,b=mat('iron'); L=nt.links.new; pos=nt.nodes.new('ShaderNodeNewGeometry').outputs['Position']; b.inputs['Metallic'].default_value=1
    no=node(nt,'ShaderNodeTexNoise',Scale=1.1,Detail=10,Roughness=.72); L(pos,no.inputs['Vector']); vo=node(nt,'ShaderNodeTexVoronoi',Scale=5); vo.feature='SMOOTH_F1'; L(pos,vo.inputs['Vector'])
    L(ramp(nt,no.outputs[0],[(.3,(.05,.055,.052,1)),(.52,(.16,.17,.165,1)),(.7,(.07,.055,.04,1))]),b.inputs['Base Color']); L(ramp(nt,no.outputs[0],[(.3,c(.62)),(.7,c(.28))]),b.inputs['Roughness'])
    ad=nt.nodes.new('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; L(vo.outputs['Distance'],ad.inputs[0]); ad.inputs[1].default_value=.7; L(no.outputs[0],ad.inputs[2]); bp=node(nt,'ShaderNodeBump',Strength=.55,Distance=.06); L(ad.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    mg,n2,b2=mat('gold'); b2.inputs['Metallic'].default_value=1; b2.inputs['Roughness'].default_value=.3; b2.inputs['Base Color'].default_value=(.75,.48,.15,1)
    HX,HY=6,4.5; prof=[(0,0),(0,.42),(.1,.55),(.55,.55),(.62,.46),(.68,.46),(.76,.3),(.76,.12),(.95,.02),(.95,0)]   # inset from the edge, height
    def loop(q,h): x,y=HX-q,HY-q; k=.5; return [(-x+k,-y,h),(x-k,-y,h),(x,-y+k,h),(x,y-k,h),(x-k,y,h),(-x+k,y,h),(-x,y-k,h),(-x,-y+k,h)]
    v=[p for q,h in prof for p in loop(q,h)]; g('iron').add(v,[(i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j) for i in range(len(prof)-1) for j in range(8)])
    for q0,q1 in((.655,.735),): v=[p for q,h in((q0,.4),(q0,.52),(q1,.52),(q1,.4)) for p in loop(q,h)]; g('gold').add(v,[(i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j) for i in range(3) for j in range(8)])
    def boss(x,y,r,m='iron'):
        for a,b_,h0,h1 in((1,.95,.5,.6),(.95,.75,.6,.7),(.75,.4,.7,.77),(.4,0.02,.77,.79)): fr(m,x,y,h0,h1,r*a,r*b_,20)
    for sx in(-1,1):
        for sy in(-1,1): fr('iron',sx*(HX-.62),sy*(HY-.62),.3,.62,.62,.52,8); fr('gold',sx*(HX-.62),sy*(HY-.62),.6,.66,.4,.36,8); boss(sx*(HX-.62),sy*(HY-.62),.24)
    for i in range(-3,4): [boss(i*1.25,s*(HY-.32),.12) for s in(-1,1)]
    for i in range(-2,3): [boss(s*(HX-.32),i*1.25,.12) for s in(-1,1)]
    for k,q in G.items():
        me=bpy.data.meshes.new(k); me.from_pydata(q.v,[],q.f); me.update(); o=bpy.data.objects.new(k,me); sc.collection.objects.link(o); me.materials.append(m if k=='iron' else mg)
        for p in me.polygons: p.use_smooth=False
    cam.ortho_scale=12.1; r.resolution_x,r.resolution_y=1210,910; r.film_transparent=True; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'
    a=lamp('AREA','k',(-5,9,8),(0,0,0),900,(1,.95,.85),6,3); aim(a,(0,0,0)); a=lamp('AREA','g',(7,-9,4),(0,0,0),260,(.15,1,.45),8,3); aim(a,(0,0,0))
else:
    bpy.ops.mesh.primitive_plane_add(size=60); o=bpy.context.object; m,nt,b=mat('wall'); L=nt.links.new; pos=nt.nodes.new('ShaderNodeNewGeometry').outputs['Position']; o.data.materials.append(m)
    br=node(nt,'ShaderNodeTexBrick',Scale=1); br.inputs['Color1'].default_value=c(.45); br.inputs['Color2'].default_value=c(1.1); br.inputs['Mortar'].default_value=c(.15); br.inputs['Mortar Size'].default_value=.03; br.inputs['Mortar Smooth'].default_value=.6; br.inputs['Brick Width'].default_value=4; br.inputs['Row Height'].default_value=1.6
    wn=node(nt,'ShaderNodeTexNoise',Scale=.9,Detail=6,Roughness=.6); L(pos,wn.inputs['Vector']); vm=nt.nodes.new('ShaderNodeMixRGB'); vm.blend_type='ADD'; vm.inputs[0].default_value=.09; L(pos,vm.inputs[1]); L(wn.outputs[1],vm.inputs[2]); L(vm.outputs[0],br.inputs['Vector'])
    no=node(nt,'ShaderNodeTexNoise',Scale=.35,Detail=8,Roughness=.68); L(pos,no.inputs['Vector']); f=node(nt,'ShaderNodeTexNoise',Scale=2.4,Detail=8,Roughness=.72); L(pos,f.inputs['Vector'])
    mx=nt.nodes.new('ShaderNodeMixRGB'); mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.8; L(ramp(nt,no.outputs[0],[(.3,(.035,.04,.038,1)),(.55,(.1,.108,.1,1)),(.75,(.16,.16,.145,1))]),mx.inputs[1]); L(br.outputs[0],mx.inputs[2]); L(mx.outputs[0],b.inputs['Base Color']); L(ramp(nt,no.outputs[0],[(.4,c(.3)),(.6,c(.75))]),b.inputs['Roughness'])
    a1=nt.nodes.new('ShaderNodeMath'); a1.operation='MULTIPLY_ADD'; L(br.outputs[1],a1.inputs[0]); a1.inputs[1].default_value=-1; L(f.outputs[0],a1.inputs[2]); bp=node(nt,'ShaderNodeBump',Strength=.9,Distance=.22); L(a1.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    cam.ortho_scale=16; r.resolution_x,r.resolution_y=1100,1100; r.image_settings.file_format='PNG'; a=lamp('SUN','k',(-6,14,7),(0,0,0),2.6,(.9,1,.95),.05); aim(a,(0,0,0))
r.filepath=f'renders/{WHAT}.png'; bpy.ops.render.render(write_still=True); print('done',WHAT)

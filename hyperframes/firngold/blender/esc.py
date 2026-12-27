import bpy,math,random,sys
from mathutils import Vector,Quaternion,Matrix,Euler
D='/tmp/claude-0/s/882319485956/scratchpad/web3'; random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.fps=24; C=S.collection
def mat(n,col,r=.5,m=0,em=None,es=0,coat=0,trans=0):
    x=bpy.data.materials.new(n); x.use_nodes=True; b=x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; b.inputs['Coat Weight'].default_value=coat; b.inputs['Transmission Weight'].default_value=trans
    if em: b.inputs['Emission Color'].default_value=(*em,1); b.inputs['Emission Strength'].default_value=es
    return x
def add(o,mt=None,par=None):
    if o.name not in C.objects: C.objects.link(o)
    if mt: o.data.materials.append(mt)
    if par: o.parent=par
    return o
def box(x0,x1,y0,y1,z0,z1,mt,bev=0):
    me=bpy.data.meshes.new('b'); v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]; me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); me.update(); o=add(bpy.data.objects.new('b',me),mt)
    if bev: q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=3
    return o
def arc(cx,cy,r0,r1,z0,z1,a0,a1,mt,n=48):  # pared curva
    v=[];f=[]
    for i in range(n+1):
        a=math.radians(a0+(a1-a0)*i/n); c,s=math.cos(a),math.sin(a)
        v+=[(cx+r0*c,cy+r0*s,z0),(cx+r1*c,cy+r1*s,z0),(cx+r1*c,cy+r1*s,z1),(cx+r0*c,cy+r0*s,z1)]
    for i in range(n):
        k=4*i
        for a,b in((0,1),(1,2),(2,3),(3,0)): f.append((k+a,k+b,k+4+b,k+4+a))
    f+= [(0,1,2,3),(4*n,4*n+3,4*n+2,4*n+1)]
    me=bpy.data.meshes.new('a'); me.from_pydata(v,[],f); me.update(); return add(bpy.data.objects.new('a',me),mt)
stu=mat('estuco',(.62,.47,.36),.7); mac=mat('macetero',(.2,.14,.11),.7); bro=mat('bronce',(.12,.075,.04),.32,.9); luz=mat('luz',(1,1,1),.5,0,(1,.55,.24),7); luzs=mat('luzs',(1,1,1),.5,0,(1,.55,.25),1.5); osc=mat('osc',(.03,.025,.03),.4)
cri=mat('cristal',(.95,.97,1),.0,0,trans=1); cri.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.02
# suelo mojado
def suelo(n,c1,c2,r0,r1,esc,bump):
    x=mat(n,c1,.2); nt=x.node_tree; b=nt.nodes['Principled BSDF']; g=nt.nodes.new('ShaderNodeTexCoord'); k=nt.nodes.new('ShaderNodeTexBrick'); k.offset=.5; k.inputs['Scale'].default_value=esc; k.inputs['Mortar Size'].default_value=.008; k.inputs['Color1'].default_value=(*c1,1); k.inputs['Color2'].default_value=(*c2,1); k.inputs['Mortar'].default_value=(*[v*.35 for v in c1],1)
    no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.55; no.inputs['Detail'].default_value=6; mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.38; mr.inputs[2].default_value=.62; mr.inputs[3].default_value=r0; mr.inputs[4].default_value=r1
    for a in(k,no): nt.links.new(g.outputs['Object'],a.inputs['Vector'])
    nt.links.new(no.outputs[0],mr.inputs[0]); nt.links.new(mr.outputs[0],b.inputs['Roughness']); nt.links.new(k.outputs[0],b.inputs['Base Color'])
    n2=nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=14; nt.links.new(g.outputs['Object'],n2.inputs['Vector']); bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.02; nt.links.new(n2.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],b.inputs['Normal']); return x
sm=suelo('plaza',(.15,.115,.105),(.19,.145,.13),.06,.3,.42,.12); si=suelo('sala',(.2,.13,.085),(.23,.15,.1),.05,.12,.3,.02)
box(-40,10.5,-8,60,-.4,0,sm); box(-7.2,7.2,19.6,38,0,.03,si)
# mar
mar=mat('mar',(.05,.035,.07),.12,0); nt=mar.node_tree; g=nt.nodes.new('ShaderNodeTexCoord'); w=nt.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=.35; w.inputs['Detail'].default_value=9; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.6; nt.links.new(g.outputs['Object'],w.inputs['Vector']); nt.links.new(w.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
box(10.5,3000,-60,3000,-2.2,-2,mar)
for i in range(46):  # ciudad lejana
    x=330+i*16+random.random()*8; h=1.5*random.choice((6,9,12,18,26,34))*random.uniform(.6,1.1); box(x,x+random.uniform(7,14),900,912,-2,h,osc)
for y in range(-6,60,2): box(10.1,10.3,y,y+.2,0,.75,stu,.02)
box(10.02,10.38,-8,60,.75,.9,stu,.03); box(10.02,10.38,-8,60,0,.12,stu,.02)
# edificio art déco
def marco(x0,x1,y,z0,z1,n):  # cristalera
    box(x0,x1,y,y+.02,z0,z1,cri)
    for i in range(n+1): x=x0+(x1-x0)*i/n; box(x-.035,x+.035,y-.06,y+.08,z0,z1,bro)
    for z in(z0,z0+(z1-z0)*.72,z1): box(x0,x1,y-.05,y+.07,z-.04,z+.04,bro)
F=19.5
for s in(-1,1):
    a,b=sorted((s*2.0,s*7.2)); marco(a,b,F,.12,3.7,6); box(a,b,F-.1,F+.3,0,.12,stu)
    a,b=sorted((s*7.2,s*7.7)); box(a,b,F-.25,38,0,4.7,stu,.05)
    a,b=sorted((s*1.75,s*2.15)); box(a,b,F-.75,F+.4,0,6.6,stu,.05)
    for k,(dx,h) in enumerate(((2.35,6.1),(2.75,5.7),(3.15,5.35))): a=s*dx; box(a-.11,a+.11,F-.5,F+.3,3.75,h,stu,.04)
    a,b=sorted((s*2.2,s*7.75)); box(a,b,F-1.0,F+.3,3.72,3.95,stu,.05); box(a,b,F-.95,F-.9,3.68,3.72,luz); box(a,b,F-.3,F+.5,3.95,4.75,stu,.05); box(a,b,F-.42,F-.3,4.35,4.42,luz); box(a,b,F-.5,F+.5,4.75,4.9,stu,.05)
    # alas
    if s>0: continue
    a,b=sorted((s*7.7,s*15)); box(a,b,F+2.5,38,0,4.2,stu,.05); 
    for i in range(4): x=s*(8.6+i*1.6); box(x-.5,x+.5,F+2.44,F+2.5,.5,3.2,luzs)
box(-1.8,1.8,F-1.1,F+.4,3.55,3.8,stu,.05); box(-1.8,1.8,F-1.05,F-.9,3.5,3.55,luz); box(-1.8,1.8,F-.4,F+.4,3.8,5.6,stu,.05); box(-1.3,1.3,F-.5,F+.4,5.6,6.2,stu,.05); box(-.8,.8,F-.55,F+.4,6.2,6.9,stu,.05)
box(-2,2,F,F+.02,2.75,3.5,cri); box(-2,2,F-.06,F+.08,2.72,2.8,bro)
cu=bpy.data.curves.new('t','FONT'); cu.body='FIRNGOLD'; cu.size=.74; cu.extrude=.05; cu.align_x='CENTER'; cu.space_character=1.12
try: cu.font=bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
except Exception as e: print(e)
ro=add(bpy.data.objects.new('t',cu),mat('letra',(.05,.03,.02),.3,.8)); ro.location=(0,F-.5,4.45); ro.rotation_euler=(math.pi/2,0,0); ro.scale=(.8,1,1)
spl=lambda x,y,z,rx,e,col,sz=.6,sp=1.2:(lambda o:(setattr(o,'location',(x,y,z)),setattr(o,'rotation_euler',rx),setattr(o.data,'energy',e),setattr(o.data,'color',col),setattr(o.data,'shadow_soft_size',sz)))(add(bpy.data.objects.new('l',bpy.data.lights.new('l','POINT'))))
spl(0,F-2.2,3.3,(0,0,0),110,(1,.55,.27),.3)
for x in(-5,5): spl(x,F-1.6,.4,(0,0,0),70,(1,.5,.22),.2)
# puertas correderas
puer=[]
for s in(-1,1):
    e=add(bpy.data.objects.new('p',None)); a,b=sorted((0,s*1.75)); parts=[box(a,b,F+.1,F+.12,.05,2.72,cri),box(s*.0+(0 if s>0 else -.05),(.05 if s>0 else 0),F+.06,F+.16,.05,2.72,bro),box(s*1.75-.03,s*1.75+.03,F+.06,F+.16,.05,2.72,bro)]
    for q in parts: q.parent=e
    puer.append((e,s))
# interior
box(-7.2,7.2,37.8,38,0,4.7,mat('fondo',(.16,.1,.065),.6)); box(-7.2,7.2,F+.3,38,4.4,4.7,mat('techo',(.2,.135,.09),.8))
for r in(1.3,2.4,3.5):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.045,major_segments=96,minor_segments=10,location=(0,29,4.0-.12*(3.5-r))); bpy.context.object.data.materials.append(mat('aro%s'%r,(1,1,1),.5,0,(1,.66,.36),13))
for s in(-1,1): box(s*6.6-.05,s*6.6+.05,21,37,4.33,4.38,luzs); 
for y in range(22,37,3):
    for s in(-1,1): box(s*7.15-.02,s*7.15+.02,y,y+1.7,.6,3.6,luzs)
for i in range(7): x=-6+i*2; box(x-.6,x+.6,37.72,37.8,.5,3.7,mat('v%d'%i,(1,1,1),.4,0,(1,.36,.2),.75)); 
al=add(bpy.data.objects.new('al',bpy.data.lights.new('al','AREA'))); al.data.shape='RECTANGLE'; al.data.size=11; al.data.size_y=14; al.data.energy=230; al.data.color=(1,.74,.5); al.location=(0,28.5,4.25)
# coche
bpy.ops.import_scene.gltf(filepath=D+'/a/car.glb')
root=bpy.data.objects['BodyUnderside']
M=bpy.data.materials
def paint(n,col,r,m):
    x=mat(n,col,r,m,coat=1); x.node_tree.nodes['Principled BSDF'].inputs['Coat Roughness'].default_value=.03; return x
PP={'granate':(paint('g1',(.16,.006,.028),.28,.65),paint('g2',(.045,.004,.012),.3,.6)),'perla':(paint('w1',(.72,.68,.62),.3,.35),paint('w2',(.1,.09,.085),.35,.6)),'grafito':(paint('k1',(.035,.036,.042),.28,.8),paint('k2',(.012,.012,.014),.35,.6)),'cobre':(paint('c1',(.36,.13,.05),.28,.8),paint('c2',(.03,.02,.018),.35,.6)),'azul':(paint('b1',(.02,.05,.13),.28,.75),paint('b2',(.012,.014,.02),.35,.6))}
fam=[root]+list(root.children_recursive)
for n in('InteriorSteeringEmblem',): bpy.data.objects[n].hide_render=True
def fx(n,**k):
    b=next(q for q in M[n].node_tree.nodes if q.type=='BSDF_PRINCIPLED')
    for a,v in k.items():
        i=b.inputs[a.replace('_',' ')]
        for l in list(i.links): M[n].node_tree.links.remove(l)
        i.default_value=v
    return b
fx('Tireside',Base_Color=(.02,.02,.02,1),Normal=(0,0,0),Roughness=.7); fx('Brakelight',Emission_Color=(1,.03,.02,1),Emission_Strength=14); fx('Headlight',Emission_Strength=6)
b=M['License'].node_tree; t=next(q for q in b.nodes if q.type=='TEX_IMAGE'); t.image=bpy.data.images.load(D+'/placa.png')
gl=M['Glass']; gb=fx('Glass',Base_Color=(.35,.33,.36,1),Roughness=.0); gb.inputs['Transmission Weight'].default_value=1; gb.inputs['IOR'].default_value=1.05
def pinta(objs,k):
    for o in objs:
        if o.type!='MESH': continue
        for s in o.material_slots:
            n=s.material.name if s.material else ''
            if n.startswith('Paint 1'): s.link='OBJECT'; s.material=PP[k][0]
            elif n.startswith('Paint 2'): s.link='OBJECT'; s.material=PP[k][1]
def copia(k,x,y,rot):
    mp={}
    for o in fam: c=o.copy(); C.objects.link(c); mp[o]=c
    for o,c in mp.items():
        if o.parent in mp: c.parent=mp[o.parent]; c.matrix_parent_inverse=o.matrix_parent_inverse
    e=add(bpy.data.objects.new('car_'+k,None)); mp[root].parent=e; e.location=(x,y,.03); e.rotation_euler=(0,0,math.radians(rot)); pinta(mp.values(),k); return e
for k,x,y,r in(('grafito',-3.9,26.4,38),('perla',3.9,26.4,-38),('azul',-4.3,30.6,40),('cobre',4.3,30.6,-40),('perla',-4.4,34.6,42),('grafito',4.4,34.6,-42)): copia(k,x,y,r)
CAR=add(bpy.data.objects.new('CAR',None)); root.parent=CAR; pinta(fam,'granate'); CAR.location=(2.55,8.2,0); CAR.rotation_euler=(0,0,math.radians(180+24))
# plantas y palmeras
def ph(n):
    old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{D}/ph/{n}/{n}.gltf'); return [o for o in bpy.data.objects if o not in old]
def planta(n,pos,sc):
    for (x,y,z),s in zip(pos,sc):
        for o in base[n]:
            c=o.copy(); C.objects.link(c); c.hide_render=False; c.parent=None; c.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(random.random()*6.3,4,'Z')@Matrix.Scale(s,4)@o.matrix_world
base={}
for n in('fern_02','shrub_04','pachira_aquatica_01'):
    base[n]=[o for o in ph(n) if o.type=='MESH']; bpy.context.view_layer.update(); zz=[(o.matrix_world@Vector(c)) for o in base[n] for c in o.bound_box]; print(n,len(base[n]),'h',round(max(v.z for v in zz),2),'w',round(max(v.x for v in zz)-min(v.x for v in zz),2),sum(len(o.data.polygons) for o in base[n]))
    if n=='pachira_aquatica_01':
        g={}
        for o in base[n]: g.setdefault(round(o.matrix_world.translation.x,1),[]).append(o)
        for k,v in g.items(): print('  g',k,[(q.name,round(max((q.matrix_world@Vector(c)).z for c in q.bound_box),2),round(min((q.matrix_world@Vector(c)).x for c in q.bound_box),2),round(max((q.matrix_world@Vector(c)).x for c in q.bound_box),2)) for q in v])
        todos=base[n]; al_=max(todos,key=lambda q:max((q.matrix_world@Vector(c)).z for c in q.bound_box)); cx=sum((al_.matrix_world@Vector(c)).x for c in al_.bound_box)/8; cy=sum((al_.matrix_world@Vector(c)).y for c in al_.bound_box)/8
        for o in todos: o.hide_render=True
        base[n]=[o for o in todos if abs(sum((o.matrix_world@Vector(c)).x for c in o.bound_box)/8-cx)<.45]
        for o in base[n]: o.matrix_world=Matrix.Translation((-cx,-cy,0))@o.matrix_world
        bpy.context.view_layer.update()
    for o in base[n]: o.hide_render=True
def visible():
    for n in base:
        for o in base[n]: pass
hoja=mat('hoja',(.035,.075,.025),.5); tronco=mat('tronco',(.13,.085,.06),.9)
def palma_mesh():
    v=[];f=[]
    for q in range(26):
        az=q*2.399; up=math.radians(62-q*4.1); L=random.uniform(2.1,2.7); p=Vector((0,0,0)); d=Vector((math.cos(az)*math.cos(up),math.sin(az)*math.cos(up),math.sin(up))); sd=Vector((-math.sin(az),math.cos(az),0)); N=30; seg=L/N
        for i in range(N):
            p=p+d*seg; d=(d+Vector((0,0,-.052-.0012*i))).normalized(); l=.75*math.sin(math.pi*min(1,(i+2)/N*.94))**.6*(1-.35*i/N)
            for s in(-1,1):
                tip=p+(sd*s*.8+d*.75+Vector((0,0,-.32)))*l; w=d*.028; k=len(v); mid=(p+tip)/2+Vector((0,0,.05)); v+= [p-w,p+w,mid+w*1.3,mid-w*1.3,tip]; f+=[(k,k+1,k+2,k+3),(k+3,k+2,k+4)]
            k=len(v); u=Vector((0,0,.014)); v+=[p-d*seg-u,p-u,p+u,p-d*seg+u]; f.append((k,k+1,k+2,k+3))
    me=bpy.data.meshes.new('pal'); me.from_pydata(v,[],f); me.update(); return me
pm=[palma_mesh() for _ in range(3)]
for m_ in pm: m_.materials.append(hoja)
def palmera(x,y,h,i):
    cv=bpy.data.curves.new('tr','CURVE'); cv.dimensions='3D'; cv.bevel_depth=.13; cv.bevel_resolution=5; sp=cv.splines.new('BEZIER'); sp.bezier_points.add(2); lx=random.uniform(-.5,.5)
    for bp,(a,b,c,r) in zip(sp.bezier_points,((x,y,-.1,1.35),(x+lx*.3,y,h*.5,.95),(x+lx,y,h,.8))): bp.co=(a,b,c); bp.radius=r; bp.handle_left_type=bp.handle_right_type='AUTO'
    add(bpy.data.objects.new('tr',cv),tronco); o=add(bpy.data.objects.new('co',pm[i%3])); o.location=(x+lx,y,h); o.rotation_euler=(0,0,random.random()*6); o.scale=(1.15,)*3
for i,(x,y,h) in enumerate(((-6.6,13.5,6.4),(-8.8,17,7.6),(8.6,16.2,6.6),(9.3,21.5,7.8),(-4.9,8.2,5.2),(9.2,11.6,5.0),(-11,24,9),(11.5,40,9),(-3.5,41,9.5),(4,42,9))): palmera(x,y,h,i)
box(-9.5,-4.1,6.5,15.4,0,.5,mac,.06); box(8.0,9.9,10,20,0,.45,mac,.06)
P=[];Q=[]
for i in range(26): P.append((random.uniform(-9,-4.5),random.uniform(6.9,15),.45)); Q.append(random.uniform(.9,1.5))
planta('fern_02',P[:13],[q*1.0 for q in Q[:13]]); planta('fern_02',P[13:18],[1.5]*5); planta('shrub_04',P[18:],[1.8]*8)
P=[(random.uniform(8.3,9.6),random.uniform(10.3,19.6),.4) for _ in range(12)]; planta('fern_02',P[:7],[1]*7); planta('shrub_04',P[7:],[1]*5)
for s in(-1,1): planta('pachira_aquatica_01',[(s*2.75,F-.95,0)],[1.0]); box(s*2.75-.3,s*2.75+.3,F-1.25,F-.65,0,.5,osc,.03)
# edificio vecino a la izquierda
box(-24,-10,7,30,0,13,stu,.08)
for z in range(4):
    box(-10,-8.9,8,29,2.9+z*2.9,3.1+z*2.9,stu,.05)
    for y in range(9,29,3): box(-10.02,-9.97,y,y+1.7,.6+z*2.9,2.5+z*2.9,luzs if random.random()<.45 else osc)
# cielo
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; nt=W.node_tree; bg=nt.nodes['Background']; e=nt.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(D+'/sky/s.hdr'); mp=nt.nodes.new('ShaderNodeMapping'); tc=nt.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value=(0,0,math.radians(float(sys.argv[sys.argv.index('--rot')+1]) if '--rot' in sys.argv else 0))
nt.links.new(tc.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],e.inputs[0])
sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'],sx.inputs[0]); cr=nt.nodes.new('ShaderNodeValToRGB'); el=cr.color_ramp.elements
el[0].position=0; el[0].color=(1.0,.34,.1,1); el[1].position=1; el[1].color=(.05,.035,.12,1)
for q,c in((.07,(.92,.25,.16,1)),(.2,(.5,.14,.26,1)),(.45,(.16,.075,.22,1))): k=el.new(q); k.color=c
nt.links.new(sx.outputs[2],cr.inputs[0]); bw=nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(e.outputs[0],bw.inputs[0]); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.12; mr.inputs[2].default_value=.75; mr.inputs[3].default_value=.5; mr.inputs[4].default_value=1.55; nt.links.new(bw.outputs[0],mr.inputs[0])
hu=nt.nodes.new('ShaderNodeVectorMath'); hu.operation='SCALE'; nt.links.new(cr.outputs[0],hu.inputs[0]); nt.links.new(mr.outputs[0],hu.inputs['Scale']); 
ad=nt.nodes.new('ShaderNodeMath'); ad.inputs[1].default_value=.1; nt.links.new(sx.outputs[2],ad.inputs[0])
dv=nt.nodes.new('ShaderNodeCombineXYZ')
for i_ in(0,1): q=nt.nodes.new('ShaderNodeMath'); q.operation='DIVIDE'; nt.links.new(sx.outputs[i_],q.inputs[0]); nt.links.new(ad.outputs[0],q.inputs[1]); nt.links.new(q.outputs[0],dv.inputs[i_])
no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=.85; no.inputs['Detail'].default_value=8; no.inputs['Roughness'].default_value=.56; no.inputs['Distortion'].default_value=.4; nt.links.new(dv.outputs[0],no.inputs['Vector'])
nm=nt.nodes.new('ShaderNodeMapRange'); nm.interpolation_type='SMOOTHSTEP'; nm.inputs[1].default_value=.52; nm.inputs[2].default_value=.72; nm.inputs[4].default_value=.8; nt.links.new(no.outputs[0],nm.inputs[0])
cm=nt.nodes.new('ShaderNodeMix'); cm.data_type='RGBA'; cm.inputs[7].default_value=(1.05,.3,.17,1); nt.links.new(nm.outputs[0],cm.inputs[0]); nt.links.new(hu.outputs[0],cm.inputs[6]); nt.links.new(cm.outputs[2],bg.inputs[0]); bg.inputs[1].default_value=1.05
az=math.radians(66); bpy.ops.mesh.primitive_uv_sphere_add(radius=62,location=(2500*math.cos(az),2500*math.sin(az),95),segments=48,ring_count=24); bpy.context.object.data.materials.append(mat('sol',(1,1,1),.5,0,(1,.34,.07),7)); bpy.context.object.visible_shadow=False
so=add(bpy.data.objects.new('so',bpy.data.lights.new('so','SUN'))); so.data.energy=1.6; so.data.angle=.06; so.data.color=(1,.42,.16); so.rotation_euler=Vector((math.cos(az),math.sin(az),.12)).to_track_quat('Z','Y').to_euler()
# relleno calido del coche y ruedas rectas
rl=add(bpy.data.objects.new('relleno',bpy.data.lights.new('relleno','AREA'))); rl.data.size=5; rl.data.energy=190; rl.data.color=(1,.6,.36); rl.location=(-3.6,2.5,4.2); rl.rotation_euler=(Vector((2.2,8,.6))-rl.location).to_track_quat('-Z','Y').to_euler(); rl.visible_glossy=False
for n in('WheelFrontL','WheelFrontR'):
    for o in bpy.data.objects:
        if o.name.split('.')[0]==n: print(n,o.rotation_mode,[round(math.degrees(v)) for v in o.matrix_basis.to_euler()]); o.rotation_mode='XYZ'; o.rotation_euler=(0,0,0) if n.endswith('L') else (0,0,0)
print('PUERTA',[(o.name,o.parent.name) for o in fam if o.name.startswith('BodyDoorL')][:4])
# persona
with bpy.data.libraries.load(D+'/andar.blend') as (a,b): b.objects=[n for n in a.objects if n.startswith('Human')]; b.actions=['andar']
for o in b.objects: C.objects.link(o)
bpy.ops.wm.save_as_mainfile(filepath=D+'/esc.blend'); print('OK')

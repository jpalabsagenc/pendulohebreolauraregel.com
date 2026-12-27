import bpy,math,random,sys,json
from mathutils import Vector,Matrix
D='/tmp/claude-0/s/882319485956/scratchpad/web3'; A=json.loads(sys.argv[-1]); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection
def mat(n,col,r=.5,m=0,em=None,es=0,coat=0,alpha=1,trans=0):
    x=bpy.data.materials.new(n); x.use_nodes=True; b=x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; b.inputs['Coat Weight'].default_value=coat; b.inputs['Transmission Weight'].default_value=trans
    if em: b.inputs['Emission Color'].default_value=(*em,1); b.inputs['Emission Strength'].default_value=es
    return x
def add(o,mt=None):
    if o.name not in C.objects: C.objects.link(o)
    if mt: o.data.materials.append(mt)
    return o
def box(x0,x1,y0,y1,z0,z1,mt,bev=0,seg=3):
    me=bpy.data.meshes.new('b'); v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]; me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]); me.update(); o=add(bpy.data.objects.new('b',me),mt)
    if bev: q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=seg
    for p in me.polygons: p.use_smooth=False
    return o
def tubo(ps,r,mt,cyc=False,res=6,smooth=False):
    cv=bpy.data.curves.new('t','CURVE'); cv.dimensions='3D'; cv.bevel_depth=r; cv.bevel_resolution=res; cv.use_fill_caps=True
    sp=cv.splines.new('BEZIER' if smooth else 'POLY'); (sp.bezier_points if smooth else sp.points).add(len(ps)-1); sp.use_cyclic_u=cyc
    for i,p in enumerate(ps):
        if smooth: b=sp.bezier_points[i]; b.co=p; b.handle_left_type=b.handle_right_type='AUTO'
        else: sp.points[i].co=(*p,1)
    return add(bpy.data.objects.new('t',cv),mt)
def cil(x,y,z,r,h,mt,rot=(0,0,0),bev=.002,v=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z),rotation=rot,vertices=v); o=bpy.context.object; o.data.materials.append(mt); q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=3; bpy.ops.object.shade_auto_smooth() if hasattr(bpy.ops.object,'shade_auto_smooth') and False else None; return o
def poly(ps,y0,y1,mt,bev=.004,plano='xz'):
    n=len(ps); P=(lambda a,b,c:(a,c,b)) if plano=='xz' else (lambda a,b,c:(a,b,c))
    v=[P(a,b,y0) for a,b in ps]+[P(a,b,y1) for a,b in ps]; f=[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    me=bpy.data.meshes.new('p'); me.from_pydata(v,[],f); me.update(); o=add(bpy.data.objects.new('p',me),mt)
    bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    q=o.modifiers.new('b','BEVEL'); q.width=bev; q.segments=3; return o
def area(loc,tgt,sx,sy,e,col):
    o=add(bpy.data.objects.new('a',bpy.data.lights.new('a','AREA'))); o.data.shape='RECTANGLE'; o.data.size=sx; o.data.size_y=sy; o.data.energy=e; o.data.color=col; o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def madera(n,c1,c2,esc,r,coat=0,rot=0):
    x=mat(n,c1,r,coat=coat); nt=x.node_tree; b=nt.nodes['Principled BSDF']; g=nt.nodes.new('ShaderNodeTexCoord'); m=nt.nodes.new('ShaderNodeMapping'); m.inputs['Scale'].default_value=esc; no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=3; no.inputs['Detail'].default_value=10; no.inputs['Roughness'].default_value=.65; no.inputs['Distortion'].default_value=.6; cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.32; cr.color_ramp.elements[0].color=(*c1,1); cr.color_ramp.elements[1].position=.7; cr.color_ramp.elements[1].color=(*c2,1); bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.15; bu.inputs['Distance'].default_value=.002
    for a,c in((g.outputs['Object'],m.inputs[0]),(m.outputs[0],no.inputs['Vector']),(no.outputs[0],cr.inputs[0]),(cr.outputs[0],b.inputs['Base Color']),(no.outputs[0],bu.inputs['Height']),(bu.outputs[0],b.inputs['Normal'])): nt.links.new(a,c)
    return x
NAR=(1,.17,.03); MOR=(.4,.05,1); neg=mat('neg',(.012,.012,.014),.42); neg2=mat('neg2',(.02,.02,.023),.6); met=mat('met',(.09,.09,.1),.34,.85); goma=mat('goma',(.01,.01,.011),.85)
ln=mat('ln',(0,0,0),.6,0,(1,.05,.002),1.1); lm=mat('lm',(0,0,0),.6,0,(.24,.01,1),1.3); lnn=mat('lnn',(0,0,0),.6,0,(1,.06,.003),1.35)
mesa=madera('mesa',(.02,.0125,.011),(.062,.036,.028),(.8,11,11),.3,.25); pal=madera('pal',(.035,.018,.012),(.1,.05,.03),(9,9,.7),.5); est=madera('est',(.08,.04,.022),(.17,.085,.045),(.9,9,9),.45)
# x ancho; y fondo; z alto. mesa z=0 ; pared y=.62
par=mat('par',(.028,.022,.034),.8); W=.66
box(-2,.55,W,W+.05,-1.5,2.5,par); box(.55,2,W,W+.05,-1.5,.45,par)
x=-.73
while x<-.235: box(x,x+.017,W-.022,W,-1.2,2.4,pal,.002); x+=.0262
# ventana
box(.475,.505,W-.09,W+.12,-.2,2.5,neg,.004); box(.5,2,W-.05,W+.12,.4,.44,neg,.004)
ci=bpy.data.materials.new('ci'); ci.use_nodes=True; nt=ci.node_tree; nt.nodes.clear(); ou=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); em.inputs[1].default_value=.62; g=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=.3; mr.inputs[2].default_value=2.4; cr=nt.nodes.new('ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].color=(1,.3,.08,1); e[1].color=(.2,.08,.26,1); k=e.new(.35); k.color=(.95,.26,.17,1); k=e.new(.65); k.color=(.6,.15,.28,1)
no=nt.nodes.new('ShaderNodeTexNoise'); mm=nt.nodes.new('ShaderNodeMapping'); mm.inputs['Scale'].default_value=(1.2,1,5); no.inputs['Scale'].default_value=1.6; no.inputs['Detail'].default_value=7; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.inputs[7].default_value=(.32,.1,.2,1); n2=nt.nodes.new('ShaderNodeMapRange'); n2.inputs[1].default_value=.5; n2.inputs[2].default_value=.68
for a,c in((g.outputs['Object'],sx.inputs[0]),(sx.outputs[2],mr.inputs[0]),(mr.outputs[0],cr.inputs[0]),(g.outputs['Object'],mm.inputs[0]),(mm.outputs[0],no.inputs['Vector']),(no.outputs[0],n2.inputs[0]),(n2.outputs[0],mx.inputs[0]),(cr.outputs[0],mx.inputs[6]),(mx.outputs[2],em.inputs[0]),(em.outputs[0],ou.inputs[0])): nt.links.new(a,c)
box(.2,4,3.0,3.02,-.5,3.2,ci)
hj=mat('hj',(.012,.012,.014),.7)
def palma(cx,cy,cz,s):
    v=[];f=[]
    for q in range(22):
        az=q*2.399; up=math.radians(60-q*4.6); p=Vector((cx,cy,cz)); d=Vector((math.cos(az)*math.cos(up),math.sin(az)*math.cos(up)*.6,math.sin(up))).normalized(); sd=Vector((-math.sin(az),math.cos(az)*.6,0)).normalized(); N=26
        for i in range(N):
            p=p+d*s/N; d=(d+Vector((0,0,-.06-.0015*i))).normalized(); l=.3*s*math.sin(math.pi*min(1,(i+2)/N*.94))**.6
            for si in(-1,1): tip=p+(sd*si*.8+d*.75+Vector((0,0,-.35)))*l; w=d*.011*s; k=len(v); v+=[p-w,p+w,tip]; f.append((k,k+1,k+2))
            k=len(v); u=Vector((0,0,.006*s)); v+=[p-d*s/N-u,p-u,p+u,p-d*s/N+u]; f.append((k,k+1,k+2,k+3))
    me=bpy.data.meshes.new('pl'); me.from_pydata(v,[],f); add(bpy.data.objects.new('pl',me),hj); tubo([(cx,cy,cz),(cx+.04*s,cy,cz-2.5)],.035*s,hj)
palma(1.30,2.4,1.62,.62); palma(1.12,2.2,1.16,.5); palma(1.45,2.6,1.2,.5)
# neones triangulares en la pared
y=W-.035; T=[(-.105,1.56),(.055,1.63),(-.02,1.385),(.27,1.545),(.318,1.335),(-.115,1.205),(.075,1.18),(.165,1.345)]
def seg(a,b,mt=lnn): tubo([(a[0],y,a[1]),(b[0],y,b[1])],.0036,mt); tubo([(a[0],y+.013,a[1]),(b[0],y+.013,b[1])],.0072,neg)
P={'a':(-.14,1.66),'b':(.1,1.66),'c':(-.015,1.355),'d':(.262,1.51),'e':(.325,1.268),'f':(-.12,1.128),'g':(.085,1.09),'h':(.165,1.31),'i':(.33,1.62)}
for a,b in('ac','bc','cf','fg','ch','he','ed'): seg(P[a],P[b])
fino=mat('fino',(0,0,0),.5,0,(1,.05,.002),.4)
for a,b in('cg','gh','bd','di','hd'): seg(P[a],P[b],fino)
# estantería izquierda
for z in(1.13,.79): box(-1.2,-.355 if z<1 else -.375,W-.25,W,z,z+.024,est,.003); box(-1.2,-.36,W-.245,W-.237,z-.004,z,ln)
# maceta y planta
def ph(n,loc,s,rot=0,filt=None):
    old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{D}/ph/{n}/{n}.gltf'); nw=[o for o in bpy.data.objects if o not in old and o.type=='MESH']; bpy.context.view_layer.update()
    if filt: 
        for o in nw:
            if not o.name.endswith(filt): o.hide_render=True
        nw=[o for o in nw if o.name.endswith(filt)]
    vs=[o.matrix_world@Vector(c) for o in nw for c in o.bound_box]; cx=(min(v.x for v in vs)+max(v.x for v in vs))/2; cy=(min(v.y for v in vs)+max(v.y for v in vs))/2; z0=min(v.z for v in vs); print(n,'alto',max(v.z for v in vs)-z0)
    for o in nw: o.matrix_world=Matrix.Translation(loc)@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4)@Matrix.Translation((-cx,-cy,-z0))@o.matrix_world
    return nw
verde=mat('verde',(.05,.13,.03),.42); verde.node_tree.nodes['Principled BSDF'].inputs['Subsurface Weight'].default_value=.12
def hoja(p,d,s):
    d=d.normalized(); n=Vector((random.uniform(-.35,.35),-1,random.uniform(-.1,.5))).normalized(); r=d.cross(n).normalized(); n=r.cross(d)
    pr=[(0,0,0),(.32,-.08,-.03),(.5,.15,-.06),(.46,.45,-.05),(.25,.8,-.02),(0,1.15,-.12)]; v=[p]; M_=[p+d*a*s+n*b*s for a,b in((.0,.0),(.15,.03),(.45,.05),(.8,.02),(1.15,-.12))]
    R_=[p+(r*x+d*y_+n*z)*s for x,y_,z in pr[1:5]]; L_=[p+(-r*x+d*y_+n*z)*s for x,y_,z in pr[1:5]]; tip=p+(d*1.15-n*.12)*s
    v=[p,M_[1],M_[2],M_[3]]+R_+L_+[tip]; f=[(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,12),(0,1,9,8),(1,2,10,9),(2,3,11,10),(3,12,11)]; return v,f
V=[];F=[]
def pon(p,d,s):
    v,f=hoja(p,d,s); k=len(V); V.extend(v); F.extend([tuple(i+k for i in q) for q in f])
box(-.60,-.47,W-.21,W-.08,1.154,1.26,neg,.012)
tallo=mat('tallo',(.05,.07,.02),.6)
for i in range(70): pon(Vector((random.gauss(-.52,.075),W-.15+random.gauss(0,.04),random.uniform(1.25,1.36))),Vector((random.uniform(-1,1),random.uniform(-.7,.1),random.uniform(-.5,.5))),random.uniform(.03,.05))
for j in range(8):
    x0=-.50+j*.022; L=(.2,.33,.5,.62,.55,.7,.42,.26)[j]; ps=[Vector((x0-.02,W-.17,1.27)),Vector((x0+.02,W-.27-.004*j,1.25))]; n=int(L/.045); X=x0+.035
    for i in range(1,n+1): X+=random.uniform(-.008,.013); ps.append(Vector((X,W-.285+random.uniform(-.008,.008),1.25-i*.045)))
    tubo([tuple(p) for p in ps],.0014,tallo,smooth=True,res=2)
    for i,p in enumerate(ps[1:]):
        for sg in(-1,1): pon(p,Vector((sg*random.uniform(.4,1),-.25,-random.uniform(.4,1))),random.uniform(.026,.042))
me=bpy.data.meshes.new('hiedra'); me.from_pydata([tuple(v) for v in V],[],F); o=add(bpy.data.objects.new('hiedra',me),verde)
for p in me.polygons: p.use_smooth=True
sd=o.modifiers.new('s','SUBSURF'); sd.levels=sd.render_levels=1
# lámpara de jaula y libros
lx,ly=-.445,W-.14; lz=.814; cil(lx,ly,lz+.006,.05,.012,neg); cil(lx,ly,lz+.176,.036,.008,neg); cil(lx,ly,lz+.08,.017,.1,mat('bomb',(1,1,1),.5,0,(1,.42,.12),4),bev=.006)
for i in range(16): a=i*math.pi/8; tubo([(lx+r*math.cos(a),ly+r*math.sin(a),lz+z) for r,z in((.048,.01),(.062,.05),(.063,.11),(.05,.155),(.036,.176))],.002,neg,smooth=True,res=2)
pl=add(bpy.data.objects.new('pl2',bpy.data.lights.new('pl2','POINT'))); pl.location=(lx,ly-.05,lz+.09); pl.data.energy=1.6; pl.data.color=(1,.48,.17); pl.data.shadow_soft_size=.02
for i,(w,h,c) in enumerate(((.19,.022,(.03,.012,.014)),(.17,.018,(.012,.014,.03)),(.18,.024,(.02,.02,.02)))): z=.814+sum((.022,.018,.024)[:i]); box(-.73,-.73+w+.02,W-.2,W-.06,z,z+h,mat('lib%d'%i,c,.6),.002)
# torre PC
X0,X1,Y0,Y1,Z0,Z1=.215,.555,.30,.62,.02,1.085
box(X0-.01,X1+.01,Y0-.01,Y1,.68,.70,neg); box(X0,X1,Y1-.02,Y1,.7,1.085,neg2); box(X0,X1,Y0,Y1,1.075,1.09,neg,.003); box(X0,X0+.008,Y0,Y1,.7,1.085,neg); box(X1-.008,X1,Y0,Y1,.7,1.085,neg); box(.425,.433,Y0,Y0+.02,.7,1.085,neg)
box(X0+.02,.42,Y1-.05,Y1-.03,.72,1.06,mat('placab',(.02,.02,.028),.4,.4)); box(X0+.03,.42,.34,.56,.765,.80,neg2,.004); box(X0+.05,.40,.338,.34,.778,.784,lm)
for i in range(4): x=.355+i*.0115; box(x,x+.0075,.46,.57,.885,.985,neg); box(x+.001,x+.0065,.455,.46,.925,.985,ln)
cil(.30,.50,.95,.034,.03,neg2,(math.pi/2,0,0)); bpy.ops.mesh.primitive_torus_add(major_radius=.031,minor_radius=.0025,location=(.30,.483,.95),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(lm)
il=add(bpy.data.objects.new('il',bpy.data.lights.new('il','POINT'))); il.location=(.32,.36,1.03); il.data.energy=.9; il.data.color=(.75,.2,.8); il.data.shadow_soft_size=.05; il.visible_camera=False; il.visible_transmission=False; il.visible_glossy=False
box(X0+.006,.43,Y0,Y0+.004,.702,1.074,mat('vid',(.8,.75,.85),.02,trans=1))
box(.433,X1-.008,Y0+.02,Y0+.03,.7,1.075,neg2)
for i in range(3):
    z=1.012-i*.121; r=.05; cx=.492
    for rr,mt in((r,lm if i!=1 else mat('lp',(0,0,0),.5,0,(1,.06,.25),1.8)),(r*.52,ln)): bpy.ops.mesh.primitive_torus_add(major_radius=rr,minor_radius=.0032 if rr==r else .0018,location=(cx,Y0+.012,z),rotation=(math.pi/2,0,0),major_segments=72); bpy.context.object.data.materials.append(mt)
    cil(cx,Y0+.014,z,.017,.012,neg,(math.pi/2,0,0))
    asp=mat('asp%d'%i,(.12,.08,.16),.35,0,(.5,.1,.6),.5)
    for k in range(9):
        a=k*2*math.pi/9; pts=[(cx+q*math.cos(a+b),z+q*math.sin(a+b)) for q,b in((.017,0),(.03,.12),(.046,.38),(.046,.78),(.03,.5),(.017,.38))]; poly(pts,Y0+.014,Y0+.017,asp,.0005)
# mesa
box(-1.4,1.4,-.62,.64,-.045,0,mesa,.004); box(-1.4,1.4,-.6,-.58,-.5,-.045,neg)
# monitor: panel frontal y=.12 ; pantalla 16:9
MW,MH,MZ=.93,.523,.187; mx0=-MW/2; zf=.10
box(mx0-.012,MW/2+.012,zf,zf+.03,MZ-.03,MZ+MH+.012,neg,.004); box(mx0-.0125,MW/2+.0125,zf-.003,zf+.004,MZ-.03,MZ-.007,mat('chin',(.03,.03,.034),.3,.6),.002)
pant=box(mx0,MW/2,zf-.0015,zf-.0005,MZ,MZ+MH,mat('pant',(0,0,0),.25,0,A.get('pc',(.62,.26,.2)),A.get('pe',0))); 
im=bpy.data.materials['pant'].node_tree; b=im.nodes['Principled BSDF']; tx=im.nodes.new('ShaderNodeTexImage'); tx.image=bpy.data.images.load(D+'/pg/0090.jpg'); gg=im.nodes.new('ShaderNodeTexCoord'); mpp=im.nodes.new('ShaderNodeMapping'); mpp.vector_type='TEXTURE'
sxx=im.nodes.new('ShaderNodeSeparateXYZ'); cxx=im.nodes.new('ShaderNodeCombineXYZ'); im.links.new(gg.outputs['Generated'],sxx.inputs[0]); im.links.new(sxx.outputs[0],cxx.inputs[0]); im.links.new(sxx.outputs[2],cxx.inputs[1]); im.links.new(cxx.outputs[0],tx.inputs[0]); im.links.new(tx.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.9
for s,mt in((-1,ln),(1,lm)): tubo([(s*(MW/2+.004),zf-.005,MZ-.0125),(s*(MW/2-.055),zf-.005,MZ-.0125),(s*(MW/2-.075),zf-.005,MZ-.022),(s*(MW/2-.1),zf-.005,MZ-.022)],.0014,mt)
poly([(-.05,.012),(.05,.012),(.042,.17),(-.042,.17)],zf+.035,zf+.075,met,.006); poly([(-.036,.02),(.036,.02),(.03,.17),(-.03,.17)],zf+.026,zf+.04,neg2,.005); poly([(-.016,.10),(.016,.10),(.013,.165),(-.013,.165)],zf+.02,zf+.03,goma,.004)
poly([(-.215,-.035),(-.185,-.075),(.185,-.075),(.215,-.035),(.16,.14),(-.16,.14)],.004,.018,met,.004,'xy'); tubo([(-.183,-.078,.006),(0,-.078,.006)],.0022,ln); tubo([(0,-.078,.006),(.183,-.078,.006)],.0022,lm)
# teclado
kx0,kx1,ky0,ky1=-.238,.214,-.325,-.17
box(kx0,kx1,ky0,ky1,.003,.018,neg,.005); base_=box(kx0+.008,kx1-.008,ky0+.008,ky1-.008,.0181,.0186,neg)
gx=bpy.data.materials.new('luzt'); gx.use_nodes=True; nt=gx.node_tree; b=nt.nodes['Principled BSDF']; g=nt.nodes.new('ShaderNodeTexCoord'); s_=nt.nodes.new('ShaderNodeSeparateXYZ'); c_=nt.nodes.new('ShaderNodeValToRGB'); c_.color_ramp.elements[0].position=.3; c_.color_ramp.elements[0].color=(*NAR,1); c_.color_ramp.elements[1].position=.72; c_.color_ramp.elements[1].color=(*MOR,1); nt.links.new(g.outputs['Generated'],s_.inputs[0]); nt.links.new(s_.outputs[0],c_.inputs[0]); nt.links.new(c_.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.5; base_.data.materials[0]=gx
tec=mat('tec',(.022,.02,.024),.5); U=(kx1-kx0-.02)/16; FI=(ky1-ky0-.02)/5; cu=mat('leyenda',(1,1,1),.5,0,(1,.4,.35),.5)
rows=[[1]*13+[2,1],[1.5]+[1]*12+[1.5,1],[1.75]+[1]*11+[2.25,1],[2.25]+[1]*10+[1.75,1,1],[1.25,1.25,1.25,6.25,1,1,1,1,1]]
for r,rw in enumerate(rows):
    x=kx0+.01; tot=sum(rw); es=(kx1-kx0-.02)/tot; yy=ky1-.01-r*FI
    for w in rw:
        a,b=x+.0017,x+w*es-.0017; c0,c1=yy-FI+.0017,yy-.0017; d=.0022
        me=bpy.data.meshes.new('k'); me.from_pydata([(a,c0,.02),(b,c0,.02),(b,c1,.02),(a,c1,.02),(a+d,c0+d,.0305),(b-d,c0+d,.0305),(b-d,c1-d*.6,.032),(a+d,c1-d*.6,.032)],[],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)]); o=add(bpy.data.objects.new('k',me),tec); q=o.modifiers.new('b','BEVEL'); q.width=.0011; q.segments=2
        if w<2: box((a+b)/2-.002,(a+b)/2+.002,(c0+c1)/2+.0015,(c0+c1)/2+.0055,.0322,.0325,cu)
        x+=w*es
tubo([(kx0+.004,ky0-.001,.007),(0,ky0-.001,.007)],.0014,ln); tubo([(0,ky0-.001,.007),(kx1-.004,ky0-.001,.007)],.0014,lm)
# alfombrilla y ratón
box(.235,.75,-.42,-.165,.001,.004,goma,.0015); tubo([(.237,-.165,.003),(.237,-.42,.003),(.36,-.421,.003)],.0014,ln); tubo([(.36,-.421,.003),(.75,-.421,.003)],.0014,lm)
bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(.342,-.262,.006),segments=64,ring_count=32); o=bpy.context.object; o.scale=(.036,.06,.036); o.rotation_euler=(0,0,math.radians(18)); o.data.materials.append(mat('raton',(.03,.03,.034),.42)); bpy.ops.object.shade_smooth()
for v in o.data.vertices:
    if v.co.z<0: v.co.z=0
    v.co.z*=(1-.28*max(0,v.co.y)); v.co.x*=(1-.13*math.cos(v.co.y*2.6))
R_=Matrix.Translation((.342,-.262,.006))@Matrix.Rotation(math.radians(18),4,'Z')
tubo([tuple(R_@Vector((0,.018+i*.004,.0355-.0011*i*i*.35))) for i in range(8)],.0032,neg,res=4); tubo([tuple(R_@Vector((-.0345*math.cos(a)*.98,.052*math.sin(a),.011))) for a in [math.radians(-55+i*11) for i in range(11)]],.0011,ln)
# auriculares
def casco(x,y,z,rz,t):
    M_=Matrix.Translation((x,y,z))@Matrix.Rotation(rz,4,'Z')@Matrix.Rotation(t,4,'X')
    for r,h,dz,mt in((.046,.022,0,neg),(.05,.02,.02,goma),(.034,.006,-.013,met)):
        bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=72); o=bpy.context.object; o.matrix_world=M_@Matrix.Translation((0,0,dz)); o.data.materials.append(mt); q=o.modifiers.new('b','BEVEL'); q.width=min(.007,h*.4); q.segments=5; bpy.ops.object.shade_smooth()
    bpy.ops.mesh.primitive_torus_add(major_radius=.0375,minor_radius=.0013,major_segments=80); o=bpy.context.object; o.matrix_world=M_@Matrix.Translation((0,0,-.0125)); o.data.materials.append(ln)
casco(-.322,-.20,.052,math.radians(12),math.radians(78)); casco(-.43,-.13,.05,math.radians(150),math.radians(80))
tubo([(a+.077,b,c) for a,b,c in((-.385,-.185,.075),(-.375,-.16,.115),(-.405,-.12,.142),(-.46,-.09,.15),(-.52,-.09,.135),(-.535,-.11,.09))],.0095,neg,smooth=True); tubo([(a+.077,b,c) for a,b,c in((-.383,-.168,.112),(-.41,-.128,.135),(-.46,-.10,.142),(-.515,-.10,.128))],.0125,goma,smooth=True)
# silla gaming en primer plano
def suave(P,n=7):
    r=[P[0]]; Q=[P[0]]+P[:-1]+[P[-2],P[-1]]; K=P[:-2]
    for i in range(len(K)-1):
        a,b,c,d=K[max(i-1,0)],K[i],K[i+1],K[min(i+2,len(K)-1)]
        for j in range(n): u=j/n; r.append(tuple(.5*((2*b[k])+(-a[k]+c[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(-a[k]+3*b[k]-3*c[k]+d[k])*u**3) for k in(0,1)))
    return r[1:]+[P[-2],P[-1]]
cu_=mat('cuero',(.016,.014,.016),.48); nt=cu_.node_tree; no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=420; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.12; bu.inputs['Distance'].default_value=.001; nt.links.new(no.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
hil=mat('hilo',(.55,.05,.02),.6,0,(1,.08,.02),.35)
pf=[(-.42,.225),(-.30,.215),(-.25,.18),(-.208,.115),(-.178,.03),(-.163,-.08),(-.158,-.3),(-.42,-.3)]
o=poly(suave(pf),-.80,-.90,cu_,.022); [setattr(q,'use_smooth',True) for q in o.data.polygons]; o.modifiers['b'].segments=8
for of in(.02,.034): tubo([(a-of*.75,-.9035-0*of,b-of) for a,b in pf[1:7]],.0011,hil,smooth=True,res=2)
o=poly(suave([(-.42,.175),(-.32,.165),(-.28,.13),(-.248,.07),(-.225,-.01),(-.215,-.3),(-.42,-.3)]),-.895,-.925,neg2,.02); o.modifiers['b'].segments=6
o=box(-.12,.13,-.90,-.80,-.02,.02,cu_,.018,8); o.rotation_euler=(0,math.radians(-13),0); o.location=(.03,0,.055); box(-.02,.03,-.87,-.83,-.6,.03,neg,.01)
# luces
area((-.55,.30,.10),(-.5,W,.05),.5,.2,3.8,NAR); area((.5,.30,.10),(.45,W,.05),.5,.2,4.6,MOR); area((.05,.1,1.9),(.1,W,1.2),.8,.2,1.6,(1,.25,.12)); area((0,.35,.9),(0,W,1.0),.8,.1,1.2,(.6,.12,.8))
area((-.42,.14,.16),(-.4,.6,.2),.3,.3,1.6,NAR); area((.42,.14,.16),(.4,.6,.2),.3,.3,1.8,MOR)
area((-1.0,-.9,.9),(-.3,-.2,0),.5,.5,3.0,(1,.4,.2)); area((1.0,-.8,.9),(.3,-.2,0),.5,.5,3.4,(.6,.25,1)); area((0,-1.5,1.6),(0,0,.1),1.2,.6,2.2,(1,.7,.6)); area((-.35,-.25,1.35),(-.5,.6,1.1),.3,.3,1.5,(1,.5,.25)); area((.2,-.3,1.3),(.36,.4,.9),.3,.3,1.0,(.8,.35,.7)); area((.95,.2,1.6),(-.2,.6,1.2),.4,.8,2.4,(1,.35,.25))
W_=bpy.data.worlds.new('w'); S.world=W_; W_.use_nodes=True; W_.node_tree.nodes['Background'].inputs[0].default_value=(.05,.025,.06,1); W_.node_tree.nodes['Background'].inputs[1].default_value=.35
c=add(bpy.data.objects.new('c',bpy.data.cameras.new('c'))); S.camera=c; c.location=(0,-2.05,.70); c.rotation_euler=(math.pi/2,0,0); c.data.sensor_fit='HORIZONTAL'; c.data.lens=36*2.15/1.0; c.data.shift_y=A.get('sh',-.358)
S.render.resolution_x=A.get('w',540); S.render.resolution_y=S.render.resolution_x*16//9
S.render.engine='CYCLES'; S.cycles.samples=A.get('s',48); S.cycles.use_denoising=True; S.cycles.sample_clamp_indirect=4; S.cycles.max_bounces=7; S.cycles.caustics_reflective=S.cycles.caustics_refractive=False
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=A.get('e',1.15)
S.render.filepath=A['o']; bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view as w2
for p in((mx0,zf-.0015,MZ+MH),(MW/2,zf-.0015,MZ)): q=w2(S,c,Vector(p)); print('PX',q.x*S.render.resolution_x,(1-q.y)*S.render.resolution_y)
bpy.ops.wm.save_as_mainfile(filepath=D+'/desk.blend') if A.get('save') else None
bpy.ops.render.render(write_still=True)

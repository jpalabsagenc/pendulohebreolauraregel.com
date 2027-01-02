# Escena del portátil: Cycles. uso: esc.py '{"f":[0,..]|"r":[a,b,paso], "w":1080,"s":64}'
import bpy,math,random,sys,json,os
from mathutils import Vector,Matrix,Quaternion
D='/tmp/claude-0/s/882319485956/scratchpad/portatil'; PH='/tmp/claude-0/s/882319485956/scratchpad/web3/ph'
A=json.loads(sys.argv[-1]); random.seed(5)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=S.collection; rad=math.radians
def mat(n,col,r=.5,m=0,coat=0,**k):
    x=bpy.data.materials.new(n); x.use_nodes=True; b=x.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m; b.inputs['Coat Weight'].default_value=coat
    for q,v in k.items(): b.inputs[q.replace('_',' ')].default_value=v
    return x
def img(p,cs='sRGB'):
    i=bpy.data.images.load(p,check_existing=True); i.colorspace_settings.name=cs; return i
def foto(n,tx,esc,rot=0,tint=(1,1,1),bump=1,rlo=.3,rhi=.6,coord='Object',sat=1,val=1,coat=0):
    x=mat(n,(1,1,1),coat=coat); nt=x.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; l=nt.links.new
    g=N('ShaderNodeTexCoord'); m=N('ShaderNodeMapping'); m.inputs['Scale'].default_value=(esc,)*3 if not isinstance(esc,tuple) else esc; m.inputs['Rotation'].default_value=rot if isinstance(rot,tuple) else (0,0,rot); l(g.outputs[coord],m.inputs[0])
    def t(s,cs): q=N('ShaderNodeTexImage'); q.image=img(f'{D}/tex/{tx}_{s}.jpg',cs); l(m.outputs[0],q.inputs[0]); return q
    d=t('d','sRGB'); h=N('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value=sat; h.inputs['Value'].default_value=val; l(d.outputs[0],h.inputs['Color'])
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; l(h.outputs[0],mx.inputs[6]); mx.inputs[7].default_value=(*tint,1); l(mx.outputs[2],b.inputs['Base Color'])
    r=t('r','Non-Color'); mr=N('ShaderNodeMapRange'); mr.inputs[3].default_value=rlo; mr.inputs[4].default_value=rhi; l(r.outputs[0],mr.inputs[0]); l(mr.outputs[0],b.inputs['Roughness'])
    nn=t('n','Non-Color'); nm=N('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value=bump; l(nn.outputs[0],nm.inputs['Color']); l(nm.outputs[0],b.inputs['Normal']); return x
def mesh(n,v,f,mt=None,suave=False):
    me=bpy.data.meshes.new(n); me.from_pydata([tuple(p) for p in v],[],f); me.update(); o=bpy.data.objects.new(n,me); C.objects.link(o)
    if mt: me.materials.append(mt)
    if suave: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def bis(o,w,s=3,ang=None):
    q=o.modifiers.new('b','BEVEL'); q.width=w; q.segments=s; q.limit_method='ANGLE'; q.angle_limit=rad(ang or 40); q.harden_normals=True; o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
def prisma(n,pts,z0,z1,mt,bev=0,seg=3):
    k=len(pts); v=[(x,y,z0) for x,y in pts]+[(x,y,z1) for x,y in pts]; f=[tuple(range(k-1,-1,-1)),tuple(range(k,2*k))]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]
    o=mesh(n,v,f,mt); return bis(o,bev,seg) if bev else o
def rr(x0,x1,y0,y1,r,n=8):   # rectángulo redondeado; r = (ii,id,sd,si)
    r=r if isinstance(r,tuple) else (r,)*4; out=[]
    for (cx,cy,a0),q in zip(((x0,y0,180),(x1,y0,270),(x1,y1,0),(x0,y1,90)),r):
        if q<=0: out.append((cx,cy)); continue
        ox=cx+q*(1 if cx==x0 else -1); oy=cy+q*(1 if cy==y0 else -1)
        for i in range(n+1): a=rad(a0+90*i/n); out.append((ox+q*math.cos(a),oy+q*math.sin(a)))
    return out
def caja(x0,x1,y0,y1,z0,z1,mt,bev=0,seg=3): return prisma('c',[(x0,y0),(x1,y0),(x1,y1),(x0,y1)],z0,z1,mt,bev,seg)
def torno(n,pf,mt,loc=(0,0,0),k=96):
    v=[];f=[]
    for i in range(k):
        a=2*math.pi*i/k; v+=[(r*math.cos(a),r*math.sin(a),z) for r,z in pf]
    m=len(pf)
    for i in range(k):
        for j in range(m-1): a=i*m+j; b=((i+1)%k)*m+j; f.append((a,b,b+1,a+1))
    o=mesh(n,v,f,mt,True); o.location=loc; return o
def par(o,p): o.parent=p; return o
def vacio(n): o=bpy.data.objects.new(n,None); C.objects.link(o); return o

# ---------- mesa, pared
mesa=foto('mesa','oak_veneer_01',(1.15,1.15,1.15),rad(90),(.60,.47,.36),.9,.42,.70,sat=.72)
caja(-1.5,1.5,-1.3,.62,-.04,0,mesa,.003)
pared=foto('pared','plastered_wall_04',(.75,.75,.75),(rad(90),0,0),A.get('pared',(.95,.66,.42)),.9,.7,.95,sat=.6)
caja(-2.5,2.5,.80,.9,-1.2,2.6,pared)
# ---------- portátil
LID=rad(19); W2,DP=.1565,.221; Z0=.0035; Z1=.0155
alu=mat('alu',(.56,.55,.53),.34,1); nt=alu.node_tree; no=nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2600; no.inputs['Detail'].default_value=2; bu=nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.10; bu.inputs['Distance'].default_value=.0001; g=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(g.outputs['Object'],no.inputs[0]); nt.links.new(no.outputs[0],bu.inputs['Height']); nt.links.new(bu.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
negro=mat('negro',(.008,.008,.009),.5); goma=mat('goma',(.01,.01,.01),.9)
prisma('base',rr(-W2,W2,-DP,0,.011),Z0,Z1,alu,.0022,4)
for x in(-.13,.13):
    for y in(-.2,-.025): torno('pie',[(0,0),(.006,0),(.006,.004),(0,.004)],goma,(x,y,0),24)
# teclado hundido y teclas con letras (distribución suiza)
prisma('pozo',rr(-.1375,.1375,-.1225,-.0125,.003),Z1,Z1+.00015,negro)
KX0,KX1,KY0,KY1=-.1365,.1365,-.1215,-.0135
F=[[('esc',1.5)]+[('F%d'%i,1) for i in range(1,13)]+[('',1)],
   [(c,1) for c in "§1234567890'^"]+[('⌫',1.5)],
   [('⇥',1.5)]+[(c,1) for c in 'QWERTZUIOPÜ¨$'],
   [('⇪',1.8)]+[(c,1) for c in 'ASDFGHJKLÖÄ']+[('↵',1.7)],
   [('⇧',1.3)]+[(c,1) for c in '<YXCVBNM,.-']+[('⇧',2.2)],
   [('fn',1),('⌃',1),('⌥',1),('⌘',1.25),('',5),('⌘',1.25),('⌥',1),('◂',1),('▴',1),('▸',1)]]
json.dump([F,KX0,KX1,KY0,KY1],open(D+'/tex/teclas.json','w'))
tec=mat('tecla',(.012,.012,.013),.48)
if os.path.exists(D+'/tex/teclas.png'):
    nt=tec.node_tree; q=nt.nodes.new('ShaderNodeTexImage'); q.image=img(D+'/tex/teclas.png'); u=nt.nodes.new('ShaderNodeUVMap'); nt.links.new(u.outputs[0],q.inputs[0]); nt.links.new(q.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
    b=nt.nodes['Principled BSDF']; nt.links.new(q.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.0
AL=(KY1-KY0)/6
for i,fl in enumerate(F):
    x=KX0; u=(KX1-KX0)/sum(w for _,w in fl); y1=KY1-i*AL
    for _,w in fl:
        o=prisma('t',rr(x+.0011,x+w*u-.0011,y1-AL+.0011,y1-.0011,.0016,4),Z1+.0001,Z1+.0013,tec); uv=o.data.uv_layers.new(name='UVMap')
        for lp in o.data.loops: c=o.data.vertices[lp.vertex_index].co; uv.data[lp.index].uv=((c.x-KX0)/(KX1-KX0),(c.y-KY0)/(KY1-KY0))
        bis(o,.0003,2); x+=w*u
al2=alu.copy(); al2.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.27
prisma('surco',rr(-.0655,.0655,-.2115,-.1305,.0035),Z1-.0001,Z1+.00005,negro); prisma('tact',rr(-.0651,.0651,-.2111,-.1309,.0033),Z1-.0001,Z1+.00012,al2)
caja(-.11,.11,-.004,.006,Z0+.004,Z1-.002,negro,.002)
# tapa: marco local x derecha, y arriba, z hacia quien mira
tapa=vacio('tapa'); tapa.matrix_world=Matrix.Translation((0,.0015,Z1-.001))@Matrix.Rotation(math.pi/2-LID,4,'X')
H=.2145; par(prisma('tapaal',rr(-W2,W2,.0,H,(.004,.004,.011,.011)),-.0048,-.0006,alu,.0014,4),tapa)
vidrio=mat('vidrio',(.004,.004,.0045),.06,0); par(prisma('marco',rr(-W2+.0012,W2-.0012,.003,H-.0012,(.003,.003,.01,.01)),-.0007,0,vidrio,.0003,2),tapa)
SW,SH=.302,.18875; SY=.0165
def aov(nt,sock,nombre='web'):
    a=nt.nodes.new('ShaderNodeOutputAOV'); a.aov_name=nombre; nt.links.new(sock,a.inputs['Color']); return a
pm=bpy.data.materials.new('panel'); pm.use_nodes=True; nt=pm.node_tree; N=nt.nodes.new; L=nt.links.new; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.003,.003,.003,1); b.inputs['Roughness'].default_value=.07; b.inputs['Specular IOR Level'].default_value=.3
ti=N('ShaderNodeTexImage'); ti.extension='EXTEND'; u=N('ShaderNodeUVMap'); L(u.outputs[0],ti.inputs[0]); lp=N('ShaderNodeLightPath'); mm=N('ShaderNodeMath'); mm.operation='MULTIPLY_ADD'; mm.inputs[1].default_value=-A.get('brillo',.85); mm.inputs[2].default_value=A.get('brillo',.85); L(lp.outputs['Is Camera Ray'],mm.inputs[0]); L(ti.outputs[0],b.inputs['Emission Color']); L(mm.outputs[0],b.inputs['Emission Strength']); vm=N('ShaderNodeRGB'); vm.outputs[0].default_value=(1,1,1,1); aov(nt,vm.outputs[0],'masc')
pan=mesh('panel',[(-SW/2,SY,.0002),(SW/2,SY,.0002),(SW/2,SY+SH,.0002),(-SW/2,SY+SH,.0002)],[(0,1,2,3)],pm); uv=pan.data.uv_layers.new(name='UVMap')
for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
par(pan,tapa)
# ---------- peine de once dientes: mismas medidas que en la web (564x550 px CSS)
PX=SW/1280; KW,KH=564*PX,550*PX
peine=vacio('peine'); SCR=(676,1949.1-1722)   # esquina en pantalla con scroll 1722
pc=Vector((-SW/2+(SCR[0]+282)*PX, SY+SH-(SCR[1]+275)*PX, .0006))
acet=bpy.data.materials.new('acetato'); acet.use_nodes=True; nt=acet.node_tree; N=nt.nodes.new; L=nt.links.new; b=nt.nodes['Principled BSDF']; ou=nt.nodes['Material Output']
b.inputs['Roughness'].default_value=.40; b.inputs['Specular IOR Level'].default_value=.32; b.inputs['Coat Weight'].default_value=0; b.inputs['Coat Roughness'].default_value=.12; b.inputs['Subsurface Weight'].default_value=A.get('sss',.25); b.inputs['Subsurface Radius'].default_value=(.9,.55,.3); b.inputs['Subsurface Scale'].default_value=.003
u=N('ShaderNodeUVMap'); ta=N('ShaderNodeTexImage'); ta.image=img(D+'/tex/kammA.png'); tb=N('ShaderNodeTexImage'); tb.image=img(D+'/tex/kammB.png'); L(u.outputs[0],ta.inputs[0]); L(u.outputs[0],tb.inputs[0])
# veta suave de cuerno claro
g=N('ShaderNodeTexCoord'); mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(9,9,9); g.object=peine; L(g.outputs['Object'],mp.inputs[0]); no=N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=2.2; no.inputs['Detail'].default_value=6; no.inputs['Distortion'].default_value=1.2; L(mp.outputs[0],no.inputs['Vector'])
cr=N('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.34; cr.color_ramp.elements[0].color=(.50,.445,.36,1); cr.color_ramp.elements[1].position=.60; cr.color_ramp.elements[1].color=(.58,.54,.46,1); L(no.outputs[0],cr.inputs[0])
mu=N('ShaderNodeMix'); mu.data_type='RGBA'; mu.blend_type='MULTIPLY'; mu.inputs[0].default_value=1; gm=N('ShaderNodeGamma'); gm.inputs[1].default_value=1.7; L(tb.outputs[0],gm.inputs[0]); L(gm.outputs[0],mu.inputs[6]); L(cr.outputs[0],mu.inputs[7]); L(mu.outputs[2],b.inputs['Base Color'])
bw=N('ShaderNodeRGBToBW'); L(tb.outputs[0],bw.inputs[0]); bu=N('ShaderNodeBump'); bu.inputs['Strength'].default_value=.5; bu.inputs['Distance'].default_value=.0004; L(bw.outputs[0],bu.inputs['Height']); L(bu.outputs[0],b.inputs['Normal'])
kv=N('ShaderNodeValue'); kv.name='k'; ne=N('ShaderNodeEmission'); ne.inputs[1].default_value=0; ms=N('ShaderNodeMixShader'); L(kv.outputs[0],ms.inputs[0]); L(ne.outputs[0],ms.inputs[1]); L(b.outputs[0],ms.inputs[2]); L(ms.outputs[0],ou.inputs['Surface'])
m2=N('ShaderNodeMix'); m2.data_type='RGBA'; L(kv.outputs[0],m2.inputs[0]); k3=N('ShaderNodeMix'); k3.data_type='RGBA'; k4=N('ShaderNodeMath'); k4.operation='MULTIPLY'; k4.inputs[1].default_value=3; k4.use_clamp=True; L(kv.outputs[0],k4.inputs[0]); L(k4.outputs[0],k3.inputs[0]); L(ta.outputs[0],k3.inputs[6]); L(tb.outputs[0],k3.inputs[7]); L(k3.outputs[2],m2.inputs[6]); m2.inputs[7].default_value=(0,0,0,1); aov(nt,m2.outputs[2])
def pieza(pts,gr,ox=0,fino=0):    # pts en px CSS dentro del peine
    P=[((x-282)*PX,(275-y)*PX) for x,y in pts][::-1]; X0=(ox-282)*PX
    o=prisma('pz',[(x-X0,y) for x,y in P],-gr/2,gr/2,acet); uv=o.data.uv_layers.new(name='UVMap')
    for l_ in o.data.loops: c=o.data.vertices[l_.vertex_index].co; uv.data[l_.index].uv=((c.x+X0)/KW+.5,c.y/KH+.5)
    if fino:
        L_=max(v.co.x for v in o.data.vertices)
        for v in o.data.vertices: v.co.z*=1-fino*max(0,v.co.x)/L_
    bis(o,.0015,5); o.location.x=X0; return par(o,peine)
GR=.0066; pieza(rr(0,84.3,0,550,(14,0,0,14),10),GR); DI=[]
for i in range(11): y=5+50*i; DI.append(pieza(rr(80,80+(480 if i==9 else 432)+4,y,y+40,(0,20,20,0),12),GR*.84,80,.5))
# ---------- plantas y objetos
def ph(n,loc,alto,rot=0):
    old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/{n}/{n}.gltf'); nw=[o for o in bpy.data.objects if o not in old and o.type=='MESH']; 
    if n.startswith('pachira'):
        for o in [o for o in nw if not o.name.endswith('_d')]: bpy.data.objects.remove(o)
        nw=[o for o in bpy.data.objects if o not in old and o.type=='MESH']
    bpy.context.view_layer.update(); vs=[o.matrix_world@Vector(c) for o in nw for c in o.bound_box]; mn=[min(v[k] for v in vs) for k in range(3)]; mx=[max(v[k] for v in vs) for k in range(3)]; s=alto/(mx[2]-mn[2])
    e=vacio('e_'+n); 
    for o in nw: o.matrix_world=Matrix.Scale(s,4)@Matrix.Translation((-(mn[0]+mx[0])/2,-(mn[1]+mx[1])/2,-mn[2]))@o.matrix_world; o.parent=e
    for m in {m for o in nw for m in o.data.materials}:
        b=next((q for q in m.node_tree.nodes if q.type=='BSDF_PRINCIPLED'),None)
        if b and ('leaf' in m.name or 'leaves' in m.name or 'plant' in m.name): b.inputs['Roughness'].default_value=.42
    e.location=loc; e.rotation_euler.z=rot; return e
P1=ph('potted_plant_02',A.get('p1',(-.315,.37,0)),.31,rad(40)); P2=ph('potted_plant_04',A.get('p2',(.235,.20,0)),.17,0)
P3=ph('pachira_aquatica_01',(-1.96,-.92,-.72),1.7,rad(60))  # sombra de hojas, fuera de plano
# taza
cer=mat('cer',(.70,.64,.55),.32,0,.3); cafe=mat('cafe',(.022,.008,.003),.08)
TZ=Vector(A.get('tz',(-.160,-.318,0)))
torno('plato',[(0,.004),(.03,.004),(.032,.0015),(.036,.0015),(.064,.011),(.0655,.0125),(.064,.0135),(.036,.0055),(0,.0055)],cer,TZ)
torno('taza',[(0,.007),(.022,.007),(.024,.0055),(.0265,.0065),(.033,.018),(.0385,.04),(.0405,.062),(.0398,.0635),(.0385,.062),(.0365,.04),(.031,.02),(.02,.0115),(0,.011)],cer,TZ)
torno('cafe',[(0,.0535),(.0375,.0535),(.0382,.0542)],cafe,TZ)
cv=bpy.data.curves.new('asa','CURVE'); cv.dimensions='3D'; cv.bevel_depth=.0036; cv.bevel_resolution=8; sp=cv.splines.new('BEZIER'); pp=[(.038,0,.052),(.058,0,.050),(.060,0,.034),(.036,0,.024)]; sp.bezier_points.add(3)
for q,p in zip(sp.bezier_points,pp): q.co=p; q.handle_left_type=q.handle_right_type='AUTO'
cv.materials.append(cer); o=bpy.data.objects.new('asa',cv); C.objects.link(o); o.location=TZ; o.rotation_euler.z=rad(205)
# ---------- luz de tarde: sol bajo por una ventana con travesaños
sol=bpy.data.objects.new('sol',bpy.data.lights.new('sol','SUN')); C.objects.link(sol); sol.data.energy=A.get('sol',9); sol.data.color=(1,.66,.36); sol.data.angle=rad(.9)
DS=Vector(A.get('ds',(.80,.52,-.36))).normalized()
def ventana(dd):
    q=DS.to_track_quat('-Z','Y'); M=Matrix.Translation(Vector(A.get('vc',(.08,.1,.1)))-DS*2.0)@q.to_matrix().to_4x4(); h=[]
    VW_,VH_=A.get('vw',.62),A.get('vh',.66); VT_=A.get('vt',.35); mt=mat('vent',(.05,.05,.05),.8); G=4
    for x0,x1,y0,y1 in((-G,-VW_,-G,G),(VW_,G,-G,G),(-VW_,VW_,VT_,G),(-VW_,VW_,-G,-VH_),(-.022,.022,-VH_,VH_),(-VW_,VW_,.17,.205)):
        o=mesh('v',[(x0,y0,0),(x1,y0,0),(x1,y1,0),(x0,y1,0)],[(0,1,2,3)],mt); o.matrix_world=M; h.append(o); o.visible_camera=False; o.visible_glossy=False; o.visible_diffuse=False; o.visible_transmission=False
ventana(0)
def area(loc,tgt,sx,sy,e,col,esp=True):
    o=bpy.data.objects.new('a',bpy.data.lights.new('a','AREA')); C.objects.link(o); o.data.shape='RECTANGLE'; o.data.size=sx; o.data.size_y=sy; o.data.energy=e; o.data.color=col; o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=esp; return o
area((-1.6,-.5,1.1),(0,0,.1),1.1,1.3,A.get('cielo',9),(.80,.88,1)); area((1.6,-.9,1.0),(0,0,.1),1.4,1.4,A.get('rebote',5),(1,.74,.5),False)
S.world=bpy.data.worlds.new('w'); S.world.use_nodes=True; bg=S.world.node_tree.nodes['Background']; bg.inputs[0].default_value=(.95,.72,.52,1); bg.inputs[1].default_value=A.get('amb',.22)
# ---------- animación
def ss(t,a,b): x=max(0,min(1,(t-a)/(b-a))); return x*x*x*(x*(6*x-15)+10)
def curva(K,t):
    T=[k[0] for k in K]
    if t<=T[0]: return K[0][1]
    if t>=T[-1]: return K[-1][1]
    i=max(j for j in range(len(T)) if T[j]<=t); h=T[i+1]-T[i]; u=(t-T[i])/h; r=[]
    for d in range(len(K[0][1])):
        g=lambda j:0 if j in(0,len(T)-1) else (lambda a,b:0 if a*b<=0 else 2*a*b/(a+b))((K[j][1][d]-K[j-1][1][d])/(T[j]-T[j-1]),(K[j+1][1][d]-K[j][1][d])/(T[j+1]-T[j]))
        a,b=K[i][1][d],K[i+1][1][d]; r.append((2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*h*g(i)+(-2*u**3+3*u*u)*b+(u**3-u*u)*h*g(i+1))
    return r
cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); C.objects.link(cam); S.camera=cam; cam.data.sensor_fit='HORIZONTAL'; cam.data.sensor_width=20.25; cam.data.dof.use_dof=True; cam.data.dof.aperture_fstop=A.get('fs',4); cam.data.clip_start=.02
# (pos xyz, mira xyz, focal)
CAM=A.get('cam') or [(0,(-.30,-1.13,.40,.0,.02,.125,50)),(6.0,(-.07,-.875,.30,.004,.02,.112,50)),(7.5,(-.03,-.865,.30,.004,.02,.110,50)),(9.0,(.05,-1.01,.35,.006,.01,.105,50)),(11.2,(.095,-1.13,.42,.004,-.02,.085,50)),(15,(.135,-1.15,.44,.004,-.02,.085,50))]
T0=7.5
M0=tapa.matrix_world@Matrix.Translation(pc); q0=M0.to_quaternion(); nrm=(M0.to_3x3()@Vector((0,0,1))).normalized(); p0=M0.translation
LP=Vector(A.get('lp',(.068,-.325,GR/2+.0002))); lq=Quaternion((0,0,1),rad(A.get('lr',-16)))
fq=Quaternion((0,0,1),rad(-43))@Quaternion((1,0,0),rad(97))@Quaternion((0,0,1),rad(10))
fq2=Quaternion((0,0,1),rad(14))@Quaternion((1,0,0),rad(50))@Quaternion((0,0,1),rad(-6))
def estado(t):
    if t<T0-.001: peine.matrix_world=M0; peine_vis(False)
    else:
        peine_vis(True); k=ss(t,T0,T0+.75)
        K=[(T0,tuple(p0)),(T0+.75,tuple(p0+nrm*.045)),(T0+1.7,(.012,-.40,.205)),(T0+2.5,(.045,-.375,.135)),(T0+3.3,tuple(LP))]
        p=Vector(curva(K,t))
        q=q0.slerp(fq,ss(t,T0+.35,T0+1.55)); q=q.slerp(fq2,ss(t,T0+1.2,T0+2.5)); 
        # posarse: toca primero el borde cercano y cae plano
        e=ss(t,T0+2.25,T0+3.3); q=q.slerp(lq,e)
        incl=max(0.,2*math.acos(min(1,abs(q.dot(lq))))); 
        if t>T0+2.2:
            M=q.to_matrix(); mz=min((M@Vector((sx*KW/2,sy*KH/2,-GR/2))).z for sx in(-1,1) for sy in(-1,1)); p.z=max(p.z,-mz+.0003)
        peine.matrix_world=Matrix.LocRotScale(p,q,None)
        acet.node_tree.nodes['k'].outputs[0].default_value=k
        for i,o in enumerate(DI): o.scale.x=(.02+.98*ss(t,T0+.05+.03*i,T0+.6+.03*i)) if i in(1,2,7) else 1
    c=curva(CAM,t); cam.location=c[:3]; cam.rotation_euler=(Vector(c[3:6])-Vector(c[:3])).to_track_quat('-Z','Y').to_euler(); cam.data.lens=c[6]
    cam.data.shift_y=.05-.055*ss(t,8.5,11.5)
    w=ss(t,T0+.4,T0+1.5)*(1-.45*ss(t,T0+2.3,T0+3.6)); fo=(tapa.matrix_world@Vector((0,SY+SH/2,0))).lerp(peine.matrix_world.translation,w*.62)
    d=cam.rotation_euler.to_matrix()@Vector((0,0,-1)); cam.data.dof.aperture_fstop=4+4*ss(t,T0,T0+1.1); cam.data.dof.focus_distance=(fo-cam.location).dot(d)
    sol.rotation_euler=(Matrix.Rotation(rad(-.10*t),3,'Z')@DS).to_track_quat('-Z','Y').to_euler()
    P1.rotation_euler=(rad(.25*math.sin(t*.9)),0,rad(40+.3*math.sin(t*.7))); P3.rotation_euler=(rad(.5*math.sin(t*.8)),rad(.6*math.sin(t*.63+1)),rad(60+.5*math.sin(t*.5)))
def peine_vis(v):
    for o in peine.children: o.hide_render=not v
# ---------- render
S.render.resolution_x=A.get('w',1080); S.render.resolution_y=S.render.resolution_x*16//9
S.render.engine='CYCLES'; cy=S.cycles; cy.samples=A.get('s',48); cy.use_adaptive_sampling=True; cy.adaptive_threshold=A.get('at',.02); cy.use_denoising=True; cy.sample_clamp_indirect=3; cy.max_bounces=A.get('mb',3); cy.diffuse_bounces=A.get('db',2); cy.glossy_bounces=2; cy.transmission_bounces=1; cy.transparent_max_bounces=6; cy.use_light_tree=True; cy.caustics_reflective=cy.caustics_refractive=False; cy.seed=1
S.render.use_persistent_data=True
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=A.get('e',0)
VL=S.view_layers[0]; av=VL.aovs.add(); av.name='web'; av.type='COLOR'; av=VL.aovs.add(); av.name='masc'; av.type='COLOR'
S.render.image_settings.media_type='IMAGE' if hasattr(S.render.image_settings,'media_type') else None
S.render.image_settings.file_format='PNG'
OUT=A.get('o',D+'/fr'); os.makedirs(OUT,exist_ok=True)
ng=bpy.data.node_groups.new('comp','CompositorNodeTree'); S.compositing_node_group=ng; ng.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
rl=ng.nodes.new('CompositorNodeRLayers'); go=ng.nodes.new('NodeGroupOutput'); ng.links.new(rl.outputs['Image'],go.inputs[0]); fos=[]
for so,pre,rd in(('Image','b',True),('web','w',False),('masc','m',False)):
    fo=ng.nodes.new('CompositorNodeOutputFile'); fo.directory=OUT; 
    if hasattr(fo.format,'media_type'): fo.format.media_type='IMAGE'
    fo.format.file_format='PNG'; fo.format.color_mode='RGB'; fo.format.color_depth='16' if pre=='b' else '8'; fo.format.compression=30; fo.save_as_render=rd; fo.file_output_items.new('RGBA',''); ng.links.new(rl.outputs[so],fo.inputs[0]); fos.append((fo,pre))
S.render.compositor_device='CPU'
from bpy_extras.object_utils import world_to_camera_view as w2
if A.get('proj'):
    J={}
    for f in range(450):
        estado(f/30); bpy.context.view_layer.update(); q=[w2(S,cam,tapa.matrix_world@Vector(p)) for p in((-SW/2,SY+SH,.0002),(SW/2,SY+SH,.0002),(SW/2,SY,.0002),(-SW/2,SY,.0002))]
        ds=sum(x.z for x in q)/4; F_=cam.data.lens/1000; N_=cam.data.dof.aperture_fstop; fd=cam.data.dof.focus_distance; coc=abs(ds-fd)/ds*F_*F_/(N_*(fd-F_))/.02025*1080
        pz=[w2(S,cam,peine.matrix_world@Vector((a*KW/2,b_*KH/2,0))) for a in(-1,1) for b_ in(-1,1)]
        dk=[w2(S,cam,Vector((x,y,Z1))) for x,y in((-W2,0),(W2,0),(W2,-DP),(-W2,-DP),(-.085,-DP),(-.125,-.15),(-W2,-.115))]; fb=[w2(S,cam,Vector((x,-DP,Z0))) for x in(W2,-.085)]
        J[f]=dict(dk=[[x.x*1080,(1-x.y)*1920] for x in dk],fb=[[x.x*1080,(1-x.y)*1920] for x in fb],p=[[x.x*1080,(1-x.y)*1920] for x in q],coc=coc,pz=[[x.x*1080,(1-x.y)*1920] for x in pz])
    json.dump(J,open(D+'/proj.json','w')); sys.exit()
fr=A['f'] if 'f' in A else list(range(*A['r']))
import time
if A.get('cob'): S.render.use_motion_blur=False
for f in fr:
    if os.path.exists(f'{OUT}/listo_{f:04d}') and not A.get('force'): continue
    t=f/30; estado(t); S.frame_set(f); ti.image=img(f'{D}/web/{f:04d}.jpg'); cy.seed=f if not A.get('fijo') else 1
    for fo,pre in fos: fo.file_name=f'{pre}_{f:04d}_'
    S.render.filepath=f'{OUT}/tmp_{os.getpid()}.png'; a=time.time(); bpy.ops.render.render(write_still=False); open(f'{OUT}/listo_{f:04d}','w').write('ok'); print('FR',f,round(time.time()-a,1),flush=True)
    vi=ti.image; ti.image=None; bpy.data.images.remove(vi)

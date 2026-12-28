import bpy,math,sys,json,time,os
from mathutils import Vector,Quaternion,Matrix
D='/tmp/claude-0/s/882319485956/scratchpad/web3'
A=json.loads(sys.argv[-1]); bpy.ops.wm.open_mainfile(filepath=D+'/esc.blend'); S=bpy.context.scene; O=bpy.data.objects
mp=next(n for n in S.world.node_tree.nodes if n.type=='MAPPING'); mp.inputs['Rotation'].default_value[2]=math.radians(-108)
c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); S.collection.objects.link(c); S.camera=c; c.data.clip_end=6000
def ss(t,a,b): x=max(0,min(1,(t-a)/(b-a))); return x*x*(3-2*x)
def curva(K,t):
    T=[k[0] for k in K]
    if t<=T[0]: return K[0][1]
    if t>=T[-1]: return K[-1][1]
    i=max(j for j in range(len(T)) if T[j]<=t); h=T[i+1]-T[i]; u=(t-T[i])/h; r=[]
    for d in range(len(K[0][1])):
        g=lambda j:0 if j in(0,len(T)-1) else (lambda a,b:0 if a*b<=0 else 2*a*b/(a+b))((K[j][1][d]-K[j-1][1][d])/(T[j]-T[j-1]),(K[j+1][1][d]-K[j][1][d])/(T[j+1]-T[j]))
        a,b=K[i][1][d],K[i+1][1][d]; r.append((2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*h*g(i)+(-2*u**3+3*u*u)*b+(u**3-u*u)*h*g(i+1))
    return r
CAM=[(0,(-.2,.7,1.6,.75,14,1.95,29)),(1.0,(-.2,1.0,1.6,.8,14,1.9,29)),(4.4,(-1.15,3.5,1.45,1.55,9.2,1.15,30)),(6.3,(-1.45,3.05,1.55,1.05,9.2,1.2,30)),(8.4,(-.25,5.5,1.65,.45,14,1.6,28)),(10.8,(.15,10.7,1.65,.15,19,1.75,26)),(13.0,(.05,14.7,1.65,0,23,1.75,25)),(15.0,(0,19.7,1.7,0,29,1.75,24)),(16.0,(0,20.6,1.7,0,30,1.75,24))]
rig=O['Human.rig']; car=O['CAR']; S.frame_set(0); bpy.context.view_layer.update()
hum=[o for o in O if o.name.startswith('Human')]
par=json.loads(rig['parado']); N=[b for b in par]
act=rig.animation_data.action; walkp=[]
for f in range(0,24):
    S.frame_set(f); walkp.append(({b:rig.pose.bones[b].rotation_quaternion.copy() for b in N},rig.pose.bones['mixamorig:Hips'].location.copy()))
rig.animation_data.action=None
par={b:Quaternion(q) for b,q in par.items()}
X=lambda g:Quaternion((1,0,0),math.radians(g))
sit=dict(par)
for s in('Left','Right'): sit['mixamorig:%sUpLeg'%s]=par['mixamorig:%sUpLeg'%s]@X(A.get('ul',-88)); sit['mixamorig:%sLeg'%s]=par['mixamorig:%sLeg'%s]@X(A.get('ll',80))
sit['mixamorig:Spine']=par['mixamorig:Spine']@X(A.get('sp',28))
hipZ=rig.data.bones['mixamorig:Hips'].head_local.z
def pose(P,loc=None):
    for b,q in P.items(): rig.pose.bones[b].rotation_quaternion=q
    rig.pose.bones['mixamorig:Hips'].location=loc or (0,0,0)
mez=lambda A_,B_,u:{b:A_[b].slerp(B_[b] if A_[b].dot(B_[b])>=0 else -B_[b],u) for b in N}
CM=car.matrix_world.copy(); L=lambda x,y,z=0:CM@Vector((x,y,z))
P0=L(1.98,.42); T0=6.75; V=1.98; Wp=Vector((0.05,17.0,0))
def camino(d):  # de la puerta del coche a la entrada, curva suave y recto
    a=P0; m=Vector((-.15,10.6,0)); L1=(m-a).length; L2=(Wp-m).length
    if d<L1+L2:
        u=max(0,d)/(L1+L2); q=(1-u)**2*a+2*u*(1-u)*m+u*u*Wp; g=2*(1-u)*(m-a)+2*u*(Wp-m); return q,math.atan2(g.y,g.x)
    return Vector((Wp.x,Wp.y+d-L1-L2,0)),math.pi/2
puerta=[o for o in O if o.parent==O['BodyUnderside'] and o.name.startswith('BodyDoorL')]; 
hj=O['BodyDoorLColor1']; piv=(car.matrix_world.inverted()@hj.matrix_world).translation.copy(); base={o:o.matrix_world.copy() for o in puerta}; bl={o:o.matrix_basis.copy() for o in puerta}; print('puerta',[o.name for o in puerta],piv)
pc=[o for o in O if o.type=='EMPTY' and o.name.split('.')[0]=='p' ]; pc.sort(key=lambda e:sum((e.matrix_world@k.matrix_world.translation).x for k in e.children) )
def lado(e): xs=[(k.matrix_world@Vector(v)).x for k in e.children for v in k.bound_box]; return 1 if sum(xs)>0 else -1
PC=[(e,lado(e)) for e in pc]; print('correderas',PC)
CARR=[(16.0,'granate'),(17.15,'perla'),(18.3,'cobre')]; M=bpy.data.materials; PN={'granate':('g1','g2'),'perla':('w1','w2'),'cobre':('c1','c2')}
slots=[]
for o in [car]+list(car.children_recursive):
    if o.type=='MESH':
        for s in o.material_slots:
            if s.material and s.material.name in('g1','g2'): slots.append((s,int(s.material.name[1])-1))
cop=[o for o in O if o.name.startswith('car_')]
def estado(t):
    k=curva(CAM,t); p,tg,ln=Vector(k[:3]),Vector(k[3:6]),k[6]
    dg=ss(t,4.7,5.6)*(1-ss(t,6.75,7.5))*64
    R=CM@Matrix.Translation(piv)@Matrix.Rotation(math.radians(-dg),4,'Z')@Matrix.Translation(-piv)@CM.inverted()
    vis=t>=4.95
    if t<16:
        car.matrix_world=CM  # si antes se generó el carrusel, el coche estaba en la sala
        for sl,i in slots: sl.material=M[PN['granate'][i]]
        for o in cop: o.hide_render=False
        bpy.context.view_layer.update()
        for o in puerta: o.matrix_world=R@base[o]
        if t<T0:
            u=ss(t,5.15,6.5); q=ss(t,5.1,5.8); lat=Vector((.30+1.68*ss(t,5.2,6.45),-.05+.47*ss(t,5.5,6.6),0)); w=CM@lat
            f0=math.radians(204-90); f1=math.radians(204); f2=camino(0)[1]
            f1=f0+math.radians(75); an=f0+(f1-f0)*q; e=ss(t,6.05,T0+.1); an=an+(f2-an)*e
            pose(mez(sit,par,u)); z=(.33-hipZ)*(1-u)
            rig.location=(w.x,w.y,z); rig.rotation_euler=(0,0,an+math.pi/2)
        else:
            tp=15.1; d=V*(min(t,tp)-T0) - V*.18*(1-math.exp(-(t-T0)/.18)); 
            if t>tp: d+=V*.25*(1-math.exp(-(t-tp)/.25))
            q,an=camino(d); w=ss(t,T0,T0+.3)*(1-ss(t,tp,tp+.45)); ph=(d/(V*23/24)*23+A.get('fase',0))%23; i=int(ph); fr=ph-i; a,b=walkp[i],walkp[(i+1)%23]
            pp=mez(a[0],b[0],fr); pose(mez(par,pp,w),a[1].lerp(b[1],fr)*w); rig.location=(q.x,q.y,.03 if q.y>19.6 else 0); rig.rotation_euler=(0,0,an+math.pi/2)
        g=ss(t,11.3,12.5)*1.68
        for e,s in PC: e.location.x=s*g
    else:
        vis=False; j=max(i for i in range(3) if CARR[i][0]<=t+1e-6); a0=CARR[j][0]; u=(t-a0)/1.15
        for s,i in slots: s.material=M[PN[CARR[j][1]][i]]
        for o in puerta: o.matrix_basis=bl[o]
        bpy.context.view_layer.update(); car.location=(0,28.6,.03); car.rotation_euler=(0,0,math.radians(26+[0,-62,8][j]+20*u))
        for o in cop: o.hide_render=o.location.y<33
        p=Vector((0,22.6,1.3)); tg=Vector((0,28.6,1.02)); ln=30
    for o in hum: o.hide_render=not vis
    c.location=p; c.data.lens=ln; c.rotation_euler=(tg-p).to_track_quat('-Z','Y').to_euler()
O['relleno'].data.energy=330
S.render.engine='CYCLES'; y=S.cycles; y.samples=A.get('s',16); y.use_denoising=True; y.denoising_input_passes='RGB_ALBEDO_NORMAL'; y.max_bounces=5; y.diffuse_bounces=3; y.glossy_bounces=4; y.transmission_bounces=5; y.transparent_max_bounces=8; y.sample_clamp_indirect=3; y.caustics_reflective=y.caustics_refractive=False; y.use_adaptive_sampling=True; y.adaptive_threshold=.05
S.render.resolution_x=A.get('w',960); S.render.resolution_y=S.render.resolution_x*9//16; S.render.use_persistent_data=True; S.render.image_settings.file_format='JPEG'; S.render.image_settings.quality=96
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.25
fs=A['fs'] if 'fs' in A else list(range(*A['r'])); os.makedirs(A['d'],exist_ok=True)
for f in fs:
    fn='%s/%04d.jpg'%(A['d'],f)
    if os.path.exists(fn) and not A.get('re'): continue
    t=time.time(); estado(f/24); S.render.filepath=fn; bpy.ops.render.render(write_still=True); print('T',f,round(time.time()-t,1),flush=True)

import bpy,math,mathutils,numpy as np
from mathutils import Matrix,Quaternion,Vector
D='/tmp/claude-0/s/882319485956/scratchpad/web3'
bpy.ops.wm.open_mainfile(filepath=D+'/per.blend')
S=bpy.context.scene; S.render.fps=24
rig=bpy.data.objects['Human.rig']; suit=bpy.data.objects['Human.male_casualsuit01']
# ropa: camisa blanca arriba, pantalón gris abajo
me=suit.data; at=me.color_attributes.new('zona','FLOAT_COLOR','POINT'); zs=[v.co.z for v in me.vertices]; print('suit z',min(zs),max(zs))
B=1.062
for i,v in enumerate(me.vertices): at.data[i].color=(v.co.z/2,)*3+(1,)
mt=suit.data.materials[0]; nt=mt.node_tree; bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
tx=next((n for n in nt.nodes if n.type=='TEX_IMAGE'),None); print('mat',[n.type for n in nt.nodes])
bw=nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(tx.outputs[0],bw.inputs[0])
a=nt.nodes.new('ShaderNodeMapRange'); a.inputs[1].default_value=.02; a.inputs[2].default_value=.16; a.inputs[3].default_value=.45; a.inputs[4].default_value=.86; nt.links.new(bw.outputs[0],a.inputs[0])
b=nt.nodes.new('ShaderNodeMapRange'); b.inputs[1].default_value=.02; b.inputs[2].default_value=.3; b.inputs[3].default_value=.012; b.inputs[4].default_value=.06; nt.links.new(bw.outputs[0],b.inputs[0])
vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='zona'; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='FLOAT'
st=nt.nodes.new('ShaderNodeMapRange'); st.inputs[1].default_value=.5415; st.inputs[2].default_value=.5435; nt.links.new(vc.outputs[0],st.inputs[0]); nt.links.new(st.outputs[0],mx.inputs[0]); nt.links.new(b.outputs[0],mx.inputs[2]); nt.links.new(a.outputs[0],mx.inputs[3]); nt.links.new(mx.outputs[0],bs.inputs['Base Color']); bs.inputs['Roughness'].default_value=.8
for l in list(bs.inputs['Alpha'].links): nt.links.remove(l)
bs.inputs['Alpha'].default_value=1
# caminata
old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=D+'/h/xbot.glb'); new=[o for o in bpy.data.objects if o not in old]
src=next(o for o in new if o.type=='ARMATURE'); act=next(x for x in bpy.data.actions if x.name.startswith('walk')); print('acts',[x.name for x in bpy.data.actions],act.frame_range[:])
for t in list(src.animation_data.nla_tracks): src.animation_data.nla_tracks.remove(t)
src.animation_data.action=act
if act.slots: src.animation_data.action_slot=act.slots[0]
f0,f1=[int(round(x)) for x in act.frame_range]; names=[b.name for b in rig.data.bones if b.name in src.data.bones and not any(k in b.name for k in ('LeftHand','RightHand'))]; print('comunes',len(names),'de',len(rig.data.bones))
sw=src.matrix_world.to_quaternion()
def rs(b): return (sw@src.data.bones[b].matrix_local.to_quaternion())
def rt(b): return rig.data.bones[b].matrix_local.to_quaternion()
def dr(arm,b,q):
    bo=arm.data.bones[b]; ch=list(bo.children)
    c=next((c for c in ch if c.name.split(':')[1][:4]==b.split(':')[1][:4]),ch[0] if ch else None)
    v=(c.head_local-bo.head_local) if c else (bo.tail_local-bo.head_local); return (q@v).normalized()
al={}
for b in names:
    if any(k in b for k in ('Arm','Hand','Leg','UpLeg')) : al[b]=dr(rig,b,Quaternion()).rotation_difference(dr(src,b,sw))
    else: al[b]=Quaternion()
print('scale',src.matrix_world.to_scale()); hs=(src.matrix_world@src.data.bones['mixamorig:Hips'].head_local); ht=rig.data.bones['mixamorig:Hips'].head_local; k=ht.z/hs.z; print('hips',hs,ht)
rig.animation_data_create(); ac=bpy.data.actions.new('andar'); rig.animation_data.action=ac
order=[b.name for b in rig.data.bones if b.name in names]
fd=[]
for f in range(f0,f1+1):
    S.frame_set(f); W={}
    for b in order: W[b]=(src.matrix_world@src.pose.bones[b].matrix).to_quaternion()@rs(b).inverted()@al[b]@rt(b)
    hp=src.matrix_world@src.pose.bones['mixamorig:Hips'].head
    for b in order:
        pb=rig.pose.bones[b]; bo=pb.bone; par=bo.parent
        while par and par.name not in W: par=par.parent
        if par: loc=(rt(par.name).inverted()@rt(b)).inverted()@(W[par.name].inverted()@W[b])
        else: loc=rt(b).inverted()@W[b]
        pb.rotation_mode='QUATERNION'; pb.rotation_quaternion=loc; pb.keyframe_insert('rotation_quaternion',frame=f)
        if b.endswith('Hips'): pb.location=rt(b).inverted()@Vector(((hp.x-hs.x)*k,(hp.y-hs.y)*k,(hp.z-hs.z)*k)); pb.keyframe_insert('location',frame=f)
        if b.endswith('LeftToeBase'): fd.append((src.matrix_world@src.pose.bones[b].head).y*k)
ia=next(x for x in bpy.data.actions if x.name.startswith('idle')); src.animation_data.action=ia
if ia.slots: src.animation_data.action_slot=ia.slots[0]
S.frame_set(int(ia.frame_range[0])+2); W={}; par_={}
for b in order: W[b]=(src.matrix_world@src.pose.bones[b].matrix).to_quaternion()@rs(b).inverted()@al[b]@rt(b)
for b in order:
    par=rig.data.bones[b].parent
    par_[b]=list((rt(par.name).inverted()@rt(b)).inverted()@(W[par.name].inverted()@W[b]) if par else rt(b).inverted()@W[b])
import json; rig['parado']=json.dumps(par_)
print('zancada',min(fd),max(fd),'ciclo',f0,f1,'avance m/s',2*(max(fd)-min(fd))/((f1-f0)/24))
for pb in rig.pose.bones:
    if 'Hand' in pb.name and any(k in pb.name for k in ('Index','Middle','Ring','Pinky')) and pb.name[-1] in '123':
        pb.rotation_mode='XYZ'; pb.rotation_euler=(.28,0,0)
        for f in (f0,f1): pb.keyframe_insert('rotation_euler',frame=f)
h=bpy.data.objects['Human']; g=h.vertex_groups.new(name='tapado')
g.add([v.index for v in h.data.vertices if .1<v.co.z<1.36 and abs(v.co.x)<.42 and v.co.z<1.36 and not (abs(v.co.x)>.36 and v.co.z<1.1)],1,'REPLACE')
mm=h.modifiers.new('tapa','MASK'); mm.vertex_group='tapado'; mm.invert_vertex_group=True
for o in new: bpy.data.objects.remove(o)
bpy.ops.wm.save_as_mainfile(filepath=D+'/andar.blend')
# prueba
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.5,.45,1); w.node_tree.nodes['Background'].inputs[1].default_value=.8
l=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); l.data.energy=3; l.rotation_euler=(.9,0,.6); S.collection.objects.link(l)
c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); S.collection.objects.link(c); S.camera=c; c.data.lens=60
S.render.engine='CYCLES'; S.cycles.samples=24; S.cycles.use_denoising=True; S.render.resolution_x=260; S.render.resolution_y=520
n=0
for f,ang in ((f0,180),(f0+int((f1-f0)*.25),180),(f0+int((f1-f0)*.5),180),(f0+int((f1-f0)*.5),90),(f0+int((f1-f0)*.75),200),(f0+5,0)):
    S.frame_set(f); r=math.radians(ang); p=Vector((4.4*math.sin(r),-4.4*math.cos(r),1.1)); c.location=p; c.rotation_euler=(Vector((0,0,.88))-p).to_track_quat('-Z','Y').to_euler(); S.render.filepath=f'{D}/p{n}.png'; bpy.ops.render.render(write_still=True); n+=1

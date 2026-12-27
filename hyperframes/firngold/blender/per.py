import bpy,sys,os,glob,math,mathutils,zipfile,importlib
D='/tmp/claude-0/s/882319485956/scratchpad/web3'
bpy.ops.wm.read_factory_settings(use_empty=True)
r=bpy.utils.user_resource('EXTENSIONS',path='user_default',create=True)
if not os.path.isdir(r+'/mpfb'):
    os.makedirs(r+'/mpfb',exist_ok=True); z=zipfile.ZipFile(D+'/h/mpfb.zip'); pre='' if 'blender_manifest.toml' in z.namelist() else z.namelist()[0].split('/')[0]
    z.extractall(r+('/mpfb' if not pre else '')); 
    if pre and pre!='mpfb': os.rename(r+'/'+pre,r+'/mpfb')
import addon_utils
print('EN',addon_utils.enable('bl_ext.user_default.mpfb',default_set=True))
from bl_ext.user_default.mpfb.services.locationservice import LocationService
u=LocationService.get_user_data(); print('UD',u)
if not os.path.isdir(u+'/clothes'): zipfile.ZipFile(D+'/h/sys.zip').extractall(u)
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService
import inspect
print([n for n in dir(HumanService) if not n.startswith('__')]); print(inspect.signature(HumanService.create_human),inspect.signature(HumanService.add_mhclo_asset),inspect.signature(HumanService.add_builtin_rig),inspect.signature(HumanService.set_character_skin))
m=TargetService.get_default_macro_info_dict(); m['gender']=1.0; m['age']=.52; m['muscle']=.62; m['weight']=.45; m['height']=.62; m['race']={'asian':0,'caucasian':1,'african':0}
h=HumanService.create_human(macro_detail_dict=m,scale=.1)
HumanService.set_character_skin(u+'/skins/young_caucasian_male/young_caucasian_male.mhmat',h,skin_type='GAMEENGINE')
rig=HumanService.add_builtin_rig(h,'mixamo')
for t,f in (('Clothes',sys.argv[-2]),('Clothes','shoes02')): HumanService.add_mhclo_asset(f'{u}/clothes/{f}/{f}.mhclo',h,asset_type=t,subdiv_levels=0,material_type='GAMEENGINE')
hd=sys.argv[-1]; HumanService.add_mhclo_asset(f'{u}/hair/{hd}/{hd}.mhclo',h,asset_type='Hair',subdiv_levels=0,material_type='GAMEENGINE')
print('HAIR',os.listdir(u+'/hair')); print('OBJ',[(o.name,o.type) for o in bpy.data.objects]); print('RIG',[b.name for b in rig.data.bones][:20], rig.matrix_world)
bpy.context.view_layer.update(); print('H',max((h.matrix_world@v.co).z for v in h.data.vertices))
bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=D+'/per.blend')

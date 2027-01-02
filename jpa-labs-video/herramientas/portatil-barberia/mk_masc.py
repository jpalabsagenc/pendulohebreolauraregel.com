s=open('esc.py').read()
a="S.render.compositor_device='CPU'"; assert a in s
s=s.replace(a,a+"""
for o in bpy.data.objects:
    if o.type in('MESH','CURVE','LIGHT') and o.parent not in(tapa,peine): o.hide_render=True
cy.use_denoising=False; cy.use_adaptive_sampling=False; cy.max_bounces=0; bg.inputs[1].default_value=0
acet.node_tree.links.remove(ou.inputs['Surface'].links[0]) if False else None
PJ=json.load(open(D+'/proj.json')); S.render.use_border=True; S.render.use_crop_to_border=False""")
a="    for fo,pre in fos: fo.file_name"; assert a in s
s=s.replace(a,"    q_=PJ[str(f)]['p']+PJ[str(f)]['pz']; S.render.border_min_x=max(0,min(p[0] for p in q_)/1080-.02); S.render.border_max_x=min(1,max(p[0] for p in q_)/1080+.02); S.render.border_max_y=min(1,1-min(p[1] for p in q_)/1920+.02); S.render.border_min_y=max(0,1-max(p[1] for p in q_)/1920-.02)\n"+a)
open('esc_m.py','w').write(s)

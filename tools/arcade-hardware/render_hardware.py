import bpy, math, os
from mathutils import Vector
OUT=os.path.dirname(os.path.realpath(__file__))
# Entirely original mesh geometry; no external textures or assets.
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=64; sc.cycles.use_denoising=False
sc.render.resolution_x=sc.render.resolution_y=256;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.film_transparent=True
sc.world.color=(0.19,0.19,0.19)
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
def material(name,color,rough,metal=0,coat=0):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.18;return m
black=material('Carbon nylon switch bezel',(0.019,.025,.027),.27,.05,.2)
inner=material('Recess darker injection plastic',(.006,.010,.012),.38,.02,.1)
metal=material('Polished stainless shaft and rim',(.44,.49,.50),.19,.86,.2)
washer=material('Rubber dust washer',(0.012,.018,.019),.6,.0,.0)
red=material('Vintage red injection plastic',(.79,.035,.028),.24,0,.32)
green=material('Petrol green injection plastic',(.045,.34,.30),.25,0,.28)
gold=material('Warm amber injection plastic',(.90,.49,.06),.26,0,.30)
def lathe(name,profile,mat,offset=0):
 seg=96;v=[];f=[]
 for r,z in profile:
  for k in range(seg):
   a=2*math.pi*k/seg;v.append((r*math.cos(a),r*math.sin(a),z+offset))
 for j in range(len(profile)-1):
  for k in range(seg):f.append((j*seg+k,j*seg+(k+1)%seg,(j+1)*seg+(k+1)%seg,(j+1)*seg+k))
 m=bpy.data.meshes.new(name);m.from_pydata(v,[],f);m.update();o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);o.data.materials.append(mat)
 for p in m.polygons:p.use_smooth=True
 return o
def cyl(name,r,dep,z,mat,bevel=.015):
 bpy.ops.mesh.primitive_cylinder_add(vertices=96,radius=r,depth=dep,location=(0,0,z));o=bpy.context.object;o.name=name;o.data.materials.append(mat)
 b=o.modifiers.new('Moulded rim bevel','BEVEL');b.width=bevel;b.segments=4;o.modifiers.new('Clean normals','WEIGHTED_NORMAL');
 for p in o.data.polygons:p.use_smooth=True
 return o
def area(name,loc,power,size,color):
 bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.name=name;o.data.energy=power;o.data.shape='DISK';o.data.size=size;o.data.color=color;o.rotation_euler=(Vector((0,0,.15))-o.location).to_track_quat('-Z','Y').to_euler()
area('Warm upper-left softbox',(-3,-4,5),440,4,(1,.91,.78));area('Cool reflection',(3,-.5,3),240,3,(.76,.90,1));area('Back edge',(-1,4,4),310,3,(.72,.86,1))
bpy.ops.object.camera_add(location=(0,-3.8,6.2));cam=bpy.context.object;cam.data.type='ORTHO';cam.data.ortho_scale=1.55;cam.rotation_euler=(Vector((0,0,.10))-cam.location).to_track_quat('-Z','Y').to_euler();sc.camera=cam
parts=[]
def hideall():
 for o in parts:o.hide_render=True
def show(*objs):
 hideall()
 for o in objs:o.hide_render=False
def render(name):
 sc.render.filepath=os.path.join(OUT,name+'.png');bpy.ops.render.render(write_still=True)
# Snap-in arcade pushbutton: flange sits on panel, recess lip below cap.
base=lathe('Snap-in chamfered nylon collar',[(0,-.07),(.62,-.07),(.675,-.035),(.69,.006),(.684,.043),(.665,.064),(.595,.072),(.559,.053),(.539,.006),(.53,-.065),(0,-.065)],black)
seat=lathe('Inner recessed ring',[(.517,-.065),(.565,-.065),(.574,.018),(.567,.045),(.54,.049),(.519,.02),(.517,-.065)],inner)
# Top surface is slightly domed with an unmistakable bevel (not a full sphere).
profile=[(0,-.025),(.46,-.025),(.51,-.005),(.53,.026),(.531,.075),(.524,.119),(.506,.156),(.47,.181),(.42,.195),(.31,.204),(.18,.208),(0,.209)]
cap=lathe('Colour moulded plastic cap',profile,green)
parts.extend([base,seat,cap]);show(base,seat,cap)
for name,mat in [('move',green),('jump',gold),('fire',red)]:
 cap.data.materials.clear();cap.data.materials.append(mat)
 for pressed,dz in [('rest',0),('down',-.145)]:
  cap.location.z=dz;render('button-'+name+'-'+pressed)
# Dust washer and red ball-top lever (separate sprites for true live movement).
base.hide_render=seat.hide_render=cap.hide_render=True
cam.data.ortho_scale=1.52
cam.location=(0,-3.8,6.2);cam.rotation_euler=(Vector((0,0,.25))-cam.location).to_track_quat('-Z','Y').to_euler()
disc=lathe('Black rubber elliptical dust washer',[(0,-.017),(.50,-.017),(.54,-.009),(.56,.006),(.56,.025),(.53,.038),(.16,.041),(0,.043)],washer)
central=cyl('Lever stem seat',.115,.065,.062,inner,.008)
shaft=cyl('Chrome joystick shaft',.062,.62,.36,metal,.009)
bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=48,radius=.285,location=(0,0,.76));ball=bpy.context.object;ball.name='Red arcade ball top';ball.data.materials.append(red)
for p in ball.data.polygons:p.use_smooth=True
parts.extend([disc,central,shaft,ball]);show(disc,central);render('joystick-washer');show(shaft,ball);render('joystick-lever');show(disc,central,shaft,ball);render('joystick-complete')
print('Rendered original arcade hardware sprites')

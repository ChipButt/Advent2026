import bpy,math,os
from mathutils import Vector
OUT=os.path.dirname(os.path.realpath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT,'hardware.blend')) if os.path.exists(os.path.join(OUT,'hardware.blend')) else None
# reuse original procedural material/lighting definitions by executing setup and
# joystick geometry construction; no rendering repeated until final states.
s=open(os.path.join(OUT,'render_hardware.py')).read();s=s.replace("for name,mat in [('move',green),('jump',gold),('fire',red)]:","for name,mat in []:")
s=s.replace("show(disc,central);render('joystick-washer');show(shaft,ball);render('joystick-lever');show(disc,central,shaft,ball);render('joystick-complete')","show(ball);render('joystick-ball');show(shaft);render('joystick-shaft')")
exec(compile(s,os.path.join(OUT,'render_hardware.py'),'exec'))
# real slab, beveled metal side edge, shallow inclined control surface
hideall();dark=material('Powder coat deep blue enamel',(.028,.073,.078),.47,.25,.06);edge=material('Nickel cabinet edging',(.29,.31,.29),.33,.72,.06);front=material('Charcoal vinyl edge',(.015,.022,.025),.37,.18,.08)
def cube(name,xyz,scale,mat, bevel):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz);o=bpy.context.object;o.name=name;o.scale=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat);b=o.modifiers.new('Rounded tooling bevel','BEVEL');b.width=bevel;b.segments=5;o.modifiers.new('Weighted face normals','WEIGHTED_NORMAL');return o
for name,depth,resY in [('deck-standard',1.48,236),('deck-joystick',2.03,326)]:
 d=[];d.append(cube('Cabinet lower structural trim',(0,0,-.065),(6.1,depth+.055,.12),front,.04));d.append(cube('Single inclined steel panel',(0,0,.005),(6.04,depth,.09),dark,.045));d.append(cube('Front rolled steel lip',(0,-depth/2+.018,.012),(6.00,.035,.055),edge,.013));d.append(cube('Rear rolled steel lip',(0,depth/2-.018,.012),(6.00,.035,.055),edge,.013));
 for x in [-2.91,2.91]:
  for y in [-depth/2+.10,depth/2-.10]:
   o=cyl('Inset stainless screw',.028,.012,.058,metal,.002);o.location.x=x;o.location.y=y;d.append(o)
 sc.render.resolution_x=1024;sc.render.resolution_y=resY;cam.data.ortho_scale=6.2;cam.location=(0,-4.5,8);cam.rotation_euler=(Vector((0,0,0))-cam.location).to_track_quat('-Z','Y').to_euler();show(*d);render(name)
 for o in d:o.hide_render=True

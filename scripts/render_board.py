import bpy, math, random, os, sys
from mathutils import Vector
from math import pi
from pathlib import Path
ROOT=Path(__file__).resolve().parent
(ROOT/"renders").mkdir(exist_ok=True)
random.seed(46)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
S=.1
groups={k:[] for k in ['pcb','support','chip','ports','headers']}
group='pcb'
def p(x,y,z): return ((x-34.3)*S,(y-26.7)*S,z*S)
def mat(name,col,metal=0,rough=.45,noise=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*col,1);m.use_nodes=True
    n=m.node_tree.nodes; l=m.node_tree.links; bs=n.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*col,1);bs.inputs['Metallic'].default_value=metal;bs.inputs['Roughness'].default_value=rough
    if noise:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=145;t.inputs['Detail'].default_value=2;t.inputs['Roughness'].default_value=.65
        b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=noise;b.inputs['Distance'].default_value=.008;l.new(t.outputs['Fac'],b.inputs['Height']);l.new(b.outputs['Normal'],bs.inputs['Normal'])
    return m
pcb=mat('Solder mask • blue green',(.008,.100,.13),.025,.50,.13)
edge=mat('FR4 fiberglass',(.26,.23,.105),.06,.53,.13)
ink=mat('Off white silk screen',(.70,.78,.73),0,.7)
trace=mat('Subtle illustrative copper below mask',(.017,.17,.175),.22,.42)
gold=mat('ENIG plated contacts',(.57,.38,.15),.90,.32)
steel=mat('Brushed nickel shell',(.51,.56,.58),.91,.28,.09)
steel2=mat('Polished solder',(.62,.67,.68),.82,.21)
black=mat('Molded black nylon',(.009,.012,.014),0,.46,.12)
black2=mat('Epoxy package',(.008,.011,.014),0,.64,.12)
deep=mat('Socket interior',(.002,.003,.004),0,.8)
cream=mat('Connector insulator',(.65,.66,.59),0,.5)
ceramic=mat('SMD ceramic',(.43,.30,.18),.03,.38)
red=mat('Reset actuator',(.45,.035,.018),0,.32)
cap=mat('Electrolytic sleeve',(.022,.034,.038),.04,.42,.08)
led=mat('Indicator lens',(.20,.60,.21),.05,.26)
floor=mat('Graphite workbench',(.008,.011,.013),0,.79,.07)
font=bpy.data.fonts.load(str(ROOT.parent/'fonts'/'DMMono_400Regular.ttf'))
def add(o,material=None):
    if material:o.data.materials.append(material)
    groups[group].append(o);return o
def bevel(o,r=.10,s=2):
    if not r:return
    m=o.modifiers.new('manufactured edges','BEVEL');m.width=r*S;m.segments=s
    m=o.modifiers.new('weighted normals','WEIGHTED_NORMAL');m.keep_sharp=True
def box(x,y,z,w,d,h,m,r=.1):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p(x+w/2,y+d/2,z+h/2))
    o=bpy.context.object;o.dimensions=(w*S,d*S,h*S);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);add(o,m);bevel(o,min(r,w/5,d/5,h/5));return o
def cyl(x,y,z,r,h,m,vertices=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r*S,depth=h*S,location=p(x,y,z+h/2));o=add(bpy.context.object,m);bevel(o,min(.12,h/5,r/5));return o
def ring(x,y,z,r1,r2,h,m,seg=36):
    verts=[];faces=[]
    for layer in (z,z+h):
        for r in (r1,r2):
            for j in range(seg):
                a=j*2*pi/seg;verts.append(p(x+r*math.cos(a),y+r*math.sin(a),layer))
    for j in range(seg):
        k=(j+1)%seg
        faces += [(j,k,2*seg+k,2*seg+j),(seg+j,3*seg+j,3*seg+k,seg+k),(2*seg+j,2*seg+k,3*seg+k,3*seg+j),(j,seg+j,seg+k,k)]
    mesh=bpy.data.meshes.new('plated ring');mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('annular pad',mesh);bpy.context.collection.objects.link(o);add(o,m)
    return o
def line(points,z,thick,m):
    c=bpy.data.curves.new('etched line','CURVE');c.dimensions='3D';c.resolution_u=1;c.bevel_depth=thick*S/2;c.bevel_resolution=1
    s=c.splines.new('POLY');s.points.add(len(points)-1)
    for i,(x,y) in enumerate(points):s.points[i].co=(*p(x,y,z),1)
    o=bpy.data.objects.new('trace',c);bpy.context.collection.objects.link(o);add(o,m);return o
def text(x,y,z,lab,size,m=ink,rot=0):
    c=bpy.data.curves.new(lab,'FONT');c.body=lab;c.font=font;c.size=size*S;c.extrude=0;c.resolution_u=3
    o=bpy.data.objects.new(lab,c);bpy.context.collection.objects.link(o);o.location=p(x,y,z);o.rotation_euler.z=rot;add(o,m);return o
# Exact board silhouette follows the existing study dimensions, not a manufacturing model.
outline=[(0,0),(65,0),(65,3),(68.6,6.6),(68.6,39),(65,42.4),(65,53.4),(0,53.4)]
verts=[p(x,y,z) for z in [-1.6,0] for x,y in outline];n=len(outline)
faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
mesh=bpy.data.meshes.new('FR4');mesh.from_pydata(verts,[],faces);mesh.update();board=bpy.data.objects.new('PCB substrate',mesh);bpy.context.collection.objects.link(board);add(board,edge);board.data.materials.append(pcb);board.data.polygons[0].material_index=1;board.data.polygons[1].material_index=1
# Four drilled mounting holes, cut through substrate.
for x,y in [(14,2.6),(15.2,50.8),(66,7.6),(66,35.6)]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=1.55*S,depth=5*S,location=p(x,y,-.8));cutter=bpy.context.object
    bpy.context.view_layer.objects.active=board;mod=board.modifiers.new('drilled hole','BOOLEAN');mod.operation='DIFFERENCE';mod.object=cutter;bpy.ops.object.modifier_apply(modifier=mod.name);bpy.data.objects.remove(cutter,do_unlink=True)
    ring(x,y,.011,2.25,1.56,.10,steel)
bevel(board,.12,3)
# Subtle trace paths are purely illustrative; never used as a wiring diagram.
for k in range(14):
    x=25.8+k*2.54;y=26.4+(k%3)*.65;u=x+((k%4)-1.5)*.58;m0=12.5+k%4*2.0
    line([(x,29),(x,25.8),(u-1.1,y-3.2),(u-1.1,m0),(u, m0-1),(u,5.4)],.032,.18,trace)
    ring(u,m0-.5,.045,.40,.15,.05,gold,12)
    line([(x,39.3),(x,42.8),(x-.75,43.6),(x-.75,47.6)],.034,.16,trace)
    ring(x-.75,43.6,.046,.34,.13,.04,gold,12)
for k in range(18):
    y=10.4+(k%9)*2.0;x=6.6+(k//9)*7.3;t=19.8+(k%5)*1.2
    line([(x,y),(x+2,y),(x+3,y+.8),(t,y+.8)],.035,.14,trace)
    ring(t,y+.8,.045,.30,.1,.04,gold,12)
for x,y in [(9,36),(15,37),(23,34),(64,27),(62,23),(44,20),(19,24),(22,46),(31,45),(42,43),(50,41),(52,40),(8,8),(12,9),(22,7),(27,8),(29,10),(53,11),(61,19)]:
    ring(x,y,.04,.50,.19,.04,gold,16)
# Silkscreen: readable, restrained, no copied logo or spurious pinout.
text(37,20,.06,'UNO',5.2);text(37.3,17.6,.06,'REV 3',1.85);text(20,7.8,.06,'DIGITAL (PWM~)',1.45);text(27,46.5,.06,'POWER',1.4);text(50,46.5,.06,'ANALOG IN',1.4)
text(2,24.5,.06,'USB',1.5);text(3,38.2,.06,'DC IN',1.5);text(7,7.4,.06,'RESET',1.45)
# DIP socket stays soldered to the board; chip lifts separately.
box(25,29,0,36.4,10.4,1.8,black,.35)
box(26,30.2,1.78,34.4,7.9,.19,deep,.10)
for k in range(14):
    for y in [29.8,38.4]:
        box(25.8+k*2.54,y,1.40,.54,.74,.45,steel2,.04)
group='chip'
box(25.4,30.45,1.94,35.6,7.7,3.28,black2,.47)
cyl(27,34.2,5.20,.56,.10,deep,24)
text(29.6,33.05,5.25,'ATMEGA328P',1.85,ink)
text(30,31.35,5.25,'MICROCONTROLLER',.90,ink)
# DIP legs: slanted bridge and vertical terminal.
for k in range(14):
    x=26.2+k*2.54
    for side,y in [(-1,30.45),(1,38.15)]:
        box(x-.34,y-.50 if side<0 else y-.04,3.15,.68,.58,.30,steel2,.06)
        box(x-.34,y-.71 if side<0 else y+.34,.85,.68,.34,2.55,steel2,.06)
group='ports'
# USB-B shell with physically hollow opening to negative X.
box(-4.6,8.9,0,14.5,12.1,.55,steel,.26)
box(-4.6,8.9,10.35,14.5,12.1,.65,steel,.27)
box(-4.6,8.9,.50,14.5,.48,9.9,steel,.16);box(-4.6,20.52,.50,14.5,.48,9.9,steel,.16)
box(8.8,9.3,.48,1.05,11.2,9.9,steel,.14)
box(-4.35,9.48,.7,6.8,10.85,9.4,deep,.18)
box(-4.55,11.1,3.0,8.3,7.9,4.25,cream,.25)
for y in [12.25,14,16,17.75]:box(-4.45,y,7.1,5.8,.44,.13,gold,.04)
box(-4.7,9.1,9.9,.8,11.7,.65,steel2,.15)
for y in [9.3,20.1]:box(1.7,y,0,3.7,1.0,.22,steel2,.12)
# Barrel socket, front cylindrical recess and central pin.
box(-2.1,40.7,0,13.9,9.8,9.4,black,.66)
# negative X recess: use tube oriented about Y at the front.
def xcyl(x,y,z,r,h,m):
    o=cyl(x+h/2,y,z-h/2,r,h,m);o.location=p(x+h/2,y,z);o.rotation_euler.y=pi/2;return o
xcyl(-2.35,45.6,4.9,3.26,.45,deep);xcyl(-2.52,45.6,4.9,1.12,.6,steel2);xcyl(-2.83,45.6,4.9,.62,1.1,steel2)
# Support components.
group='support'
for x,y in [(15,40),(21,40)]:
    cyl(x,y,0,2.65,6.4,cap);cyl(x,y,6.4,2.48,.32,steel)
    line([(x-1.53,y),(x+1.53,y)],6.73,.10,deep);line([(x,y-1.53),(x,y+1.53)],6.73,.10,deep)
    box(x+.45,y-2.60,.4,.55,.15,5.7,cream,.025)
# regulator
box(7.3,29,0,5.2,6.2,1.85,black2,.2);box(7.6,29.3,1.84,4.6,3.4,.12,steel,.08)
for k in range(3):box(12.1,29.3+k*2.1,.12,2.1,.7,.45,steel2,.06)
# tact switch
box(2.5,1.5,0,6.1,6.0,1.65,steel,.25);box(3.0,2,1.64,5.1,5.0,.8,black,.22);cyl(5.55,4.5,2.4,1.75,1.8,red)
# Resonator / interface oscillator, and USB serial IC.
box(14,19.1,0,7.35,3.55,1.35,black,.2);box(14.3,19.35,1.35,6.75,3.05,1.15,steel,.25)
text(14.95,20.3,2.52,'16.000',.78,deep)
box(12.0,10.9,0,7.3,7.3,1.45,black2,.25)
for j in range(8):
 x=12.3+j*.85
 for y in [10.1,18.1]:box(x,y,.15,.37,.9,.30,steel2,.04)
 for xx in [11.2,19.2]:box(xx,11.2+j*.85,.15,.9,.37,.30,steel2,.04)
text(13.2,14.0,1.47,'16U2',1.0,ink)
# Repeated SMDs: consistent sizes; organized on board.
def smd(x,y,w,d,kind):
    m=ceramic if kind%3 else black2
    box(x,y,.02,w,d,.58,m,.08);box(x-.06,y,.05,.30,d,.52,steel2,.05);box(x+w-.24,y,.05,.30,d,.52,steel2,.05)
for x,y in [(24,10),(24,13),(24,16),(24,19),(29,10),(29,12.4),(33,11),(36,11),(40,11),(44,11),(48,11),(54,12),(58,13),(61,14),(61,17),(59,20),(57,22),(55,24),(22,23),(7,25),(10,26),(18,28),(16,27),(23,43),(20,45),(42,42),(45,43)]:
    smd(x,y,1.8,.94,int(x+y))
for x,y,label in [(23.5,9.3,'L'),(26.5,9.3,'TX'),(29.5,9.3,'RX'),(61.8,14.6,'ON')]:
    box(x,y,0,2.0,1.45,.22,cream,.12);box(x+.25,y+.18,.22,1.5,1.09,.47,led,.15);text(x-.1,y-1.6,.08,label,1.0)
# Female header cavities with correctly separate individual contacts.
group='headers'
def header(x,y,labels,orient):
    for k,lab in enumerate(labels):
        X=x+k*2.54;Y=y
        # Outer socket shell, four walls, dark cavity below mouth.
        box(X,Y,0,2.54,2.54,5.7,black,.10)
        for dx,dy,w,d in [(0,0,.43,2.54),(2.11,0,.43,2.54),(.43,0,1.68,.43),(.43,2.11,1.68,.43)]:
            box(X+dx,Y+dy,5.7,w,d,2.5,black,.055)
        box(X+.42,Y+.42,5.68,1.70,1.70,.045,deep,.01)
        box(X+.66,Y+.60,5.82,.28,1.34,1.0,gold,.04);box(X+1.62,Y+.60,5.82,.28,1.34,1.0,gold,.04)
        if orient=='bottom':text(X+.14,Y+3.19,0.07,lab,.82,ink,pi/2 if len(lab)>1 else 0)
        else:text(X+.65,Y-1.3,0.07,lab,.73,ink,pi/2 if len(lab)>1 else 0)
# Keep labels on fixed board, not attached to lifting headers.
header(17,1.0,['SCL','SDA','AREF','GND','13','12','11','10','9','8'],'bottom')
header(44,1.0,['7','6','5','4','3','2','1','0'],'bottom')
header(26,49.7,['IOREF','RST','3V3','5V','GND','GND','VIN','NC'],'top')
header(49,49.7,['A0','A1','A2','A3','A4','A5'],'top')
# Transfer PCB silkscreen created within group to PCB fixed group.
for o in groups['headers'][:]:
    if o.type=='FONT':groups['headers'].remove(o);groups['pcb'].append(o)
for x,y in [(21.8,25),(62.4,23)]:
    box(x,y,0,5.08,7.62,1.1,black,.15)
    for j in range(3):
        for k in range(2):box(x+1+k*2.54,y+1+j*2.54,1.05,.62,.62,4.6,gold,.05)
# Studio is not an animated composited background; it receives actual shadows.
group='pcb'
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.18));ground=bpy.context.object;ground.data.materials.append(floor)
def area(name,location,energy,size,color,target=(0,0,0),shape='DISK',size_y=None):
    d=bpy.data.lights.new(name,'AREA');d.energy=energy;d.shape=shape;d.size=size;d.color=color
    if size_y is not None:d.size_y=size_y
    o=bpy.data.objects.new(name,d);bpy.context.collection.objects.link(o);o.location=location;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
area('Large neutral softbox',(-5,-6,9),1250,7,(1,.98,.95))
area('Neutral strip rim',(5,6,7),1650,5,(.86,.94,1),shape='RECTANGLE',size_y=3)
area('Front fill',(-6,4,4),280,5,(.94,.98,1))
area('Top specular strip',(0,-1,11),350,4,(1,.99,.96),shape='RECTANGLE',size_y=1.7)
world=bpy.context.scene.world;world.use_nodes=True;world.node_tree.nodes['Background'].inputs[0].default_value=(.08,.10,.12,1);world.node_tree.nodes['Background'].inputs[1].default_value=.22
cam_data=bpy.data.cameras.new('Studio camera');cam=bpy.data.objects.new('Studio camera',cam_data);bpy.context.collection.objects.link(cam);bpy.context.scene.camera=cam
def camera(position,target,scale):
    cam.location=position;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam_data.type='ORTHO';cam_data.ortho_scale=scale;cam_data.lens=65
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=16;scene.cycles.use_denoising=False;scene.cycles.max_bounces=5;scene.cycles.diffuse_bounces=2;scene.cycles.glossy_bounces=3
scene.render.threads_mode='FIXED';scene.render.threads=8
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGB'
scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast';scene.view_settings.exposure=-.20
for m in (pcb,black,black2,floor):m.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.20
base={o.name:o.location.copy() for g in groups.values() for o in g}
def smooth(v):v=max(0,min(1,v));return v*v*(3-2*v)
def pose(t):
    offsets={'pcb':0,'support':1.08*smooth((t-.24)/.50),'chip':3.12*smooth((t-.06)/.62),'ports':1.9*smooth((t-.14)/.66),'headers':2.25*smooth((t-.18)/.70)}
    for g,items in groups.items():
        for o in items:o.location=base[o.name]+Vector((0,0,offsets[g]))
def render(name,w,h,samples):
    scene.render.resolution_x=w;scene.render.resolution_y=h;scene.render.resolution_percentage=100;scene.cycles.samples=samples
    scene.render.filepath=str(ROOT/'renders'/f'{name}.png');bpy.ops.render.render(write_still=True);print('RENDERED',name,flush=True)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['preview']
if args[0]=='preview':
    pose(0);camera((-9,-11,12),(0,0,.35),8.9);render('test-hero',850,680,32)
    pose(1);camera((-9,-12,11),(0,0,1.0),10.6);render('test-exploded',850,680,32)
elif args[0]=='full':
    pose(0);camera((-11,-13,13),(0,0,.22),10.2);cam_data.type='PERSP';cam_data.lens=66;render('hero',1320,1000,72)
    camera((-9,-12,11),(0,0,1.0),10.6)
    for k in range(25):
        pose(k/24);render(f'explode-{k:02}',880,704,26)
    pose(0);camera((-5,-5,13),(.7,.8,.25),4.5);render('detail',1100,760,56)
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'board-study.blend'))

"""Original Chill UP game card art; Blender 4.x, CPU Cycles."""
import bpy, math, sys, os
from mathutils import Vector
from math import pi, sin, cos
OUT=os.environ.get("CHILL_ART_OUT","/tmp/chill-render")
os.makedirs(OUT,exist_ok=True)
def mat(name,c,metal=0.15,rough=.27,emit=0):
    m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
    if emit:p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=emit
    return m
def prep(obj,m,bevel=0):
    obj.data.materials.append(m)
    if bevel:
        b=obj.modifiers.new('Soft machined edges','BEVEL');b.width=bevel;b.segments=3
        obj.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return obj
def cube(loc,sc,m,bevel=.10,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=2,location=loc,rotation=rot);o=bpy.context.object;o.scale=sc
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return prep(o,m,bevel)
def sphere(loc,sc,m,segments=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=16,location=loc);o=bpy.context.object;o.scale=sc
    prep(o,m);[setattr(p,'use_smooth',True) for p in o.data.polygons];return o
def cyl(loc,r,depth,m,verts=48,rot=(0,0,0),bevel=.035):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth,location=loc,rotation=rot)
    return prep(bpy.context.object,m,bevel)
def cone(loc,r1,r2,depth,m,verts=6,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cone_add(vertices=verts,radius1=r1,radius2=r2,depth=depth,location=loc,rotation=rot)
    return prep(bpy.context.object,m,0)
def torus(loc,r,minor,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_segments=48,minor_segments=12,location=loc,rotation=rot,major_radius=r,minor_radius=minor);o=prep(bpy.context.object,m);[setattr(p,'use_smooth',True) for p in o.data.polygons];return o
def beam(a,b,r,m,verts=16):
    a,b=Vector(a),Vector(b);d=b-a
    o=cyl((a+b)/2,r,d.length,m,verts,bevel=.025);o.rotation_euler=d.to_track_quat('Z','Y').to_euler();return o
def mesh(name,v,faces,m):
    me=bpy.data.meshes.new(name);me.from_pydata(v,[],faces);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return prep(o,m)
def gem(x,y,z,sz,m):
    cone((x,y,z+sz*.38),sz*.69,sz*.37,sz*.64,m,8)
    cone((x,y,z-sz*.19),0,sz*.69,sz*.53,m,8)
def point_at(o,target):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def area(loc,power,color,size,target=(0,0,1.1)):
    bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;point_at(o,target)
def snow():
    for i in range(13):
        a=i*2.399; r=2.1+(i%3)*.33
        sphere((cos(a)*r,sin(a)*r,.28+(i%4)*.43),(.024,.024,.024),white,16)
def init(accent):
    global ice, dark, chrome, black, white, glow, purple, gold, red, green, floor
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    for m in list(bpy.data.materials):
        if m.users==0:bpy.data.materials.remove(m)
    ice=mat('Glacier',(.19,.62,.91),.55,.18);chrome=mat('Pale silver',(.58,.82,.92),.78,.19)
    white=mat('Snow porcelain',(.84,.96,1),.18,.24);dark=mat('Deep blue',(.026,.09,.19),.5,.26)
    black=mat('Obsidian',(.012,.025,.048),.25,.25);glow=mat('Aurora',accent,.25,.25,1.0)
    purple=mat('Violet',(.34,.16,.68),.42,.25);gold=mat('Champagne',(.90,.46,.12),.76,.22)
    red=mat('Cranberry',(.80,.13,.20),.35,.24);green=mat('Mint',(.08,.50,.40),.45,.22)
    floor=mat('Midnight',(.015,.048,.095),.28,.32)
    cube((0,0,-.19),(100,100,.18),floor,.08)
    cyl((0,0,.03),2.02,.15,dark,96,bevel=.1);torus((0,0,.115),1.96,.028,glow)
    scene=bpy.context.scene
    scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=32;scene.cycles.use_denoising=False
    scene.render.resolution_x=560;scene.render.resolution_y=480;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG';scene.render.film_transparent=False
    scene.world.color=(.055,.075,.11);scene.view_settings.view_transform='AgX'
    bpy.ops.object.camera_add(location=(5.4,-8.2,5.2));cam=bpy.context.object;point_at(cam,(0,0,1.16));cam.data.type='ORTHO';cam.data.ortho_scale=5.45;scene.camera=cam
    area((-.8,-5.5,6),900,(.70,.88,1),4.4);area((4.8,2,4.5),1200,accent,3.8);area((-4,1.5,3.6),830,(.30,.64,1),3.1)
    snow()
def upgrade():
    gem(-.65,.10,.9,1.12,ice);gem(.67,.1,1.62,1.04,chrome)
    for z in [.7,1.17]:
        beam((-.15,-1,z),(.32,-1,z+.32),.11,glow);beam((.32,-1,z+.32),(.79,-1,z),.11,glow)
    torus((0,0,.23),1.44,.032,chrome)
def cow():
    cube((0,0,.2),(1.85,1.24,.08),black,.12);cube((0,0,.295),(1.65,.035,.01),white,.012)
    sphere((-.1,.18,1.08),(.88,.52,.62),white)
    sphere((.59,-.14,1.35),(.49,.42,.49),white);sphere((.82,-.38,1.13),(.36,.27,.25),mat('Nose',(.74,.37,.45),.09,.34))
    for x,y,z in [(-.45,-.27,1.29),(-.32,.56,1.01),(.35,-.24,.83)]:sphere((x,y,z),(.29,.11,.24),black)
    for x in [-.53,.39]:
      for y in [-.22,.49]:
        cyl((x,y,.54),.13,.48,white);cyl((x,y,.31),.15,.16,dark)
    for x in [.32,.88]:
        sphere((x,-.40,1.49),(.06,.05,.065),black);cone((x,.03,1.85),.11,0,.23,gold,12)
    sphere((.18,-.03,1.56),(.23,.095,.15),white);sphere((.97,.10,1.56),(.23,.095,.15),white)
    for a in range(2):cone((-1.26+a*2.52,.9,.51),.21,0,.54,ice,7)
def rocket():
    cyl((0,0,1.16),.48,1.3,chrome);cone((0,0,2.1),.48,0,.87,ice,32)
    torus((0,-.44,1.22),.20,.06,ice,(pi/2,0,0));sphere((0,-.49,1.22),(.16,.045,.16),glow)
    for i in range(3):
        a=i*2*pi/3
        v=[(.37*cos(a),.37*sin(a),.72),(.95*cos(a),.95*sin(a),.34),(.38*cos(a),.38*sin(a),1.18)]
        mesh('Fin',v,[(0,1,2)],red)
    cone((0,0,.47),0,.28,.54,gold,24)
    for i in range(7):
        a=i*2*pi/7;sphere((cos(a)*.95,sin(a)*.95,.32),(.41,.4,.21),white)
def cases():
    cube((0,0,.67),(.94,.74,.50),dark,.15)
    cube((0,0,1.18),(1,.80,.15),ice,.12)
    cube((0,.59,1.77),(1,.13,.48),ice,.12,(math.radians(-18),0,0))
    cube((0,-.76,.68),(.18,.055,.50),glow,.021)
    for x in [-.72,.72]:cube((x,-.75,.65),(.08,.05,.42),chrome,.03)
    gem(0,0,1.67,.67,glow);gem(-.58,.1,1.36,.40,purple);gem(.56,.07,1.37,.35,gold)
    torus((0,0,1.27),1.18,.038,glow)
def storm():
    for i in range(6):
        z=.48+i*.27;r=.32+i*.18
        torus((0,0,z),r,.08,purple if i%2 else glow,(.15*sin(i),.18*cos(i),0))
    for i in range(8):
        a=i*2*pi/8;gem(cos(a)*1.25,sin(a)*1.25,.82+(i%3)*.38,.26,[ice,chrome,gold,purple][i%4])
    gem(0,0,1.42,.58,ice)
def flight():
    sphere((0,0,1.4),(1.38,.28,.28),chrome)
    cube((-.05,0,1.36),(.23,1.27,.09),ice,.075,(0,.07,0))
    cube((-1.02,0,1.62),(.16,.55,.055),dark,.045)
    cube((-1.04,0,1.75),(.22,.07,.29),ice,.04,(0,-.28,0))
    sphere((.58,-.06,1.64),(.33,.22,.11),glow)
    cyl((1.28,0,1.4),.15,.25,red,48,(0,pi/2,0))
    cube((1.44,0,1.4),(.05,.70,.07),chrome,.04,(.60,0,0))
    for i in range(6):
        a=i*2*pi/6;sphere((1.25*cos(a),1.25*sin(a),.38),(.48,.37,.22),white)
def manor():
    cube((0,.25,1.1),(1.35,.54,.88),dark,.075)
    for x in [-.92,0,.92]:
        cube((x,-.32,.93),(.36,.055,.72),gold,.05)
        cube((x,-.39,.93),(.27,.055,.61),black,.075)
        sphere((x+.16,-.47,.85),(.044,.045,.044),glow)
        cone((x,.22,2.16),.62,0,.70,ice,4,(0,0,pi/4))
    for x in [-1.4,1.4]:
        cyl((x,.24,1.07),.19,1.78,chrome,12);cone((x,.24,2.20),.26,0,.55,purple,6)
    for x in [-1.3,1.3]:sphere((x,-.65,.41),(.2,.2,.2),gold)
def mines():
    for j in range(4):
      for i in range(4):
        cube(((i-1.5)*.69,(j-1.5)*.69,.28),(.31,.31,.16),ice if i==1 and j==2 else dark,.075)
    gem(-.30,.35,.64,1.05,glow);sphere((.72,-.25,.81),(.45,.45,.45),black)
    cyl((.72,-.25,1.24),.14,.16,gold);beam((.72,-.25,1.29),(.92,-.13,1.50),.06,red);sphere((.92,-.13,1.50),(.075,.075,.075),glow)
def blackjack():
    for loc,ang in [((-.48,.02,1.19),-.18),((.50,.14,1.18),.17)]:
        cube(loc,(.51,.075,.77),white,.08,(0,ang,0))
        cube((loc[0],loc[1]-.08,loc[2]),(.42,.018,.65),ice,.035,(0,ang,0))
        sphere((loc[0],loc[1]-.115,loc[2]),(.18,.030,.18),dark)
    for n in range(5):cyl((-.85,-.68,.22+n*.09),.34,.075,chrome if n%2 else purple,48)
    for n in range(3):cyl((.73,-.60,.22+n*.09),.34,.075,ice if n%2 else gold,48)
def plinko():
    cube((0,.2,1.29),(1.42,.10,1.18),dark,.12)
    for row in range(7):
      for j in range(row+2):
        x=(j-(row+1)/2)*.34
        sphere((x,.03,2.18-row*.27),(.055,.055,.055),chrome,16)
    sphere((.12,-.06,1.76),(.16,.16,.16),glow)
    for j in range(7):cube(((j-3)*.35,-.02,.32),(.16,.22,.12),[ice,purple,gold,green][j%4],.045)
def merge():
    cube((-.85,.08,.72),(.49,.49,.50),ice,.12);cube((-.85,.08,1.18),(.54,.54,.12),chrome,.08)
    cube((-.85,-.43,.73),(.12,.03,.48),red,.02);torus((-.85,.09,1.36),.20,.055,gold,(0,pi/2,0))
    torus((.72,.02,1.05),.60,.17,gold,(pi/2,0,0));gem(.72,-.04,1.76,.38,ice)
    sphere((.14,-.65,.68),(.39,.39,.39),glow);cyl((.14,-.65,.28),.38,.17,dark)
def arena():
    for i,m in enumerate([ice,purple,green,gold,red]):
        a0=2*pi*i/5+.018;a1=2*pi*(i+1)/5-.018
        verts=[(0,0,.27)]+[(1.55*cos(a0+(a1-a0)*j/12),1.55*sin(a0+(a1-a0)*j/12),.27) for j in range(13)]
        o=mesh('Sector',verts,[tuple(range(len(verts)))],m);s=o.modifiers.new('Thickness','SOLIDIFY');s.thickness=.15;b=o.modifiers.new('Bevel','BEVEL');b.width=.035;b.segments=2
    torus((0,0,.31),1.65,.06,chrome);sphere((0,0,.62),(.48,.48,.48),dark);torus((0,0,.62),.50,.045,glow)
def hero():
    cube((0,0,1.09),(.86,.86,.86),ice,.16,(.10,.14,.12));cube((0,0,1.09),(.67,.67,.67),chrome,.16,(.10,.14,.12))
    for i in range(6):
        a=i*pi/3;beam((0,-1.03,1.1),(cos(a)*.85,-1.03,1.1+sin(a)*.85),.065,glow)
        for t in [-.45,.45]:beam((cos(a)*.57,-1.03,1.1+sin(a)*.57),(cos(a+t)*.87,-1.03,1.1+sin(a+t)*.87),.045,glow)
    for a in range(4):gem(cos(a*pi/2)*1.55,sin(a*pi/2)*1.55,.50,.37,ice)
SCENES={'upgrade':(upgrade,(.20,.85,1)),'cow':(cow,(.38,.66,1)),'rocket':(rocket,(.43,.49,1)),'cases':(cases,(.26,.8,1)),'storm':(storm,(.62,.31,1)),'flight':(flight,(.24,.67,1)),'manor':(manor,(.82,.43,.20)),'mines':(mines,(.23,.9,.73)),'blackjack':(blackjack,(.34,.56,1)),'plinko':(plinko,(.62,.44,1)),'merge':(merge,(.80,.32,.72)),'arena':(arena,(.29,.83,1)),'hero':(hero,(.32,.87,1))}
names=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(SCENES)
for name in names:
    fn,c=SCENES[name];init(c);fn()
    bpy.context.scene.render.filepath=os.path.join(OUT,name+'.png')
    bpy.ops.render.render(write_still=True)
    print('CHILL_RENDERED',name,flush=True)

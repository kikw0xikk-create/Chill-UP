"""Chill UP v3 — hand-built, scene-specific key art with detailed geometry and materials."""
import os,sys,math,random
from pathlib import Path
src=Path(__file__).with_name('render_cards.py').read_text()
exec(src[:src.index('SCENES=')])
random.seed(978)
OUT=os.environ.get('CHILL_ART_OUT','/tmp/chill-v3')
os.makedirs(OUT,exist_ok=True)
def tex(name,c,metal=0,rough=.3,scale=12,bump=.08,trans=0,emit=0):
    m=mat(name,c,metal,rough,emit); t=m.node_tree; p=t.nodes.get('Principled BSDF')
    p.inputs['Transmission Weight'].default_value=trans;p.inputs['IOR'].default_value=1.44
    n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=4;n.inputs['Roughness'].default_value=.67
    r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.16;r.color_ramp.elements[0].color=(*[x*.50 for x in c],1)
    r.color_ramp.elements[1].position=.88;r.color_ramp.elements[1].color=(*[min(1,x*1.22+.025) for x in c],1)
    t.links.new(n.outputs['Fac'],r.inputs[0]);t.links.new(r.outputs['Color'],p.inputs['Base Color'])
    if bump:
        b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=bump;b.inputs['Distance'].default_value=.085;t.links.new(n.outputs['Fac'],b.inputs['Height']);t.links.new(b.outputs['Normal'],p.inputs['Normal'])
    return m
def path(points,r,m):
    cu=bpy.data.curves.new('Machined spline','CURVE');cu.dimensions='3D';cu.resolution_u=10;cu.bevel_depth=r;cu.bevel_resolution=3
    sp=cu.splines.new('POLY');sp.points.add(len(points)-1)
    for p,v in zip(sp.points,points):p.co=(*v,1)
    o=bpy.data.objects.new('Trim',cu);bpy.context.collection.objects.link(o);o.data.materials.append(m);return o
def text3(t,loc,size,m,rot=(pi/2,0,0),extr=.008):
    cu=bpy.data.curves.new('Lettering','FONT');cu.body=t;cu.align_x='CENTER';cu.align_y='CENTER';cu.size=size;cu.extrude=extr;cu.bevel_depth=.003;cu.resolution_u=7
    try:cu.font=bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',check_existing=True)
    except:pass
    o=bpy.data.objects.new('Lettering',cu);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;cu.materials.append(m);return o
def crystal(loc,size,m,facets=8):
    x,y,z=loc; r=size*.52
    v=[(x+r*cos(a*2*pi/facets),y+r*sin(a*2*pi/facets),z) for a in range(facets)]
    v += [(x+r*.62*cos((a+.5)*2*pi/facets),y+r*.62*sin((a+.5)*2*pi/facets),z+size*.48) for a in range(facets)]
    v += [(x,y,z-size*.5),(x,y,z+size*.63)]
    f=[]
    for a in range(facets):
        b=(a+1)%facets;f +=[(a,b,facets+a),(b,facets+b,facets+a),(2*facets,a,b),(2*facets+1,facets+a,facets+b)]
    o=mesh('Hand-cut gemstone',v,f,m);return o
def starflake(loc,r,m,rot=0):
    x,y,z=loc
    for i in range(6):
        a=i*pi/3+rot
        a1=(x+r*cos(a),y,z+r*sin(a));beam((x,y,z),a1,.025,m)
        bx=x+.63*r*cos(a);bz=z+.63*r*sin(a)
        for t in [-.42,.42]:
            beam((bx,y,bz),(x+.94*r*cos(a+t),y,z+.94*r*sin(a+t)),.018,m)
def plinth(loc,rad,height,m,ringmat):
    x,y,z=loc;cyl((x,y,z),rad,height,m,64,bevel=.06)
    torus((x,y,z+height/2+.011),rad*.91,.022,ringmat)
    for i in range(12):
        a=i*pi/6;sphere((x+rad*.84*cos(a),y+rad*.84*sin(a),z+height/2+.021),(.022,.022,.022),chrome,12)
def tree(x,y,z,sz,m):
    cyl((x,y,z+.25*sz),.07*sz,.5*sz,wood,12)
    for i in range(3):
        q=sz*(.42-i*.065);cone((x,y,z+sz*(.49+i*.28)),q,0,sz*.65,m,7)
        cone((x,y,z+sz*(.55+i*.28)),q*.79,0,sz*.49,white,7)
def snowfall(num=54):
    for i in range(num):
        x=random.uniform(-3.4,3.4);y=random.uniform(-1.4,3.8);z=random.uniform(.22,3.4);r=random.uniform(.012,.036)
        sphere((x,y,z),(r,r,r),frost,12)
def base(accent,cam=(5.4,-8,4.7),target=(0,0,1.1),focal=58):
    global ice, dark, chrome, black, white, glow, purple, gold, red, green, floor, glass, frost, wood, asphalt, amber, sky
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    for m in list(bpy.data.materials):
        if m.users==0:bpy.data.materials.remove(m)
    ice=tex('Glacier surface',(.09,.49,.79),.37,.19,32,.10);chrome=tex('Polished chrome',(.60,.82,.92),.88,.16,39,.035)
    white=tex('Frosted ceramic',(.86,.95,1),.05,.26,35,.07);dark=tex('Midnight enamel',(.018,.056,.125),.43,.27,20,.075)
    black=tex('Midnight rubber',(.009,.015,.028),.1,.38,45,.11);glow=mat('Aurora LED',accent,.1,.18,2.4)
    purple=tex('Amethyst enamel',(.27,.055,.61),.38,.22,31,.06);gold=tex('Champagne alloy',(.88,.45,.10),.85,.19,26,.07)
    red=tex('Berry lacquer',(.72,.045,.10),.36,.22,35,.04);green=tex('Emerald lacquer',(.045,.40,.30),.38,.23,28,.04)
    floor=tex('Cold basalt',(.018,.041,.084),.24,.39,11,.16);glass=tex('Optical ice',(.31,.77,.94),.03,.095,45,.06,.52)
    frost=mat('Ice speck',(.65,.94,1),.08,.24,.35)
    wood=tex('Old carved oak',(.17,.064,.029),.05,.42,8,.28);asphalt=tex('Road frost',(.043,.061,.088),.06,.53,28,.27)
    amber=mat('Warm filament',(.95,.47,.12),.05,.22,3)
    sky=tex('Snow bank',(.45,.65,.81),.02,.37,14,.10)
    cube((0,0,-.17),(100,100,.16),floor,.005)
    scene=bpy.context.scene
    scene.render.engine='CYCLES';scene.cycles.device='CPU';scene.cycles.samples=88;scene.cycles.use_denoising=False;scene.cycles.use_adaptive_sampling=True;scene.cycles.adaptive_threshold=.035
    scene.cycles.max_bounces=7;scene.cycles.transmission_bounces=5;scene.render.resolution_x=768;scene.render.resolution_y=720;scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG';scene.render.film_transparent=False
    scene.world.color=(.035,.04,.055);scene.view_settings.view_transform='AgX';scene.view_settings.look='AgX - Medium High Contrast'
    bpy.ops.object.camera_add(location=cam);camera=bpy.context.object;point_at(camera,target);camera.data.type='PERSP';camera.data.lens=focal;scene.camera=camera
    area((-3.5,-4.8,5.6),1250,(.72,.88,1),3.7,target);area((4.8,1.4,5.0),1750,accent,2.8,target);area((-4.1,2.7,3.2),1250,(.21,.52,1),3.5,target);area((.2,-2.5,1.9),240,(1,.83,.68),2,target)
def upgrade_v3():
    base((.20,.85,1),(4.5,-7.7,4.1),(0,0,1.23),60)
    # stepped architectural exhibition platforms, faceted cut gemstones, optical rings, chrome upward emblem
    plinth((-1.03,.15,.25),.80,.40,dark,ice);plinth((.92,.1,.48),1.02,.86,dark,glow)
    for x,z,sz,m in [(-1.03,.99,1.15,ice),(.92,1.65,1.66,glass)]:
        crystal((x,.10,z),sz,m,10)
        torus((x,.10,z-sz*.20),sz*.69,.027,chrome,(.18,.08,.23))
        for i in range(7):
            a=i*2*pi/7;sphere((x+cos(a)*sz*.60,.10+sin(a)*sz*.60,z+.06*sin(i)),(.032,.032,.032),glow,12)
    for z in [.66,.97,1.28]:
        path([(-.35,-1.13,z),(.0,-1.20,z+.22),(.35,-1.13,z)],.077,chrome)
    for i in range(5):crystal((-1.55+i*.78,1.4,.28),.24+(.13*(i%3)),purple,6)
    snowfall()
def cow_v3():
    base((.29,.68,1),(4.2,-7.5,4.4),(0,0,1.08),60)
    cube((0,0,.03),(2.4,1.2,.09),asphalt,.06)
    for i in range(5):
        cube((-1.95+i*.94,.0,.13),(.23,.033,.009),white,.008)
    for sy in [-1,1]:
        cube((0,sy*1.29,.13),(2.45,.16,.17),sky,.07)
        for x in [-2.0,-.95,.15,1.35,2.1]:
            cube((x,sy*1.46,.21),(.28,.11,.08),white,.04)
    # anatomically expressive plush cow, rounded snout, nostrils, ears, horns, hooves and jacket
    sphere((-.27,.02,.99),(.91,.55,.69),white)
    sphere((.42,-.01,1.09),(.67,.47,.51),white)
    sphere((.66,-.37,1.45),(.55,.45,.58),white)
    pink=tex('Rose silicone',(.81,.37,.45),.02,.34,24,.04);brown=tex('Horn ivory',(.76,.60,.37),.19,.25,20,.03)
    sphere((.87,-.69,1.24),(.48,.34,.31),pink)
    for x in [.65,1.08]:sphere((x,-.968,1.29),(.075,.035,.060),black)
    path([(.72,-.98,1.12),(.85,-1.00,1.07),(1.0,-.98,1.12)],.018,black)
    for x in [.43,.91]:
        sphere((x,-.735,1.60),(.103,.058,.116),black)
        sphere((x+.022,-.783,1.64),(.031,.017,.032),white,16)
    for x in [.33,1.01]:
        sphere((x,-.10,1.76),(.095,.10,.21),brown);cone((x,-.10,1.94),.074,0,.19,brown,12)
    for x in [.16,1.12]:
        o=sphere((x,-.12,1.53),(.285,.115,.145),white);o.rotation_euler[1]=.26 if x<.5 else -.26
        sphere((x,-.21,1.53),(.20,.045,.092),pink)
    for loc,sc in [((-.57,-.46,1.18),(.33,.085,.28)),((.05,.45,1.31),(.28,.095,.34)),((-.78,.35,.84),(.27,.12,.19)),((.49,-.18,.76),(.20,.15,.16))]:
        sphere(loc,sc,black)
    for x in [-.68,.37]:
      for y in [-.31,.38]:
        sphere((x,y,.53),(.17,.18,.38),white)
        cube((x,y,.20),(.15,.16,.12),black,.07)
        path([(x,y-.16,.24),(x,y-.17,.13)],.013,chrome)
    path([(-1.04,.22,1.05),(-1.30,.32,1.15),(-1.45,.38,.9),(-1.40,.41,.76)],.075,white);sphere((-1.40,.40,.70),(.13,.12,.19),black)
    # scarf folds and striped tail, little cones and birch/pine scenery
    torus((.43,-.14,1.05),.47,.085,ice,(0,pi/2,0))
    cube((.32,-.53,.81),(.13,.06,.35),ice,.07,(0,.27,-.12))
    for k in range(4):cube((.32-.025*k,-.596,.56+.122*k),(.13,.02,.018),white,.008)
    for x,y in [(-2,1.25),(1.8,1.4),(-1.8,-1.43)]:
        cone((x,y,.4),.20,.05,.55,red,16);cyl((x,y,.17),.25,.085,black);cyl((x,y,.43),.12,.10,white,24)
    tree(-2.2,1.65,.16,1.0,green);tree(1.95,1.8,.16,1.23,dark);snowfall(45)
def rocket_v3():
    base((.39,.42,1),(4.6,-7.6,4.6),(0,0,1.45),57)
    # polished fuselage seams, panels, window frame, fins, exhaust
    cyl((0,0,1.45),.48,1.45,chrome,64,.0 if False else (0,0,0))
    cone((0,0,2.48),.48,.055,.80,ice,64)
    sphere((0,0,2.88),(.064,.064,.10),chrome)
    for z in [.86,1.01,2.07]:
        torus((0,0,z),.485,.031,dark if z==1.01 else gold)
    for i in range(10):
        a=i*2*pi/10;sphere((cos(a)*.475,sin(a)*.475,1.05),(.026,.026,.026),chrome,12)
    torus((0,-.427,1.83),.23,.085,dark,(pi/2,0,0));torus((0,-.47,1.83),.22,.037,chrome,(pi/2,0,0))
    sphere((0,-.49,1.83),(.187,.069,.187),glass);sphere((-.065,-.545,1.90),(.045,.015,.045),white,16)
    for i in range(3):
        a=i*2*pi/3;ux,uy=cos(a),sin(a);tx,ty=-uy*.065,ux*.065
        v=[(.37*ux+tx,.37*uy+ty,1.46),(.88*ux+tx,.88*uy+ty,.61),(.39*ux+tx,.39*uy+ty,.79),(.37*ux-tx,.37*uy-ty,1.46),(.88*ux-tx,.88*uy-ty,.61),(.39*ux-tx,.39*uy-ty,.79)]
        o=mesh('Machined swept fin',v,[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)],red)
        b=o.modifiers.new('Fin chamfer','BEVEL');b.width=.035;b.segments=3
    cyl((0,0,.67),.36,.25,black,48);torus((0,0,.53),.32,.055,gold)
    cone((0,0,.33),0,.30,.62,amber,32);cone((0,0,.21),0,.13,.42,glow,32)
    # multilayer volumetric white clouds and aurora trails
    for i in range(18):
        a=i*2*pi/18;r=.60+(i%4)*.26;z=.14+(i%3)*.10
        sphere((cos(a)*r,sin(a)*r,z),(.35+(i%3)*.08,.31,.16+(i%4)*.06),white)
    for a in range(5):
        ang=a*2*pi/5;path([(cos(ang)*.38,sin(ang)*.38,.30),(cos(ang)*.70,sin(ang)*.70,.20),(cos(ang)*1.6,sin(ang)*1.6,.15)],.022,glow)
    snowfall(40)
def case_v3():
    base((.24,.83,1),(4.3,-7.3,4.0),(0,0,1.12),61)
    # ornamental frosted chest, inlaid trim, bolts, curved lid, gem filling and ribbon
    cube((0,.03,.62),(1.24,.84,.57),dark,.11)
    cube((0,.03,.16),(1.30,.90,.10),chrome,.045)
    cube((0,.03,1.13),(1.28,.88,.13),ice,.075)
    for x in [-.99,.99]:
        for y in [-.73,.80]:
            cube((x,y,.60),(.105,.085,.49),chrome,.045)
            for z in [.29,.55,.85]:sphere((x,y-.09,z),(.045,.035,.045),gold,16)
    for z in [.31,.96]:
        cube((0,-.826,z),(1.15,.06,.043),gold,.025)
    cube((0,-.885,.67),(.29,.09,.24),chrome,.055);cube((0,-.99,.68),(.18,.03,.15),gold,.05)
    sphere((0,-1.03,.72),(.055,.016,.055),black);cube((0,-1.03,.61),(.032,.016,.071),black,.01)
    for x in [-.76,.76]:
        cube((x,-.87,.72),(.18,.04,.16),ice,.04);starflake((x,-.92,.72),.14,white)
    # angled lid, separate panel and hinge cylinders
    a=-.72;lid=cube((0,.75,1.74),(1.29,.14,.58),dark,.11,(a,0,0))
    cube((0,.63,1.77),(1.17,.065,.49),ice,.10,(a,0,0))
    for x in [-.98,.98]:cube((x,.53,1.74),(.10,.10,.57),chrome,.035,(a,0,0))
    for x in [-.79,.79]:cyl((x,.80,1.18),.13,.37,gold,32,(0,pi/2,0))
    for x,y,z,sz,m in [(0,.18,1.76,.96,glass),(-.65,.1,1.40,.58,purple),(.68,.1,1.52,.62,gold),(-.25,-.28,1.36,.45,chrome),(.3,-.24,1.36,.48,ice)]:
        crystal((x,y,z),sz,m,8)
    for i in range(14):
        an=i*2*pi/14;rad=1.48+(i%3)*.25
        crystal((cos(an)*rad,sin(an)*rad,.17+(i%4)*.15),.12+(i%3)*.09,[ice,glass,gold][i%3],6)
    area((0,0,2.01),180,(.22,.93,1),1.0,(0,-.3,0.5));snowfall()
def storm_v3():
    base((.66,.20,1), (4.4,-7.6,4.1),(0,0,1.3),60)
    # twisted multi-strand sculpture with angular ice debris and luminous fragments
    for k in range(3):
        points=[]
        for i in range(100):
            t=i/99; a=t*3.1*2*pi+k*2*pi/3;r=.24+1.24*t
            points.append((r*cos(a),r*sin(a),.22+2.35*t))
        path(points,.077 if k==0 else .045,[purple,glow,chrome][k])
    crystal((0,0,1.42),1.1,glass,10)
    for i in range(28):
        a=i*2.399;r=.55+(i%7)*.18;z=.35+(i%11)*.19
        o=crystal((cos(a)*r,sin(a)*r,z),.12+(i%5)*.11,[ice,purple,gold,chrome][i%4],6)
        o.rotation_euler=(.2*sin(i),.3*cos(i),a)
    for i in range(3):torus((0,0,.16+i*.06),1.28+i*.16,.018,glow)
    snowfall(45)
def flight_v3():
    base((.23,.64,1),(4.7,-8.6,4.1),(0,0,1.48),57)
    # articulated propeller aircraft, panel seams, glass canopy and undercarriage
    sphere((0,0,1.48),(1.60,.31,.35),white,48);sphere((.82,0,1.48),(.47,.32,.32),ice,48)
    sphere((.28,0,1.76),(.50,.26,.23),glass,40)
    path([(-.15,-.20,1.74),(.18,-.25,1.94),(.62,-.18,1.78)],.024,chrome)
    for y in [-1,1]:
        verts=[(-.36,0,1.45),(.46,0,1.42),(.18,1.64*y,1.39),(-.56,1.42*y,1.40)]
        o=mesh('Swept wing',verts,[(0,1,2,3)],ice);so=o.modifiers.new('Airfoil thickness','SOLIDIFY');so.thickness=.105
        b=o.modifiers.new('Airfoil bevel','BEVEL');b.width=.045;b.segments=3
        beam((-.21,.5*y,1.5),(-.29,1.55*y,1.46),.023,chrome)
        sphere((.16,1.58*y,1.45),(.11,.055,.065),red if y<0 else glow,16)
    cube((-1.22,0,1.63),(.25,.68,.07),ice,.045)
    o=mesh('Tail fin',[(-1.55,0,1.62),(-.94,0,1.60),(-1.43,0,2.18),(-1.70,0,1.91)],[(0,1,2,3)],red);o.modifiers.new('Fin thickness','SOLIDIFY').thickness=.075
    for x in [-.9,-.35,.20,.75]:torus((x,0,1.48),.30,.012,chrome,(0,pi/2,0))
    cyl((1.41,0,1.48),.255,.29,dark,64,(0,pi/2,0));torus((1.57,0,1.48),.26,.04,chrome,(0,pi/2,0));cone((1.71,0,1.48),.13,.03,.27,gold,32,(0,pi/2,0))
    for i in range(3):
        a=i*2*pi/3;beam((1.69,0,1.48),(1.69,.67*cos(a),1.48+.67*sin(a)),.067,black,16);sphere((1.69,.69*cos(a),1.48+.69*sin(a)),(.06,.08,.08),red,16)
    for y in [-.44,.44]:
        beam((0,y,.99),(0,y,.68),.055,chrome);torus((0,y,.60),.16,.065,black,(pi/2,0,0));cyl((0,y,.60),.10,.10,chrome,24,(pi/2,0,0))
    for i in range(20):
        a=i*2.399;r=.7+(i%5)*.37;sphere((cos(a)*r,sin(a)*r,.12+(i%4)*.12),(.41,.34,.26),white)
    snowfall(34)
def manor_v3():
    base((.81,.36,.15),(4.8,-8.6,4.1),(0,0,1.46),59)
    brick=tex('Carved brick',(.10,.10,.16),.15,.48,13,.37)
    cube((0,.38,1.16),(1.58,.65,1.02),brick,.075)
    for row in range(8):
        for j in range(10):
            x=-1.42+j*.31+(.09 if row%2 else 0);z=.23+row*.23
            if abs(x-.93)<.33 or abs(x)<.33 or abs(x+.93)<.33:
                if z<1.6:continue
            cube((x,-.29,z),(.14,.035,.097),dark,.022)
    for x in [-.98,0,.98]:
        cube((x,-.35,.95),(.39,.075,.73),wood,.06)
        cube((x,-.43,.94),(.33,.045,.64),black,.06)
        for j in range(3):cube((x,-.49,.47+j*.33),(.27,.025,.13),wood,.015)
        for x2 in [x-.39,x+.39]:cyl((x2,-.37,1.01),.070,1.55,chrome,12)
        torus((x,-.51,1.47),.31,.038,gold,(pi/2,0,0))
        sphere((x+.19,-.54,.95),(.049,.030,.049),amber,12)
        # ornamental copper lamps
        for sign in [-1,1]:
            if x+sign*.44<-1.7 or x+sign*.44>1.7:continue
            beam((x+sign*.44,-.34,1.42),(x+sign*.44,-.60,1.42),.023,chrome)
            cyl((x+sign*.44,-.60,1.35),.095,.19,amber,6);cone((x+sign*.44,-.60,1.49),.12,0,.12,dark,6)
    for x in [-1.57,1.57]:
        cyl((x,.35,1.38),.27,2.45,brick,12);cone((x,.35,2.89),.37,0,.64,purple,8);torus((x,.35,2.54),.28,.036,chrome)
        sphere((x,.35,3.23),(.047,.047,.047),gold,16)
    cone((0,.40,2.47),1.82,.15,.86,dark,4,(0,0,pi/4))
    # ice roofing shingles, steps and snow
    for row in range(4):
      for j in range(9):cube((-1.36+j*.34,-.48+row*.13,2.15+row*.12),(.15,.10,.035),ice,.016,(-.48,0,0))
    for i in range(3):cube((0,-.95-i*.18,.21-i*.054),(1.38+i*.12,.42,.085),dark,.035)
    for x in [-1.62,-.49,.5,1.63]:sphere((x,-1.04,.20),(.19,.17,.16),gold)
    tree(-2.1,.88,.0,1.31,green);tree(2,.94,.0,1.45,dark);snowfall(65)
def mines_v3():
    base((.16,.91,.76),(4.9,-7.4,5.5),(0,0,.81),62)
    cube((0,.05,.13),(1.87,1.87,.14),dark,.12)
    for j in range(5):
      for i in range(5):
        x=(i-2)*.69;y=(j-2)*.69
        cube((x,y,.36),(.313,.313,.094),ice if (i,j) in [(1,2),(3,3),(2,1)] else dark,.075)
        cube((x,y,.44),(.265,.265,.022),chrome if (i+j)%3==0 else ice,.046)
        for a,b in [(-1,-1),(1,1)]:sphere((x+a*.22,y+b*.22,.47),(.023,.023,.023),glow,12)
    crystal((-.42,.40,1.03),1.22,glass,9);crystal((-.76,.20,.75),.52,chrome,7)
    o=sphere((.75,-.42,.92),(.49,.49,.49),black)
    for i in range(9):
        a=i*2*pi/9;cone((.75+.39*cos(a),-.42+.39*sin(a),.93),.10,.015,.25,chrome,12,(0,pi/2,a))
    cyl((.75,-.42,1.39),.16,.14,gold,24);torus((.75,-.42,1.47),.12,.024,chrome)
    path([(.75,-.42,1.49),(.88,-.43,1.66),(1.03,-.39,1.76)],.044,wood)
    sphere((1.03,-.39,1.76),(.08,.08,.08),amber)
    for i in range(8):
        a=i*pi/4;beam((1.03,-.39,1.76),(1.03+.20*cos(a),-.39+.20*sin(a),1.76+.08*sin(i)),.015,amber,10)
    for i in range(12):
        a=i*2.399;crystal((cos(a)*1.8,sin(a)*1.8,.20),.15+(i%3)*.09,ice,5)
    snowfall(29)
def blackjack_v3():
    base((.29,.48,1),(4.45,-7.9,4.5),(0,0,1.03),60)
    felt=tex('Deep sea felt',(.015,.13,.14),.02,.83,65,.19)
    cyl((0,0,.13),1.9,.27,dark,96,bevel=.09);cyl((0,0,.29),1.77,.045,felt,96);torus((0,0,.34),1.84,.045,gold)
    for x,rank,rot,co in [(-.56,'A',-.12,dark),(.58,'K',.15,red)]:
        cube((x,.16,1.21),(.52,.08,.79),white,.065,(0,rot,0))
        cube((x,.068,1.21),(.46,.018,.72),ice,.035,(0,rot,0))
        cube((x,.043,1.21),(.40,.010,.66),white,.025,(0,rot,0))
        text3(rank,(x-.24,-.01,1.67),.26,co)
        text3('♠' if rank=='A' else '♥',(x,-.01,1.18),.57,co)
        text3(rank,(x+.24,-.01,.75),.21,co)
    for x,y,count,m in [(-1.05,-.65,5,purple),(.84,-.74,4,ice),(.34,-1.15,2,gold)]:
        for i in range(count):
            z=.37+i*.085;cyl((x,y,z),.32,.075,m,48);torus((x,y,z+.04),.27,.018,chrome)
            for j in range(8):
                a=j*pi/4;cube((x+.307*cos(a),y+.307*sin(a),z),(.025,.037,.031),white,.011,(0,0,a))
        text3('◈',(x,y,.42+count*.085),.18,white,(0,0,0),.004)
    path([(-1.32,-.34,.34),(-.97,.47,.34),(0,.70,.34),(.97,.47,.34),(1.32,-.34,.34)],.023,glow)
    snowfall(23)
def plinko_v3():
    base((.55,.29,1),(4.2,-8.0,4.5),(0,0,1.40),60)
    cube((0,.43,1.38),(1.4,.17,1.28),dark,.14)
    cube((0,.23,1.37),(1.26,.035,1.17),ice,.10)
    for x in [-1.31,1.31]:cube((x,.08,1.38),(.07,.12,1.23),chrome,.04)
    cube((0,.08,2.59),(1.36,.12,.07),chrome,.035);cube((0,.08,.15),(1.36,.12,.10),chrome,.035)
    for row in range(8):
      for j in range(row+2):
        x=(j-(row+1)/2)*.264;z=2.34-row*.239
        cyl((x,.136,z),.042,.16,chrome,16,(pi/2,0,0),.012)
        sphere((x,.045,z),(.047,.025,.047),white,16)
    for j in range(9):
        x=(j-4)*.28;cube((x,-.015,.38),(.125,.22,.11),[purple,gold,red,green,ice,green,red,gold,purple][j],.033)
        cube((x,-.257,.38),(.097,.014,.063),chrome,.016)
    sphere((.22,-.06,1.96),(.15,.15,.15),glow);path([(.02,-.06,2.47),(-.18,-.07,2.19),(.22,-.06,1.96)],.018,glow)
    for x in [-.98,.98]:
        cube((x,.52,.085),(.23,.45,.12),dark,.06)
        for y in [.2,.7]:sphere((x,y,.24),(.034,.034,.034),chrome,12)
    for i in range(18):
        a=i*2.399;sphere((1.55*cos(a),.66+1.55*sin(a),.2+(i%7)*.28),(.018,.018,.018),frost,12)
def merge_v3():
    base((.72,.22,.64),(4.6,-7.8,4.5),(0,0,1.1),62)
    # three distinct collectible objects: gift with tied bow, snow-globe, jewel ring, candy
    cube((-.94,.18,.57),(.58,.57,.53),purple,.12)
    for z in [.18,1.00]:cube((-.94,.18,z),(.61,.60,.08),chrome,.04)
    cube((-.94,.18,1.12),(.66,.65,.14),ice,.09)
    cube((-.94,-.42,.66),(.14,.03,.51),gold,.026);cube((-.94,.18,1.25),(.14,.60,.03),gold,.026)
    for x,angle in [(-1.22,-.35),(-.66,.35)]:
        o=torus((x,.18,1.43),.23,.065,gold,(pi/2,angle,0));o.scale=(1.15,.70,1.15)
    sphere((-.94,.18,1.39),(.12,.10,.09),gold)
    plinth((.73,.27,.25),.69,.28,dark,chrome);sphere((.73,.27,.91),(.58,.58,.58),glass,48)
    tree(.73,.27,.40,.54,green)
    for i in range(9):sphere((.73+.35*cos(i*2.4),.27+.35*sin(i*2.4),.57+(i%5)*.13),(.027,.027,.027),white,12)
    torus((.18,-.86,.45),.48,.095,gold,(pi/2,.27,0));crystal((.18,-.84,1.02),.58,glass,10)
    for i in range(5):
        a=i*2*pi/5;crystal((.18+.26*cos(a),-.84+.12*sin(a),.90),.16,ice,6)
    for x,y in [(-1.63,.98),(.0,1.38),(1.57,.82)]:crystal((x,y,.24),.4,ice,6)
    snowfall()
def arena_v3():
    base((.17,.86,.98),(4.5,-7.6,5.4),(0,0,.85),60)
    cyl((0,.10,.22),1.93,.36,dark,96,bevel=.11);torus((0,.10,.43),1.88,.055,chrome);torus((0,.10,.44),1.73,.027,glow)
    for i,m in enumerate([ice,purple,green,gold,red,purple]):
        a0=2*pi*i/6+.027;a1=2*pi*(i+1)/6-.027
        v=[(.27*cos(a0),.1+.27*sin(a0),.43),(.27*cos(a1),.1+.27*sin(a1),.43)]
        v +=[(1.64*cos(a1-(a1-a0)*j/14),.1+1.64*sin(a1-(a1-a0)*j/14),.43) for j in range(15)]
        o=mesh('Inset sector',v,[tuple(range(len(v)))],m);s=o.modifiers.new('Thickness','SOLIDIFY');s.thickness=.12;b=o.modifiers.new('Soft sector edge','BEVEL');b.width=.028;b.segments=3
        a=(a0+a1)/2;sphere((1.12*cos(a),.1+1.12*sin(a),.52),(.105,.105,.069),chrome,20)
        for j in range(3):cube((1.58*cos(a),.1+1.58*sin(a),.52+j*.003),(.06,.06,.025),glow,.02,(0,0,a))
    for i in range(24):
        a=i*pi/12;beam((1.75*cos(a),.1+1.75*sin(a),.43),(1.85*cos(a),.1+1.85*sin(a),.43),.021,white)
    sphere((0,.1,.81),(.47,.47,.47),glass,48);torus((0,.1,.81),.48,.029,glow)
    starflake((0,-.36,.81),.27,chrome)
    for i in range(14):
        a=i*2.399;crystal((cos(a)*2.1,.1+sin(a)*2.1,.18),.12+(i%4)*.07,ice,6)
    snowfall(34)
def hero_v3():
    base((.26,.82,1),(4.6,-8.9,4.6),(0,0,1.42),57)
    # multi-layered solid ice cube, crystalline frost fractures, chrome sculptural snowflake and snow landscape.
    cube((0,.08,1.30),(1.04,1.04,1.04),glass,.21,(.08,.13,.18))
    cube((.01,.08,1.30),(.84,.84,.84),ice,.18,(.08,.13,.18))
    for x,z in [(-.42,.78),(.44,1.45),(-.24,1.87)]:crystal((x,-.88,z),.48,chrome,7)
    starflake((0,-1.04,1.34),.87,chrome,.08)
    for k in range(6):
        a=k*pi/3;gem(cos(a)*1.5,.4+sin(a)*1.4,.28,.42,glass)
    for i in range(8):
        a=i*2.399;path([(cos(a)*.1,-.99,.45+i*.20),(cos(a)*.45,-1.00,.55+i*.23),(cos(a)*.73,-.98,.51+i*.23)],.011,white)
    for x,y,sz in [(-2.0,1.3,1.27),(-1.64,1.55,.94),(1.85,1.2,1.23),(2.15,1.69,.83)]:tree(x,y,0,sz,green)
    for k in range(4):cone((-2.5+k*1.67,2.70,1.02),.91,0,2.15,sky,5)
    snowfall(90)
scenes={'upgrade':upgrade_v3,'cow':cow_v3,'rocket':rocket_v3,'cases':case_v3,'storm':storm_v3,'flight':flight_v3,'manor':manor_v3,'mines':mines_v3,'blackjack':blackjack_v3,'plinko':plinko_v3,'merge':merge_v3,'arena':arena_v3,'hero':hero_v3}
names=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(scenes)
for name in names:
    scenes[name]()
    bpy.context.scene.render.filepath=os.path.join(OUT,name+'.png')
    bpy.ops.render.render(write_still=True)
    print('CHILL_V3_RENDERED',name,flush=True)

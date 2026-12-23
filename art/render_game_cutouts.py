"""Transparent Blender sprite renders for the visual-only frontend animations."""
from pathlib import Path
src=Path(__file__).with_name('render_cards_v3.py').read_text()
exec(src[:src.index("scenes={'upgrade'")])
OUT=os.environ.get('CHILL_ART_OUT','/tmp/chill-cutouts');os.makedirs(OUT,exist_ok=True)
def clear_stage(accent,cam,target,lens):
 base(accent,cam,target,lens)
 for obj in bpy.context.scene.objects:
    if obj.type=='MESH':obj.hide_render=True
 scene=bpy.context.scene
 scene.render.film_transparent=True;scene.render.resolution_x=640;scene.render.resolution_y=640;scene.cycles.samples=88
def rocket_sprite():
 clear_stage((.42,.51,1),(4.7,-8.5,4.0),(0,0,1.52),73)
 cyl((0,0,1.45),.48,1.45,chrome,64);cone((0,0,2.48),.48,.055,.80,ice,64);sphere((0,0,2.88),(.064,.064,.10),chrome)
 for z in [.86,1.01,2.07]:torus((0,0,z),.485,.031,dark if z==1.01 else gold)
 for i in range(10):
    a=i*2*pi/10;sphere((cos(a)*.475,sin(a)*.475,1.05),(.026,.026,.026),chrome,12)
 torus((0,-.427,1.83),.23,.085,dark,(pi/2,0,0));torus((0,-.47,1.83),.22,.037,chrome,(pi/2,0,0));sphere((0,-.49,1.83),(.187,.069,.187),glass);sphere((-.065,-.545,1.90),(.045,.015,.045),white,16)
 for i in range(3):
    a=i*2*pi/3;ux,uy=cos(a),sin(a);tx,ty=-uy*.065,ux*.065
    v=[(.37*ux+tx,.37*uy+ty,1.46),(.88*ux+tx,.88*uy+ty,.61),(.39*ux+tx,.39*uy+ty,.79),(.37*ux-tx,.37*uy-ty,1.46),(.88*ux-tx,.88*uy-ty,.61),(.39*ux-tx,.39*uy-ty,.79)]
    o=mesh('Decorative fin',v,[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)],red);b=o.modifiers.new('Edge bevel','BEVEL');b.width=.035;b.segments=3
 cyl((0,0,.67),.36,.25,black,48);torus((0,0,.53),.32,.055,gold);cone((0,0,.33),0,.30,.62,amber,32);cone((0,0,.21),0,.13,.42,glow,32)
def cow_sprite():
 clear_stage((.29,.68,1),(4.2,-7.5,3.8),(0,0,1.10),66)
 pink=tex('Rose silicone',(.81,.37,.45),.02,.34,24,.04);brown=tex('Horn ivory',(.76,.60,.37),.19,.25,20,.03)
 sphere((-.27,.02,.99),(.91,.55,.69),white);sphere((.42,-.01,1.09),(.67,.47,.51),white);sphere((.66,-.37,1.45),(.55,.45,.58),white);sphere((.87,-.69,1.24),(.48,.34,.31),pink)
 for x in [.65,1.08]:sphere((x,-.968,1.29),(.075,.035,.060),black)
 path([(.72,-.98,1.12),(.85,-1.00,1.07),(1.0,-.98,1.12)],.018,black)
 for x in [.43,.91]:
    sphere((x,-.735,1.60),(.103,.058,.116),black);sphere((x+.022,-.783,1.64),(.031,.017,.032),white,16)
 for x in [.33,1.01]:
    sphere((x,-.10,1.76),(.095,.10,.21),brown);cone((x,-.10,1.94),.074,0,.19,brown,12)
 for x in [.16,1.12]:
    o=sphere((x,-.12,1.53),(.285,.115,.145),white);o.rotation_euler[1]=.26 if x<.5 else -.26
    sphere((x,-.21,1.53),(.20,.045,.092),pink)
 for loc,sc in [((-.57,-.46,1.18),(.33,.085,.28)),((.05,.45,1.31),(.28,.095,.34)),((-.78,.35,.84),(.27,.12,.19)),((.49,-.18,.76),(.20,.15,.16))]:sphere(loc,sc,black)
 for x in [-.68,.37]:
    for y in [-.31,.38]:
        sphere((x,y,.53),(.17,.18,.38),white);cube((x,y,.20),(.15,.16,.12),black,.07)
 path([(-1.04,.22,1.05),(-1.30,.32,1.15),(-1.45,.38,.9),(-1.40,.41,.76)],.075,white);sphere((-1.40,.40,.70),(.13,.12,.19),black)
 torus((.43,-.14,1.05),.47,.085,ice,(0,pi/2,0));cube((.32,-.53,.81),(.13,.06,.35),ice,.07,(0,.27,-.12))
 for k in range(4):cube((.32-.025*k,-.596,.56+.122*k),(.13,.02,.018),white,.008)
def plane_sprite():
 clear_stage((.23,.64,1),(4.7,-8.6,4.4),(0,0,1.48),62)
 sphere((0,0,1.48),(1.60,.31,.35),white,48);sphere((.82,0,1.48),(.47,.32,.32),ice,48);sphere((.28,0,1.76),(.50,.26,.23),glass,40)
 path([(-.15,-.20,1.74),(.18,-.25,1.94),(.62,-.18,1.78)],.024,chrome)
 for y in [-1,1]:
    verts=[(-.36,0,1.45),(.46,0,1.42),(.18,1.64*y,1.39),(-.56,1.42*y,1.40)]
    o=mesh('Wing',verts,[(0,1,2,3)],ice);so=o.modifiers.new('Airfoil thickness','SOLIDIFY');so.thickness=.105;b=o.modifiers.new('Airfoil bevel','BEVEL');b.width=.045;b.segments=3
    beam((-.21,.5*y,1.5),(-.29,1.55*y,1.46),.023,chrome);sphere((.16,1.58*y,1.45),(.11,.055,.065),red if y<0 else glow,16)
 cube((-1.22,0,1.63),(.25,.68,.07),ice,.045);o=mesh('Tail fin',[(-1.55,0,1.62),(-.94,0,1.60),(-1.43,0,2.18),(-1.70,0,1.91)],[(0,1,2,3)],red);o.modifiers.new('Fin thickness','SOLIDIFY').thickness=.075
 for x in [-.9,-.35,.20,.75]:torus((x,0,1.48),.30,.012,chrome,(0,pi/2,0))
 cyl((1.41,0,1.48),.255,.29,dark,64,(0,pi/2,0));torus((1.57,0,1.48),.26,.04,chrome,(0,pi/2,0));cone((1.71,0,1.48),.13,.03,.27,gold,32,(0,pi/2,0))
 for i in range(3):
    a=i*2*pi/3;beam((1.69,0,1.48),(1.69,.67*cos(a),1.48+.67*sin(a)),.067,black,16);sphere((1.69,.69*cos(a),1.48+.69*sin(a)),(.06,.08,.08),red,16)
 for y in [-.44,.44]:
    beam((0,y,.99),(0,y,.68),.055,chrome);torus((0,y,.60),.16,.065,black,(pi/2,0,0));cyl((0,y,.60),.10,.10,chrome,24,(pi/2,0,0))
for name,fn in [('rocket-sprite',rocket_sprite),('cow-sprite',cow_sprite),('flight-sprite',plane_sprite)]:
 fn();bpy.context.scene.render.filepath=os.path.join(OUT,name+'.png');bpy.ops.render.render(write_still=True);print('CHILL_SPRITE_RENDERED',name,flush=True)

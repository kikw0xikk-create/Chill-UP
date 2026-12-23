"""Original fictional NFT-gift concept art — not real Telegram assets or tokens."""
from pathlib import Path
src=Path(__file__).with_name('render_cards_v3.py').read_text()
exec(src[:src.index("scenes={'upgrade'")])
OUT=os.environ.get('CHILL_ART_OUT','/tmp/chill-nfts');os.makedirs(OUT,exist_ok=True)
def crown():
    base((.72,.47,.12),(4.1,-7.2,3.8),(0,0,1.08),65)
    plinth((0,0,.24),1.27,.39,dark,chrome)
    torus((0,0,.75),.99,.105,gold);torus((0,0,1.05),.97,.055,chrome)
    for i in range(8):
        a=i*pi/4;r=.97
        # articulated crown prongs with rivets and gem encrustation
        t=a+pi/8
        vs=[(r*cos(a),r*sin(a),.77),(r*cos(t),r*sin(t),1.12),(r*.87*cos(t),r*.87*sin(t),1.84),(r*cos(a+pi/4),r*sin(a+pi/4),.77)]
        o=mesh('Crown prong',vs,[(0,1,2,3)],gold);so=o.modifiers.new('Thickness','SOLIDIFY');so.thickness=.12;b=o.modifiers.new('Bevel','BEVEL');b.width=.048;b.segments=4
        gem(r*.97*cos(t),r*.97*sin(t),1.78,.31,glass if i%2 else purple)
        sphere((r*cos(a),r*sin(a),.94),(.084,.084,.084),ice,24)
        sphere((r*cos(a),r*sin(a),.72),(.055,.055,.055),chrome,16)
    for i in range(24):
        a=i*pi/12;sphere((cos(a)*1.02,sin(a)*1.02,.72),(.035,.035,.035),glow,12)
    crystal((0,0,1.17),.82,ice,9);snowfall(42)
def rose():
    base((.84,.19,.40),(4.2,-7.5,4.2),(0,0,1.05),65)
    plinth((0,0,.2),1.1,.29,dark,gold)
    # individual curled rose petals, layered helical form
    petalmat=tex('Rose satin',(.60,.025,.13),.18,.27,44,.075)
    for ring,(n,r,z) in enumerate([(6,.27,1.58),(9,.48,1.48),(12,.75,1.26),(13,.94,1.08)]):
        for i in range(n):
            a=2*pi*i/n+ring*.24;verts=[]
            for row in range(7):
                t=row/6
                for col in range(9):
                    u=(col/8-.5)*2;rr=r*(.45+.56*t)-.10*u*u;zz=z+t*.56+.18*sin(pi*t)-.13*u*u
                    aa=a+u*(.29+.21*t)+.17*t
                    verts.append((rr*cos(aa),rr*sin(aa),zz))
            faces=[]
            for row in range(6):
                for col in range(8):
                    k=row*9+col;faces.append((k,k+1,k+10,k+9))
            o=mesh('Curved rose petal',verts,faces,petalmat)
            m=o.modifiers.new('Subsurface smooth','SUBSURF');m.levels=2;m.render_levels=2
            o.modifiers.new('Physical thickness','SOLIDIFY').thickness=.025
            for p in o.data.polygons:p.use_smooth=True
    beam((0,0,.30),(0,0,1.33),.10,green)
    for side in [-1,1]:
        sp=mesh('Leaf',[(0,0,.65),(side*.36,.0,.87),(side*.71,.05,.80),(side*.38,-.16,.60)],[(0,1,2,3)],green)
        sp.modifiers.new('Thickness','SOLIDIFY').thickness=.035
        path([(0,0,.65),(side*.35,-.06,.73),(side*.71,.05,.80)],.015,chrome)
    for i in range(8):
        a=i*pi/4;crystal((1.25*cos(a),1.25*sin(a),.23),.19+(i%3)*.10,glass,6)
    snowfall(34)
def bear():
    base((.30,.76,1),(4.3,-7.6,4.2),(0,0,1.27),65)
    fur=tex('Polar plush',(.78,.89,.98),.02,.58,72,.25)
    bluefur=tex('Icy velvet scarf',(.04,.40,.65),.08,.48,42,.14)
    pink=tex('Nose velvet',(.42,.18,.24),.03,.44,48,.09)
    plinth((0,0,.18),1.15,.25,dark,ice)
    sphere((0,0,.94),(.68,.53,.76),fur,48);sphere((0,-.04,1.96),(.70,.56,.67),fur,48)
    for x in [-.53,.53]:
        sphere((x,.06,2.50),(.28,.18,.25),fur);sphere((x,-.10,2.50),(.17,.032,.15),pink,24)
        sphere((x,-.35,.47),(.32,.44,.28),fur)
        sphere((x,-.70,.47),(.22,.075,.17),bluefur)
        o=sphere((x*1.35,-.03,1.18),(.27,.29,.49),fur);o.rotation_euler[1]=-.27 if x>0 else .27
        sphere((x*.65,-.54,2.03),(.083,.043,.098),black);sphere((x*.65+.018,-.576,2.06),(.025,.013,.028),white,16)
    sphere((0,-.65,1.75),(.34,.22,.26),white);sphere((0,-.86,1.83),(.125,.057,.085),black)
    path([(-.13,-.86,1.67),(0,-.90,1.62),(.13,-.86,1.67)],.019,black)
    torus((0,0,1.42),.59,.10,bluefur)
    cube((.25,-.53,1.13),(.15,.077,.40),bluefur,.07,(0,-.23,-.10))
    for j in range(5):cube((.21+.025*j,-.615,.81+j*.13),(.15,.015,.022),white,.008)
    for i in range(10):
        a=i*2*pi/10;crystal((cos(a)*1.28,sin(a)*1.28,.22),.15+.09*(i%3),ice,6)
    snowfall()
def globe():
    base((.30,.72,1),(4.1,-7.1,3.9),(0,0,1.30),65)
    plinth((0,0,.31),1.05,.48,wood,gold)
    torus((0,0,.60),.94,.035,chrome);torus((0,0,.11),.97,.05,gold)
    # globe intentionally clear, inner miniature alpine landscape
    m=mat('Clear globe glass',(.73,.92,.99),.02,.065);p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Transmission Weight'].default_value=.92
    sphere((0,0,1.58),(1.0,1.0,1.0),m,64)
    cyl((0,0,.70),.75,.10,white,64)
    for x,y,z in [(-.42,.23,.70),(.46,.20,.70),(0,.48,.70)]:tree(x,y,z,.72,green)
    cube((0,-.29,.94),(.29,.24,.22),wood,.03);cone((0,-.29,1.25),.39,0,.38,ice,4,(0,0,pi/4))
    cube((0,-.55,.97),(.12,.02,.11),amber,.02)
    for i in range(28):
        a=i*2.399;r=.24+(i%6)*.08;z=.85+(i%11)*.11
        sphere((cos(a)*r,sin(a)*r,z),(.023,.023,.023),white,12)
    snowfall(26)
def watch():
    base((.75,.46,.20),(4.0,-7.2,5.0),(0,0,.98),66)
    plinth((0,0,.23),1.24,.34,dark,chrome)
    # sculptural wristwatch face and articulated metal links
    torus((0,0,.92),.83,.17,gold,(0,0,0));cyl((0,0,1.0),.78,.16,dark,64)
    cyl((0,0,1.10),.69,.035,green,64);torus((0,0,1.16),.71,.043,chrome)
    for i in range(12):
        a=i*pi/6;beam((.52*cos(a),.52*sin(a),1.14),(.62*cos(a),.62*sin(a),1.14),.029,gold)
    for i in range(60):
        a=i*pi/30;beam((.645*cos(a),.645*sin(a),1.14),(.66*cos(a),.66*sin(a),1.14),.006,white,8)
    beam((0,0,1.18),(.37*cos(1.0),.37*sin(1.0),1.18),.026,gold);beam((0,0,1.19),(.52*cos(2.1),.52*sin(2.1),1.19),.018,white)
    sphere((0,0,1.18),(.051,.051,.030),chrome,16)
    for sgn in [-1,1]:
        for i in range(4):
            y=sgn*(.73+i*.25);z=.94-(i*.085)
            cube((0,y,z),(.41,.13,.09),gold,.047)
            for x in [-.27,.27]:cube((x,y,z+.08),(.12,.105,.032),chrome,.022)
    cyl((.86,0,1.0),.15,.22,gold,32,(0,pi/2,0));snowfall(28)
def crystal_main():
    base((.18,.85,1),(4.3,-7.7,3.9),(0,0,1.29),65)
    plinth((0,.0,.26),1.10,.42,ice,chrome)
    crystal((0,0,1.54),1.82,glass,12)
    for i in range(7):
        a=i*2*pi/7;r=1.03
        crystal((r*cos(a),r*sin(a),.58),.38+(i%3)*.12,[ice,purple,chrome][i%3],6)
    for j in range(2):torus((0,0,1.35+j*.21),1.18+j*.08,.025,glow,(.27,.20,.1*j))
    snowfall(42)
nfts={'nft-crown':crown,'nft-rose':rose,'nft-bear':bear,'nft-globe':globe,'nft-watch':watch,'nft-crystal':crystal_main}
for name,fn in nfts.items():
    fn();scene=bpy.context.scene
    scene.render.resolution_x=720;scene.render.resolution_y=720;scene.cycles.samples=88
    scene.render.filepath=os.path.join(OUT,name+'.png');bpy.ops.render.render(write_still=True)
    print('CHILL_NFT_RENDERED',name,flush=True)

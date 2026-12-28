"""Kerala roadside architecture and a stage carriage. Front is +Z."""
import os, sys, random
sys.path.insert(0,os.path.dirname(__file__))
from studio import Part,paint,reset,export,sin,cos,pi,tau
random.seed(34)

def house():
    reset()
    timber=paint('Teak','512d1a',0,.35)
    trim=paint('Carved edging','a85328')
    wall=paint('Limewash','ffe6af')
    green=paint('Jade','136458')
    stone=paint('Laterite','723e2b')
    warm=paint('Lamplight','ffad49',0,.4,2.8)
    clay=[paint('Tile'+str(i),c,0,.52) for i,c in enumerate(['b94b28','a94224','ca522c','8d3720'])]
    p=Part('Plinth and verandah')
    box=p.box
    box(stone,(0,.2,0),(7.4,.4,5.6))
    box(timber,(0,.415,0),(7.5,.09,5.7))
    box(wall,(0,1.71,-.54),(6.9,2.54,4.2))
    box(trim,(0,.64,-.54),(6.96,.3,4.26))
    for i in range(3):
        box(stone,(0,.07+i*.13,3.28-.18*i),(2.27-.12*i,.14,.36))
    for x in [-3.43,-1.18,1.18,3.43]:
        p.lathe(timber,[(.17,.43),(.17,.62),(.12,.67),(.12,.8),(.15,.86),(.096,.94),(.088,2.32),(.162,2.41),(.112,2.45),(.15,2.6)],(x,0,2.62),12)
        for y in [.83,2.4,2.55]:
            p.lathe(trim,[(.15,y-.04),(.173,y),(.15,y+.04)],(x,0,2.62),12)
        for s in [-1,1]:
            if abs(x+s*.55)<3.7:
                p.tube(timber,[(x,2.05,2.62),(x+s*.15,2.32,2.62),(x+s*.56,2.62,2.62)],.082,6)
    box(timber,(0,2.69,2.62),(7.28,.24,.24))
    for s in [-1,1]:
        for y in [.54,1.09]:
            box(timber,(s*2.3,y,2.62),(2.25,.085,.15))
        for i in range(10):
            p.lathe(trim,[(.05,.56),(.035,.75),(.065,.84),(.028,.93),(.04,1.08)],(s*(1.38+i*.203),0,2.62),7)
    for s in [-1,1]:
        box(timber,(s*.34,1.48,1.58),(.67,2.08,.11))
        for y in [.93,1.87]:
            box(trim,(s*.34,y,1.65),(.53,.76,.045))
            box(timber,(s*.34,y,1.68),(.42,.66,.035))
        box(green,(s*.74,1.48,1.63),(.1,2.12,.16))
    box(warm,(0,2.58,1.61),(1.4,.19,.06))
    for i in range(-4,5): box(timber,(i*.16,2.58,1.65),(.035,.21,.05))
    def window(x,z,side):
        def panel(mat,u,y,v,a,b,c):
            if side: box(mat,(x+side*v,y,z+u),(c,b,a))
            else: box(mat,(x+u,y,z+v),(a,b,c))
        panel(timber,0,1.75,.032,1.54,1.49,.16)
        panel(warm,0,1.75,.134,1.34,1.24,.06)
        for i in range(-4,5): panel(timber,i*.156,1.75,.18,.036 if i else .084,1.3,.04)
        for i in [1.08,1.53,2,2.42]:panel(timber,0,i,.18,1.5,.06,.09)
        for s in [-1,1]:
            panel(green,s*.98,1.75,.11,.4,1.41,.09)
            for j in range(12):panel(timber,s*.98,1.18+.1*j,.17,.3,.038,.04)
            panel(trim,0,1.75+s*.77,.14,1.73,.115,.26)
    for s in [-1,1]:
        window(s*2.04,1.56,0)
        window(s*3.45,-.55,s)
    p.finish(.012)
    p=Part('Mangalore clay hipped roof')
    # Four trapezoidal slopes, overlapping convex pans individually clipped to each hip.
    for side in range(4):
        a=side*pi/2
        edge,run=(4.22,3.47) if side%2==0 else (3.47,4.22)
        def pt(u,d,h=0):
            v=run-d
            return (u*cos(a)+v*sin(a),2.65+.57*d+h,v*cos(a)-u*sin(a))
        p.add(timber,[pt(-edge,0),pt(edge,0),pt(edge-3.47,3.47),pt(-edge+3.47,3.47)],[(0,1,2,3)])
        for row in range(12):
            d=row*3.47/12
            w=edge-d
            for col in range(-int(w/.235)-1,int(w/.235)+1):
                if col*.235>=w or (col+1)*.235<=-w:continue
                rows=[]
                for k in [0,1]:
                    r=min(d+k*.31,3.46)
                    rows.append([pt(max(r-edge,min(edge-r,(col+i*.25)*.235)),r,.055+.039*sin(i*pi/4)-.025*k) for i in range(5)])
                p.grid(random.choice(clay),rows)
        for y in [-.09,-.015]:
            p.tube(trim if y<-.08 else timber,[pt(-edge,0,y),pt(edge,0,y)],.073,6)
        p.tube(clay[1],[pt(-edge,0,.087),pt(-edge+3.47,3.47,.087)],.103,10)
        for i in range(int(edge*6)):
            u=-edge+.18+i/3
            p.tube(timber,[pt(u,.45,-.17),pt(u,-.035,-.14)],.052,5)
    p.tube(clay[2],[(-.88,4.716,0),(.88,4.716,0)],.114,10)
    # Ridge finials and a timber lattice above the entrance.
    for s in [-1,1]:
        p.lathe(trim,[(.105,0),(.095,.17),(.036,.245),(.001,.33)],(.79*s,4.72,0),10)
        p.tube(timber,[(s*1.46,2.65,3.48),(0,3.83,3.48)],.09,6)
        p.add(clay[1],[(s*1.5,2.65,3.51),(0,3.86,3.51),(0,3.86,1.4)],[(0,1,2)])
    for i in range(-9,10):
        x=i*.14
        p.tube(trim,[(x,2.66,3.42),(x,3.81-.8*abs(x),3.42)],.038,6)
    p.finish()
    export('tharavadu','buildings')

house()

def bus():
    reset()
    red=paint('Vermilion','c22019',.2,.32)
    cream=paint('Ivory','ffdc92',.15,.4)
    yellow=paint('Ochre','ffb634',.1,.38)
    glass=paint('Windscreen','133441',.32,.15)
    rubber=paint('Rubber','18171c',0,.65)
    chrome=paint('Steel','b9c8c6',.72,.21)
    lamp=paint('Headlamp','ffe0a9',.1,.16,5)
    blink=paint('Indicator','ff7022',.1,.24,1.5)
    p=Part('Coachwork')
    box=p.box
    box(red,(0,1.11,0),(2.39,1.36,8.6))
    box(rubber,(0,.47,0),(1.74,.44,7.87))
    box(cream,(0,2.22,0),(2.38,1.33,8.59))
    box(red,(0,2.994,0),(2.43,.34,8.66))
    box(cream,(0,3.18,0),(2.45,.115,8.72))
    box(red,(0,3.009,4.38),(2.48,.085,.34))
    box(rubber,(0,.5,4.32),(2.49,.22,.18))
    box(chrome,(0,.57,4.41),(2.43,.045,.05))
    for s in [-1,1]:
        box(rubber,(s*.573,2.164,4.306),(1.135,1.29,.055))
        box(glass,(s*.573,2.164,4.339),(1.06,1.208,.025))
        for j in range(10):
            z=-3.87+j*.858
            box(rubber,(s*1.2,2.19,z),(.045,1.194,.807))
            box(glass,(s*1.224,2.2,z),(.02,1.10,.76))
            for y in [1.86,1.97,2.46]:
                box(chrome,(s*1.25,y,z),(.022,.024,.82))
            box(cream,(s*1.207,1.14,z),(.03,.29,.858))
            box(red,(s*1.23,2.69,z),(.04,.078,.78))
        for y,mat in [(.56,chrome),(1.46,yellow),(1.53,cream),(2.86,chrome)]:
            box(mat,(s*1.215,y,0),(.06,.05,8.57))
        box(cream,(s*.874,1.14,4.317),(.64,.29,.043))
        box(rubber,(s*.914,.875,4.346),(.53,.32,.065))
        box(yellow,(s*1.184,.95,3.51),(.1,.69,.886))
    box(rubber,(0,1.04,4.35),(1.27,.68,.133))
    box(yellow,(0,.51,4.46),(.58,.162,.025))
    p.finish(.028)
    p=Part('Mirrors roof rack grille lights and wheels')
    for j in range(7):
        p.box(chrome,(0,.79+j*.083,4.43),(1.16,.023,.032))
    for s in [-1,1]:
        for x in [.81,1.043]:
            for z,r,m in [(4.394,.11,chrome),(4.409,.086,lamp)]:
                p.tube(m,[(s*x,.89,z-.03),(s*x,.89,z)],r,24)
        p.tube(blink,[(s*1.09,1.22,4.33),(s*1.09,1.22,4.38)],.069,16)
        p.tube(chrome,[(s*1.1,2.81,4.31),(s*1.44,2.74,4.44),(s*1.46,2.43,4.46)],.025)
        p.box(rubber,(s*1.46,2.36,4.46),(.215,.427,.115))
        p.tube(rubber,[(s*.76,1.54,4.39),(s*.52,2.1,4.39)],.016)
        p.tube(rubber,[(s*.96,2.03,4.39),(s*.22,2.18,4.39)],.02)
        for z in [-3,-1,1,3]:
            p.tube(chrome,[(s*.99,3.22,z),(s*.99,3.49,z)],.028)
            p.tube(chrome,[(0,3.34,z),(s*.99,3.34,z)],.028)
        for y in [3.35,3.49]:
            p.tube(chrome,[(s*.99,y,-3.37),(s*.99,y,3.38)],.025)
        for z in [-2.7,2.66]:
            p.tube(rubber,[(s*1.2,.535,z),(s*1.234,.535,z)],.53,32)
            p.tube(rubber,[(s*1.0,.461,z),(s*1.279,.461,z)],.461,32)
            p.tube(chrome,[(s*1.267,.461,z),(s*1.29,.461,z)],.288,32)
            p.tube(red,[(s*1.28,.461,z),(s*1.3,.461,z)],.21,24)
            p.tube(chrome,[(s*1.28,.461,z),(s*1.34,.461,z)],.106,16)
    p.finish()
    export('stage-carriage','vehicles')

bus()

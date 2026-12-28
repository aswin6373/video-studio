"""Small batched mesh builder. Coordinates are metres, Y up, +Z towards the viewer."""
import bpy, os, sys, json
from math import cos, sin, tau, pi
from mathutils import Vector

folder = os.path.abspath(sys.argv[sys.argv.index('--')+1])
outputs = {}
materials = {}

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.file_preview_type = "NONE"
    materials.clear()

def color(code):
    return tuple(((int(code[k:k+2],16)/255+.055)/1.055)**2.4 for k in (0,2,4))+(1,)

def paint(name, code, metal=0, rough=.54, emission=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bs = m.node_tree.nodes.get('Principled BSDF').inputs
    bs['Base Color'].default_value = m.diffuse_color = color(code)
    bs['Metallic'].default_value = metal
    bs['Roughness'].default_value = rough
    if emission:
        bs['Emission Color'].default_value = color(code)
        bs['Emission Strength'].default_value = emission
    materials[name] = m
    return name

class Part:
    def __init__(self, name):
        self.name, self.v, self.f, self.m, self.s = name, [], [], [], []

    def add(self, mat, points, faces, smooth=False):
        start = len(self.v)
        self.v.extend((x,-z,y) for x,y,z in points)
        for face in faces:
            self.f.append(tuple(start+i for i in face))
            self.m.append(mat)
            self.s.append(smooth)

    def grid(self, mat, rows, loop=False, smooth=True):
        n = len(rows[0])
        faces = []
        for i in range(len(rows)-1):
            for j in range(n if loop else n-1):
                a,b = i*n+j,i*n+(j+1)%n
                faces.append((a,b,b+n,a+n))
        self.add(mat,[p for row in rows for p in row],faces,smooth)

    def lathe(self, mat, xy, center=(0,0,0), n=48, flute=0):
        x,y,z = center
        def point(r,h,t):
            r *= 1+flute*cos(12*t)
            return (x+r*sin(t),y+h,z+r*cos(t))
        self.grid(mat,[[point(r,h,i*tau/n) for i in range(n)] for r,h in xy],True)

    def tube(self, mat, path, radius, n=8, caps=True):
        path = list(map(Vector,path))
        rows = []
        up = None
        for i,p in enumerate(path):
            axis = (path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
            if up is None:
                up = axis.orthogonal().normalized()
            side = axis.cross(up).normalized()
            up = side.cross(axis).normalized()
            r = radius if isinstance(radius,(int,float)) else radius[i]
            rows.append([p+r*(up*cos(t*tau/n)+side*sin(t*tau/n)) for t in range(n)])
        # The profile winds around the path for outward normals.
        self.grid(mat, rows,True)
        if caps:
            self.add(mat,rows[0],[range(n-1,-1,-1)])
            self.add(mat,rows[-1],[range(n)])

    def box(self, mat, pos, size):
        x,y,z = pos
        a,b,c = [v/2 for v in size]
        self.add(mat,[(x+i*a,y+j*b,z+k*c) for k in (-1,1) for j in (-1,1) for i in (-1,1)],
                 [(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(1,3,7,5),(0,4,6,2)])

    def finish(self, bevel=0):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.v, [], self.f)
        indices = list(dict.fromkeys(self.m))
        for mat in indices:
            mesh.materials.append(materials[mat])
        mesh.polygons.foreach_set('material_index',[indices.index(m) for m in self.m])
        mesh.polygons.foreach_set('use_smooth',self.s)
        mesh.update()
        obj = bpy.data.objects.new(self.name,mesh)
        bpy.context.collection.objects.link(obj)
        if bevel:
            mod = obj.modifiers.new('Edge highlights','BEVEL')
            mod.width,mod.segments,mod.limit_method = bevel,2,'ANGLE'
        return obj

def export(name, category):
    blend, glb = name+'.blend',name+'.glb'
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(folder,blend))
    bpy.ops.export_scene.gltf(filepath=os.path.join(folder,glb),export_format='GLB',
                              export_apply=True,export_cameras=False,export_lights=False)
    outputs[blend] = 'blender/source-models/'+blend
    outputs[glb] = 'assets/models/'+category+'/'+glb
    with open(os.path.join(folder,'output.json'),'w') as f:
        json.dump(outputs,f,indent=2)

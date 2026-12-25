import bpy, bmesh, math
bpy.ops.wm.read_factory_settings(use_empty=True)
bm = bmesh.new()
fits = [0.0, 0.1, 0.15, 0.2, 0.25, 0.3]
# base plate
bmesh.ops.create_cube(bm, size=1.0)
for v in bm.verts: v.co.x *= 6*14; v.co.y *= 16; v.co.z *= 2; v.co.z += 1
for i, f in enumerate(fits):
    x = -6*14/2 + 7 + 14*i
    r = (8.0 + f) / 2
    g = bmesh.ops.create_cone(bm, cap_ends=True, segments=64, radius1=r, radius2=r, depth=7.0)
    for v in g["verts"]: v.co.x += x; v.co.z += 2 + 3.5
    # tip chamfer
    g2 = bmesh.ops.create_cone(bm, cap_ends=True, segments=64, radius1=r, radius2=r - 0.5, depth=0.5)
    for v in g2["verts"]: v.co.x += x; v.co.z += 9.25
    # notches under each pin to read the size: i+1 notches
    for k in range(i + 1):
        n = bmesh.ops.create_cube(bm, size=1.0)
        for v in n["verts"]: v.co.x = v.co.x * 1.0 + x - 3 + 1.6 * k; v.co.y = v.co.y * 2.0 + 6.5; v.co.z = v.co.z * 1.0 + 2.4
me = bpy.data.meshes.new("t"); bm.to_mesh(me)
ob = bpy.data.objects.new("bearing_fit_test", me); bpy.context.collection.objects.link(ob)
# union via remesh-free boolean: use voxel? simpler: export as-is (overlapping shells are fine for slicers)
bpy.context.view_layer.objects.active = ob; ob.select_set(True)
bpy.ops.wm.stl_export(filepath=""+__import__("os").path.abspath("bearing_fit_test_608.stl")+"", export_selected_objects=True)
# test

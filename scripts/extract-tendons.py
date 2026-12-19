"""Run inside Blender 4.4 with automatic scripts disabled. See TENDONS.md."""
import sys
import bpy
import numpy as np

out = {}
for obj in bpy.data.objects:
    if obj.type != "MESH" or "Muscles" not in {c.name for c in obj.users_collection}:
        continue
    materials = [slot.name for slot in obj.material_slots]
    if not materials or set(materials).intersection({"", "Cartilage", "Ligament"}):
        continue
    mesh = obj.data
    mesh.calc_loop_triangles()
    faces = np.empty(3 * len(mesh.loop_triangles), dtype=np.int32)
    mesh.loop_triangles.foreach_get("vertices", faces)
    faces = faces.reshape(-1, 3)
    if not len(faces):
        continue
    material = np.empty(len(faces), dtype=np.int32)
    mesh.loop_triangles.foreach_get("material_index", material)
    tendon = np.array(materials)[material] == "Tendon"
    if tendon.all() and not obj.name.startswith(("Calcaneal tendon.", "Tendon of extensor digitorum longus.")):
        continue
    coords = np.empty(3 * len(mesh.vertices), dtype=np.float32)
    mesh.vertices.foreach_get("co", coords)
    matrix = np.array(obj.matrix_world)
    world = coords.reshape(-1, 3) @ matrix[:3, :3].T + matrix[:3, 3]
    # In Blender both sides may share one mesh under a reflected transform.
    if np.linalg.det(matrix[:3, :3]) < 0:
        faces = faces[:, [0, 2, 1]]
    out[obj.name] = world[:, [0, 2, 1]] * [1, 1, -1]
    out[obj.name + "/faces"] = faces
    out[obj.name + "/tendon"] = tendon

np.savez(sys.argv[-1], **out)

"""Pack Z-Anatomy tendon material regions without moving or inventing vertices."""
import gzip
import json
import sys
from hashlib import sha256
from pathlib import Path

import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree

out = Path(__file__).resolve().parents[1] / "public/models"
source = np.load(sys.argv[1])
parts, chunks, concepts = [], [], []
blob = bytearray()


def split_regions(faces, vertices):
    # Group faces sharing mesh vertices. Tiny disconnected flecks stay with
    # their closest region on this same muscle, never a separate labelled tendon.
    if not len(faces):
        return []
    graph = coo_matrix((np.ones(faces.size), (faces.ravel(), np.roll(faces, 1, axis=1).ravel())),
                       shape=(len(vertices), len(vertices)))
    _, labels = connected_components(graph, directed=False)
    groups = labels[faces[:, 0]]
    ids, counts = np.unique(groups, return_counts=True)
    keep = ids[counts >= 12]
    if len(keep) < 2:
        return [faces]
    main = np.isin(groups, keep)
    if not main.all():
        centers = vertices[faces].mean(axis=1)
        nearest = cKDTree(centers[main]).query(centers[~main])[1]
        groups[~main] = groups[main][nearest]
    return [faces[groups == label] for label in keep]


def flush():
    stem = 'za-' + sha256(blob).hexdigest()[:16] + '.bin'
    compressed = gzip.compress(blob, compresslevel=6, mtime=0)
    (out / stem).write_bytes(blob)
    (out / (stem + '.gz')).write_bytes(compressed)
    chunks.append(dict(url='/models/'+stem, bytes=len(blob),
                       gzip='/models/'+stem+'.gz', gzipBytes=len(compressed)))
    blob.clear()


def append(values, dtype):
    while len(blob) % 4:
        blob.append(0)
    offset = len(blob)
    blob.extend(values.astype(dtype).tobytes())
    return offset


def pack(key, name, system, vertices, normals, faces):
    if len(blob) > 4000000:
        flush()
    used, indices = np.unique(faces.ravel(), return_inverse=True)
    xyz = vertices[used].astype('<f4')
    # Source object and vertex membership identify a patch independent of load order.
    identity = key.encode() + system.encode() + used.astype('<u4').tobytes()
    uid = 'za1-' + sha256(identity).hexdigest()[:16]
    parts.append(dict(id=uid, name=name, conceptId=uid, system=system, sourceObject=key,
                      chunk=len(chunks), positions=append(xyz, '<f4'),
                      normals=append(np.rint(normals[used]*32767), '<i2'),
                      indices=append(indices, '<u4'), vertexCount=len(used),
                      indexCount=faces.size, bounds=np.round([xyz.min(0), xyz.max(0)], 8).tolist()))
    concepts.append(dict(id=uid, name=name, elements=[uid]))


for key in sorted(k for k in source.files if '/' not in k):
    v, f, mask = source[key], source[key+'/faces'], source[key+'/tendon']
    side = 'Left ' if key.endswith('.l') else 'Right ' if key.endswith('.r') else ''
    label = (key[:-2] if side else key).strip('()').lower()
    cross = np.cross(v[f[:, 1]]-v[f[:, 0]], v[f[:, 2]]-v[f[:, 0]])
    normals = np.zeros_like(v)
    for column in f.T:
        np.add.at(normals, column, cross)
    normals /= np.maximum(1e-15, np.linalg.norm(normals, axis=1, keepdims=True))
    if not mask.all():
        pack(key, (side+label).capitalize(), 'muscular', v, normals, f[~mask])
    regions = split_regions(f[mask], v)
    for i, region in enumerate(regions):
        name = side + (label if mask.all() else label.removesuffix(' muscle') + ' tendon')
        if len(regions) > 1:
            name += ' · region ' + str(i+1)
        pack(key, name.capitalize(), 'tendon', v, normals, region)
    assert sum(len(group) for group in regions) == mask.sum()
flush()
triangles = sum(p['indexCount']//3 for p in parts)
atlas = dict(version='Z-Anatomy 4a317a3 · Recovere 1', parts=parts, chunks=chunks,
             triangles=triangles, concepts=concepts)
(out/'tendons.json').write_text(json.dumps(atlas, separators=(',', ':')),encoding='utf8')
print(len(parts), sum(p['system']=='tendon' for p in parts), triangles)

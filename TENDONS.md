# Tendon atlas

Open **Systems → Tendon atlas**, then switch the Muscles layer off to see only the blue regions. Search for a structure such as “flexor carpi radialis” or “rectus femoris”, select an individual region and use **Isolate structure** or **Mark symptom**. Choose Body, Muscles or Skeleton to return to the original model. Body History opens the appropriate reference automatically.

## Model selection

| Source | Terms and coverage | Decision |
| --- | --- | --- |
| [BodyParts3D 4.0](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html) | CC BY 4.0. Four independently named tendon meshes in the existing release. | Keep the original catalogue, coordinates, IDs and binary files unchanged. |
| [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy/blob/4a317a3b751835be3f4dcbc5550d3b7cd2cb8e97/Readme.md) | CC BY-SA 4.0. The Blender atlas includes face-level tendon material assignments on muscle objects across the body. | Use a separate, attributed CC BY-SA dataset. The shape and pose differ from the existing atlas. |
| [SPL Knee Atlas](https://www.openanatomy.org/atlas-pages/atlas-spl-knee.html) | MRI-derived regional model with tendons and ligaments. The source points to 3D Slicer License section B. | Possible knee reference for later comparison. No geometry imported or redistribution clearance assumed. |

See [asset credits](public/ATTRIBUTION.md). The supplemental model contains 460 muscle meshes and 402 tendon regions from 233 tendon-bearing objects. Its 10 chunks transfer about 23 MB compressed on first selection. The viewer loads only the active model's geometry. No build-time dependency on Blender or Python is required for normal app use.

### Limits and verification

- Only actual triangles assigned the Tendon material qualify. A material slot alone is insufficient. Supraspinatus and subscapularis lack assigned tendon faces in this version. No geometry has been inferred for missing insertions.
- Blue can include broad tendinous sheets. A continuous patch can include multiple slips, and several patches can belong to one tendon. Numbers are mesh identifiers, not anatomical subdivisions. Isolated patches are surfaces and may have open edges. Independent anatomical review is still needed before relying on individual boundaries.
- A saved point belongs to a single mesh and atlas. The supplemental IDs use a za1- prefix and depend on source object, tissue and vertex membership. Keep the source pinned. A future dataset or topology change requires a migration or retaining the original model for saved markers. Coordinates are never projected between references.
- To check compatibility, mark an Achilles point on the existing Muscles preset. In Tendon atlas mark a wrist tendon. Toggle muscles off and back on, rotate, reload, and open both entries via Body History → Show structure. Confirm each entry selects the correct source, side and surface.

## Regenerating the assets

Download [Z-Anatomy.zip](https://raw.githubusercontent.com/Z-Anatomy/Models-of-human-anatomy/4a317a3b751835be3f4dcbc5550d3b7cd2cb8e97/Z-Anatomy.zip) and verify SHA-256 e029688545627bd0214b269e1063143abb580aad72b2c2445d6d8a9a0d9da736. Extract Z-Anatomy/Startup.blend outside the repository. With Blender 4.4 and a Python environment containing NumPy and SciPy, run from the repository root using absolute paths for the temporary files.

```sh
blender -b --disable-autoexec /tmp/Z-Anatomy/Startup.blend --python-exit-code 1 -P scripts/extract-tendons.py -- /tmp/muscles.npz
python scripts/pack-tendons.py /tmp/muscles.npz
node scripts/validate-atlas.mjs
node --experimental-strip-types scripts/validate-interactions.mjs
```

The extractor reads raw mesh data in the Muscles collection, omits ligament, cartilage and ambiguous all-tendon objects, and retains the explicitly named calcaneal and extensor digitorum longus tendons. The packer uses vertex connectivity within each source object. Components below 12 faces stay with the nearest larger patch on that object to avoid creating targets from tiny fragments. It preserves triangle positions and checks the tendon face count. Inspect changed region IDs and remove obsolete generated chunks before committing a new export.

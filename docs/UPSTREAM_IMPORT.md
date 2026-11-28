# Human Atlas import

Imported from https://github.com/ashemag/human-atlas at commit `1c38bf35c254a891200d3cedecfd57abebe83d8d` for Recovere issue #1.

## Scope

The upstream `app/`, `components/`, `hooks/`, `lib/`, `web/`, `public/`, and `scripts/` trees are copied unchanged, together with package manifests, TypeScript/Vite configuration, deployment configuration, and ignore rules. There is no renderer refactor, rebranding, dependency upgrade, or Recovere feature code in this import. The upstream package name remains `anatomy-studio`.

Recovere's original LICENSE and product architecture are retained. Its original README is preserved as `docs/PRODUCT_VISION.md`; the root README now explains running and licensing the application. The upstream README and original MIT license are preserved separately. These documentation changes are the only intended differences from the upstream file set.

## Anatomy assets

All browser-ready assets in the pinned upstream revision are copied, including the atlas manifest, 15 binary geometry chunks, and their gzip variants. `public/ATTRIBUTION.md` is unchanged. Geometry has not been regenerated or further modified by Recovere.

Upstream does not bundle the original `isa_BP3D_4.0_obj_99.zip` archive or the original English relationship tables and preparation intermediates. These are only needed to rebuild geometry, not to run the viewer. Obtain them from the official BodyParts3D source linked in the attribution and follow upstream's conversion instructions if rebuilding is required. No runtime asset is omitted from this import.

The female Human Reference Atlas assets mentioned in the attribution are historical and are not part of the pinned upstream release. They have not been added to Recovere.

## Application structure

Vite serves `web/`, whose React entry mounts the existing application in `app/`. Three.js rendering and component picking remain in `app/scene.tsx`; pointer tap handling and exploded layouts retain upstream behavior. Public geometry is loaded locally from `public/models/`. The existing state and optional WebMCP integration remain intact.

The upstream interaction validator imports TypeScript directly. On earlier Node 22 versions, invoke it with `--experimental-strip-types`, as shown in Recovere's README.

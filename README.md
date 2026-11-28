# Recovere

Recovere is a recovery and movement-learning prototype. This first implementation imports the existing [Human Atlas](https://github.com/ashemag/human-atlas) explorer by ashemag without changing its renderer or interface. Symptom markers, assessments, video recommendations, and session persistence are planned, not implemented.

## Run locally

Requires Node.js 22.13 or newer and npm. No API keys or accounts are required.

```sh
npm install
npm run dev
```

Open http://localhost:3016. The viewer supports orbit, zoom, structure selection, anatomical system filters, search, isolation, and exploded views. Anatomy geometry is included; no separate asset download is needed.

For a reproducible install, use `npm ci`. Build with `npm run build`; static output is in `dist/`.

## Validate

```sh
npm run check
node scripts/validate-atlas.mjs
node --experimental-strip-types scripts/validate-interactions.mjs
npm run build
```

The explicit type-stripping flag supports the interaction validator's TypeScript imports on earlier Node 22 versions. Browser checks should also cover loading, selection, search, isolation, system controls, orbit/zoom, explosion, and mobile layout.

## Source and licenses

- Application source, configuration, dependencies, and browser assets are imported from Human Atlas commit `1c38bf35c254a891200d3cedecfd57abebe83d8d`.
- The original Human Atlas MIT license is preserved verbatim in [licenses/HUMAN-ATLAS-MIT.txt](licenses/HUMAN-ATLAS-MIT.txt). Recovere's existing [LICENSE](LICENSE) is retained.
- Anatomy assets under `public/models/` are BodyParts3D data, copyright The Database Center for Life Science, distributed under CC BY 4.0, **not** the application MIT license. The original [anatomy attribution](public/ATTRIBUTION.md) includes source links and adaptation details and remains available in the viewer.
- [Import notes](docs/UPSTREAM_IMPORT.md) document provenance and optional source assets not bundled upstream. [Upstream README](docs/HUMAN_ATLAS_README.md) preserves the original documentation; its relative links refer to the upstream repository layout.

## Product direction

The intended loop is **Locate → Describe → Test → Intervene → Retest → Learn**. See the preserved [product vision](docs/PRODUCT_VISION.md) and [product architecture](docs/PRODUCT_ARCHITECTURE.md). Issue #2 is next: precise mesh-local symptom targeting and local persistence. The broader curated fitness video library follows targeting and body history.

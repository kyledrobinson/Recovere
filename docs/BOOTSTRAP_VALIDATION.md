# Bootstrap validation

Validated on Windows with Node.js 22.16.0 on 2026-09-08.

- `npm install`: passed.
- `npm ci`: passed after stopping the dev server (Windows locks native dependency binaries while Vite is running).
- `npm run check`: passed.
- `node scripts/validate-atlas.mjs`: passed; 2,234 meshes, 3,432 concept mappings, 2,288,268 triangles, and all binary buffers verified.
- `node --experimental-strip-types scripts/validate-interactions.mjs`: passed; desktop/mobile layout packing, search/inspection contracts, tap, drag, multitouch state, cancellation, and empty-view checks.
- `npm run build`: passed.
- `npm run dev`: launches the viewer on port 3016.
- Chromium desktop smoke checks: complete model loading, femur search, left-femur selection and isolation, clear selection, Skeleton preset (296 visible pieces), 100% explosion, direct mesh selection in the exploded inventory, reset, mouse orbit, and scroll zoom. No browser console errors.
- Mobile viewport check at 390×844: isolated femur remains visible above the readable detail drawer and controls. This is browser viewport emulation, not physical-device or touch-hardware testing.

## Inherited findings

`npm audit` reports 11 vulnerabilities: 1 low, 2 moderate, and 8 high. Direct dependencies in the report include Vite, vinext, react-server-dom-webpack, @cloudflare/vite-plugin, and wrangler. Dependencies and the original lockfile remain unchanged to keep issue #1 a faithful import. Dependency remediation needs a separate reviewed change before a production rollout.

Vite warns that the generated JavaScript chunk exceeds 500 kB (approximately 916 kB uncompressed, 264 kB gzip). The build succeeds; code splitting was not introduced in this import.

During direct picking, the upstream manifest labels part `FJ1410` / `FMA22552` as "Right fibularis longus" with system `skeletal`. The UI consequently shows it in Skeleton and supplies the generic bone-system description. This source-data naming/classification inconsistency is preserved, not corrected or clinically validated here. Audit relevant structure mappings before building symptom targeting on them.

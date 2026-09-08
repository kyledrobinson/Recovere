# Recovere

Recovere is an interactive recovery and movement-learning prototype built around a targetable 3D anatomy atlas.

The first product loop is:

**Locate → Describe → Test → Intervene → Retest → Learn**

Users should be able to select an anatomical structure, pinpoint the exact location of pain/fatigue/tightness on the 3D surface, describe what provokes it, try a guided movement or recovery intervention, then record whether the original symptom improved.

## Core goals

- Targetable 3D muscles, tendons, ligaments, bones, joints and other relevant structures.
- Surface-level pain/fatigue markers tied to a specific anatomical structure and 3D point.
- Complaint types such as pain, fatigue, tightness, weakness, tingling and stiffness.
- Structured symptom intake: intensity, sensation, duration, depth, triggers and functional limitations.
- Curated fitness/physiotherapy video library with creators, body regions, movements, goals, contraindications and before/after tests.
- Test → intervention → retest sessions that record what actually helped the user.
- Future camera-based movement analysis for measurable form feedback and joint-angle tracking.
- Longitudinal personal body map showing recurring and resolved issues.

## Anatomy foundation

Recovere is intended to build on the open-source [Human Atlas](https://github.com/ashemag/human-atlas) project by ashemag. Human Atlas provides the high-performance interactive anatomy renderer and the BodyParts3D-derived anatomy dataset.

Human Atlas application code is MIT licensed. Anatomy data attribution/licensing must be preserved separately according to the upstream project.

## Product boundary

Recovere should not present a clicked structure as a diagnosis. A marker means **“symptom reported near/on this selected structure”** until the assessment process provides additional evidence. The application is a learning, tracking and guided self-assessment tool rather than a replacement for a licensed clinician or emergency medical care.

## Milestone 1

1. Bootstrap the Human Atlas renderer into this repository.
2. Preserve anatomy attribution and upstream notices.
3. Add Recovere complaint/session domain models.
4. Add target mode: select structure → place exact 3D symptom marker.
5. Add symptom drawer for pain/fatigue/tightness/weakness/tingling.
6. Persist sessions locally for prototype testing.
7. Add a curated video schema and seed content.

## Working data model

A symptom marker belongs to both an anatomical structure and an exact point on its rendered mesh.

```ts
interface SymptomMarker {
  id: string;
  structureId: string;
  structureName: string;
  conceptId?: string;
  system: string;
  side?: 'left' | 'right' | 'midline' | 'unknown';
  localPosition: [number, number, number];
  surfaceNormal?: [number, number, number];
  complaint: {
    types: ('pain' | 'fatigue' | 'tightness' | 'weakness' | 'tingling' | 'stiffness')[];
    intensity: number;
    sensations: string[];
    depth?: 'surface' | 'deep' | 'uncertain';
    provokedBy: string[];
    notes?: string;
  };
}
```

## Status

Initial product architecture is being established. The next code milestone is importing the Human Atlas renderer and wiring its mesh-selection events into Recovere's symptom-marker workflow.

# Recovere product architecture

## Primary interaction

The 3D body is the application's primary navigation surface.

1. User rotates/zooms the body.
2. User selects a structure or region.
3. Recovere isolates/highlights nearby relevant anatomy.
4. User places an exact symptom marker on the selected mesh.
5. User describes the complaint.
6. Recovere proposes an appropriate movement check or educational intervention from curated content.
7. User performs the intervention.
8. User repeats the original test and records better / same / worse plus measurable changes when available.
9. Result becomes part of the user's body history.

## Anatomy layers relevant to recovery

Priority visibility filters:

- Muscles
- Tendons
- Ligaments / connective tissue
- Skeleton
- Nerves
- Body surface

Users should not need anatomical vocabulary. Search and selection can use friendly body-region labels while retaining the precise upstream structure ID underneath.

## Symptom marker semantics

A marker records **where a person experiences a symptom**, not what tissue has been clinically diagnosed as injured.

Markers support:

- pain
- fatigue
- tightness
- weakness
- stiffness
- tingling / pins and needles
- numbness

Each marker may have multiple complaint types.

## Assessment state

```ts
export interface AssessmentSession {
  id: string;
  startedAt: string;
  markers: SymptomMarker[];
  functionalGoals: string[];
  tests: MovementTestResult[];
  interventions: InterventionResult[];
  status: 'intake' | 'testing' | 'intervention' | 'retest' | 'complete';
}
```

## Intervention content

Curated videos are structured knowledge, not a flat playlist.

```ts
export interface RecoveryVideo {
  id: string;
  title: string;
  creator: string;
  sourceUrl: string;
  bodyRegions: string[];
  structures?: string[];
  complaintTypes: string[];
  movementPatterns: string[];
  interventionTypes: ('mobility' | 'strength' | 'motor-control' | 'self-massage' | 'education' | 'recovery')[];
  equipment: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  testBefore?: string;
  retestAfter?: string;
  cautions?: string[];
  reviewed?: boolean;
}
```

Potential curated sources include licensed physiotherapists, sports medicine clinicians, strength coaches and educators. Creator credentials and content provenance should be stored rather than treating every video as equally authoritative.

## Movement camera architecture

Camera coaching is a later layer, not required for the first anatomy prototype.

Browser camera → pose landmarks → deterministic measurements → exercise rules → concise observations → optional AI explanation.

Prefer measurable observations such as joint angles, timing, displacement and symmetry over unsupported causal statements such as “this muscle is weak.”

## Safety routing

Before exercise recommendations, intake should screen for symptoms that warrant urgent or clinician-led evaluation. The UI should be capable of stopping the self-guided flow and directing the user toward appropriate professional care rather than attempting to reason through every complaint.

## Product modules

- **Atlas** — anatomy exploration and symptom targeting
- **Assess** — complaint intake and functional context
- **Test** — baseline movement and symptom measurements
- **Relieve** — mobility, strengthening, massage and recovery interventions
- **Retest** — compare original movement/symptom after intervention
- **Plan** — build the next session from recorded response
- **Learn** — curated expert video/content library
- **History** — longitudinal body map and outcomes

## Immediate implementation sequence

### M1 — Anatomy foundation
Import the upstream Human Atlas application and confirm the renderer runs unchanged.

### M2 — Recovere domain layer
Add symptom/session/video TypeScript types without changing rendering behavior.

### M3 — Target mode
Extend mesh picking so the hit includes structure ID, local intersection position and surface normal. Render a marker anchored to that point.

### M4 — Complaint drawer
On marker placement, collect complaint type, 0–10 intensity, sensation, depth, trigger, duration and notes.

### M5 — Local persistence
Persist prototype sessions in localStorage/IndexedDB.

### M6 — Curated content
Add video data and filtering by body region, complaint, movement and intervention type.

### M7 — Test/retest
Create the first end-to-end recovery session.

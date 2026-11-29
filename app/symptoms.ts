export const symptomTypes = ['pain', 'fatigue', 'tightness', 'weakness', 'tingling', 'stiffness'] as const;
export type SymptomType = typeof symptomTypes[number];
type Vector = [number, number, number];

export interface SurfaceAnchor {
  structureId: string;
  conceptId: string;
  structureName: string;
  point: Vector;
  normal: Vector;
}

export interface SymptomMarker extends SurfaceAnchor {
  id: string;
  type: SymptomType;
  intensity: number;
  notes: string;
  recordedAt?: string;
}

export const markerStorageKey = 'recovere.symptom-markers.v1';

function isVector(value: unknown): value is Vector {
  return Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
}

export function readMarkers(): SymptomMarker[] {
  const data: unknown = JSON.parse(localStorage.getItem(markerStorageKey) ?? '[]');
  if (!Array.isArray(data)) throw new Error('Invalid marker data');
  return data.filter((marker): marker is SymptomMarker =>
    !!marker && typeof marker.id === 'string' && typeof marker.structureId === 'string' &&
    typeof marker.conceptId === 'string' && typeof marker.structureName === 'string' &&
    isVector(marker.point) && isVector(marker.normal) && symptomTypes.includes(marker.type) &&
    Number.isInteger(marker.intensity) && marker.intensity >= 0 && marker.intensity <= 10 &&
    typeof marker.notes === 'string'
  );
}

export function recordedTime(marker: SymptomMarker): number | null {
  if (typeof marker.recordedAt !== 'string') return null;
  const time = Date.parse(marker.recordedAt);
  return Number.isFinite(time) ? time : null;
}

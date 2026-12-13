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

export interface SymptomAssessment {
  onset: string;
  movement: string;
  range: string;
  sensation: string;
}

export interface MovementTrial {
  movement: string;
  before: number;
  intervention?: {description: string; videoId?: string};
  after?: number;
}

function isRating(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 10;
}

function validTrial(value: MovementTrial | undefined): value is MovementTrial {
  if (!value || typeof value.movement !== 'string' || !value.movement.trim() || !isRating(value.before)) return false;
  const intervention = value.intervention;
  if (intervention !== undefined && (!intervention || typeof intervention.description !== 'string' ||
    !intervention.description.trim() || (intervention.videoId !== undefined && typeof intervention.videoId !== 'string'))) return false;
  return value.after === undefined || (intervention !== undefined && isRating(value.after));
}

export interface SymptomMarker extends SurfaceAnchor {
  id: string;
  type: SymptomType;
  intensity: number;
  notes: string;
  recordedAt?: string;
  assessment?: SymptomAssessment;
  trial?: MovementTrial;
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
  ).map(marker => {
    if (!validTrial(marker.trial)) {
      const {trial: _invalidTrial,...record} = marker;
      marker = record;
    }
    const assessment = marker.assessment;
    if (!assessment || Object.values({
      onset:assessment.onset,movement:assessment.movement,range:assessment.range,sensation:assessment.sensation
    }).some(value => typeof value !== 'string' || !value.trim())) {
      const {assessment: _invalid,...record} = marker;
      return record;
    }
    return marker;
  });
}

export function recordedTime(marker: SymptomMarker): number | null {
  if (typeof marker.recordedAt !== 'string') return null;
  const time = Date.parse(marker.recordedAt);
  return Number.isFinite(time) ? time : null;
}

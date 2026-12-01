export const proportionAxes = ['width','height','depth'] as const;
export type BodyProportions = Record<typeof proportionAxes[number],number>;
export const defaultProportions: BodyProportions = {width:100,height:100,depth:100};
export const proportionsKey = 'recovere.body-proportions.v1';

export function readProportions(): BodyProportions {
  try {
    const stored = JSON.parse(localStorage.getItem(proportionsKey) ?? 'null');
    if (stored && proportionAxes.every(axis=>Number.isInteger(stored[axis]) && stored[axis]>=80 && stored[axis]<=120)) {
      return {width:stored.width,height:stored.height,depth:stored.depth};
    }
  } catch {
    // A blocked or invalid preference should never prevent the atlas from loading.
  }
  return defaultProportions;
}

import type { BodyState, MuscleId } from "body-muscles";

export type CustomGroup = {
  id: string;
  name: string;
  muscleIds: MuscleId[];
  createdAt: number;
};

const STORAGE_KEY = "body-muscles-playground-custom-groups";

export function loadCustomGroups(): CustomGroup[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CustomGroup[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (g) =>
        g &&
        typeof g.id === "string" &&
        typeof g.name === "string" &&
        Array.isArray(g.muscleIds),
    );
  } catch {
    return [];
  }
}

export function persistCustomGroups(groups: CustomGroup[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(groups));
}

export function selectedMuscleIds(state: BodyState): MuscleId[] {
  return Object.entries(state)
    .filter(([, part]) => part?.selected)
    .map(([id]) => id)
    .sort();
}

export function isMuscleSetFullySelected(
  muscleIds: MuscleId[],
  state: BodyState,
): boolean {
  if (muscleIds.length === 0) return false;
  return muscleIds.every((id) => state[id]?.selected);
}

export function sameMuscleSet(a: MuscleId[], b: MuscleId[]): boolean {
  if (a.length !== b.length) return false;
  const sortedB = [...b].sort();
  return [...a].sort().every((id, i) => id === sortedB[i]);
}
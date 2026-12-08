import type { BodyState, MuscleId } from "body-muscles";

export function toggleMuscle(
  prev: BodyState,
  id: MuscleId,
  intensity: number,
): BodyState {
  const cur = prev[id];
  const selected = !cur?.selected;
  if (!selected) {
    const next = { ...prev };
    delete next[id];
    return next;
  }
  return {
    ...prev,
    [id]: { intensity, selected: true },
  };
}

/** Toggle highlight for an arbitrary set of muscles (custom or library groups). */
export function toggleMuscleSet(
  prev: BodyState,
  muscleIds: MuscleId[],
  intensity: number,
): BodyState {
  if (muscleIds.length === 0) return prev;

  const anySelected = muscleIds.some((id) => prev[id]?.selected);
  const next = { ...prev };

  for (const id of muscleIds) {
    if (anySelected) {
      delete next[id];
    } else {
      next[id] = { intensity, selected: true };
    }
  }

  return next;
}

/** Clear all highlights, then select only the given muscles. */
export function replaceMuscleSelection(
  _prev: BodyState,
  muscleIds: MuscleId[],
  intensity: number,
): BodyState {
  const next: BodyState = {};
  for (const id of muscleIds) {
    next[id] = { intensity, selected: true };
  }
  return next;
}
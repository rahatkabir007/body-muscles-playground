import { MUSCLE_GROUPS } from "body-muscles";

/** Keys from the library’s built-in groups (used for bulk select). */
export const LIBRARY_GROUP_KEYS = Object.keys(MUSCLE_GROUPS) as Array<
  keyof typeof MUSCLE_GROUPS
>;

/** Shorter labels for the demo UI. */
export const GROUP_LABELS: Record<string, string> = {
  "Head & Neck": "Head & neck",
  Shoulders: "Shoulders",
  Arms: "Arms",
  Chest: "Chest",
  Back: "Back",
  Abdominals: "Abs",
  Legs: "Legs",
  "Hands & Feet": "Hands & feet",
};

export function muscleIdsForGroup(groupKey: string): string[] {
  return MUSCLE_GROUPS[groupKey] ?? [];
}

export function findGroupForMuscle(muscleId: string): string | undefined {
  return LIBRARY_GROUP_KEYS.find((key) =>
    MUSCLE_GROUPS[key].includes(muscleId),
  );
}
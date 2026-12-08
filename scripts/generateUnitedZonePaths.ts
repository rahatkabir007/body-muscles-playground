/**
 * Unites body-muscles paths per zone (and full-view silhouettes) via Paper.js.
 * Output: src/lib/zoneUnitedPaths.generated.ts
 */
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import paper from "paper";

const require = createRequire(import.meta.url);
const bodyMuscles = require("body-muscles") as typeof import("body-muscles");

const { filterMuscles, ViewSide } = bodyMuscles;

const __dirname = dirname(fileURLToPath(import.meta.url));
const outFile = join(__dirname, "../src/lib/zoneUnitedPaths.generated.ts");

// Zone lists mirror basicZones.ts (no ESM import — keeps this script Node-simple).
type MuscleId = import("body-muscles").MuscleId;

function frontIds(): Set<MuscleId> {
  return new Set(filterMuscles(ViewSide.FRONT).map((m) => m.id));
}
function backIds(): Set<MuscleId> {
  return new Set(filterMuscles(ViewSide.BACK).map((m) => m.id));
}
function pick(ids: MuscleId[], allowed: Set<MuscleId>): MuscleId[] {
  return ids.filter((id) => allowed.has(id));
}

type ZoneSpec = { id: string; view: "front" | "back"; muscleIds: MuscleId[] };

const HEAD_FRONT = ["head", "face", "neck-right", "neck-left"] as MuscleId[];
const HEAD_BACK = ["head-back", "nape", "neck-right", "neck-left"] as MuscleId[];
const CHEST = [
  "chest-upper-left",
  "chest-upper-right",
  "chest-lower-left",
  "chest-lower-right",
  "shoulder-front-left",
  "shoulder-front-right",
  "shoulder-side-left",
  "shoulder-side-right",
] as MuscleId[];
const ABDOMEN = [
  "abs-upper-left",
  "abs-upper-right",
  "abs-lower-left",
  "abs-lower-right",
  "serratus-anterior-left",
  "serratus-anterior-right",
  "obliques-left",
  "obliques-right",
] as MuscleId[];
const HIPS = [
  "hip-flexor-left",
  "hip-flexor-right",
  "adductors-left",
  "adductors-right",
] as MuscleId[];

const ARM_IDS: MuscleId[] = [
  "biceps-left",
  "biceps-right",
  "triceps-long-left",
  "triceps-lateral-left",
  "triceps-long-right",
  "triceps-lateral-right",
  "forearm-left",
  "forearm-right",
  "forearm-flexors-left",
  "forearm-extensors-left",
  "forearm-flexors-right",
  "forearm-extensors-right",
  "elbow-left",
  "elbow-right",
  "deltoid-rear-left",
  "deltoid-rear-right",
  "hand-left",
  "hand-right",
  "hand-back-left",
  "hand-back-right",
];

const LEG_IDS: MuscleId[] = [
  "quads-left",
  "quads-right",
  "hamstrings-medial-left",
  "hamstrings-lateral-left",
  "hamstrings-medial-right",
  "hamstrings-lateral-right",
  "tibialis-anterior-left",
  "tibialis-anterior-right",
  "calves-gastroc-medial-left",
  "calves-gastroc-lateral-left",
  "calves-soleus-left",
  "calves-gastroc-medial-right",
  "calves-gastroc-lateral-right",
  "calves-soleus-right",
  "knee-left",
  "knee-right",
  "knee-back-left",
  "knee-back-right",
  "foot-left",
  "foot-right",
  "foot-back-left",
  "foot-back-right",
];

const BACK_TORSO = [
  "lats-upper-left",
  "lats-mid-left",
  "lats-lower-left",
  "lats-upper-right",
  "lats-mid-right",
  "lats-lower-right",
  "lower-back-erectors-left",
  "lower-back-ql-left",
  "lower-back-erectors-right",
  "lower-back-ql-right",
  "spine",
  "traps-upper-left",
  "traps-mid-left",
  "traps-lower-left",
  "traps-upper-right",
  "traps-mid-right",
  "traps-lower-right",
] as MuscleId[];

const GLUTES = [
  "gluteus-medius-left",
  "gluteus-maximus-left",
  "gluteus-medius-right",
  "gluteus-maximus-right",
] as MuscleId[];

function bySide(ids: MuscleId[], side: "left" | "right"): MuscleId[] {
  return ids.filter((id) => bodyMuscles.extractMuscleSide(id) === side);
}

function zoneSpecs(): ZoneSpec[] {
  const f = frontIds();
  const b = backIds();
  const armF = pick(ARM_IDS, f);
  const armB = pick(ARM_IDS, b);
  const legF = pick(LEG_IDS, f);
  const legB = pick(LEG_IDS, b);

  return [
    { id: "front-head", view: "front", muscleIds: pick(HEAD_FRONT, f) },
    { id: "front-chest", view: "front", muscleIds: pick(CHEST, f) },
    { id: "front-abdomen", view: "front", muscleIds: pick(ABDOMEN, f) },
    { id: "front-hips", view: "front", muscleIds: pick(HIPS, f) },
    {
      id: "front-arm-right",
      view: "front",
      muscleIds: bySide(armF, "right"),
    },
    { id: "front-arm-left", view: "front", muscleIds: bySide(armF, "left") },
    {
      id: "front-leg-right",
      view: "front",
      muscleIds: bySide(legF, "right"),
    },
    { id: "front-leg-left", view: "front", muscleIds: bySide(legF, "left") },
    { id: "back-head", view: "back", muscleIds: pick(HEAD_BACK, b) },
    { id: "back-torso", view: "back", muscleIds: pick(BACK_TORSO, b) },
    { id: "back-glutes", view: "back", muscleIds: pick(GLUTES, b) },
    { id: "back-arm-right", view: "back", muscleIds: bySide(armB, "right") },
    { id: "back-arm-left", view: "back", muscleIds: bySide(armB, "left") },
    { id: "back-leg-right", view: "back", muscleIds: bySide(legB, "right") },
    { id: "back-leg-left", view: "back", muscleIds: bySide(legB, "left") },
  ];
}

function muscleMap(view: ViewSide) {
  return new Map(filterMuscles(view).map((m) => [m.id, m.path]));
}

function unitePaths(pathDs: string[]): string | null {
  if (pathDs.length === 0) return null;
  let united: paper.PathItem | null = null;
  for (const d of pathDs) {
    const item = new paper.CompoundPath(d);
    united = united ? (item.unite(united) as paper.PathItem) : item;
  }
  if (!united) return null;
  const d = united.pathData;
  united.remove();
  return d || null;
}

paper.setup(new paper.Size(100, 100));

const specs = zoneSpecs();
const unitedByZone: Record<string, string> = {};

for (const spec of specs) {
  const view =
    spec.view === "front" ? ViewSide.FRONT : ViewSide.BACK;
  const paths = spec.muscleIds
    .map((id) => muscleMap(view).get(id))
    .filter((p): p is string => Boolean(p));
  const united = unitePaths(paths);
  if (united) unitedByZone[spec.id] = united;
}

const silhouette: { front: string | null; back: string | null } = {
  front: unitePaths(filterMuscles(ViewSide.FRONT).map((m) => m.path)),
  back: unitePaths(filterMuscles(ViewSide.BACK).map((m) => m.path)),
};

const file = `// Generated by scripts/generateUnitedZonePaths.ts — do not edit by hand.
export const UNITED_ZONE_PATHS: Record<string, string> = ${JSON.stringify(unitedByZone, null, 2)};

export const BODY_SILHOUETTE_PATHS = ${JSON.stringify(silhouette, null, 2)} as {
  front: string | null;
  back: string | null;
};
`;

writeFileSync(outFile, file, "utf8");
console.log(`Wrote ${outFile} (${Object.keys(unitedByZone).length} zones)`);
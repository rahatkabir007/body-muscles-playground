import {
  extractMuscleSide,
  filterMuscles,
  ViewSide,
  type MuscleId,
} from "body-muscles";

export type ZoneView = "front" | "back";

export type BasicZone = {
  id: string;
  label: string;
  view: ZoneView;
  muscleIds: MuscleId[];
};

function frontIds(): Set<MuscleId> {
  return new Set(filterMuscles(ViewSide.FRONT).map((m) => m.id));
}

function backIds(): Set<MuscleId> {
  return new Set(filterMuscles(ViewSide.BACK).map((m) => m.id));
}

function pick(ids: MuscleId[], allowed: Set<MuscleId>): MuscleId[] {
  return ids.filter((id) => allowed.has(id));
}

function bySide(ids: MuscleId[], side: "left" | "right"): MuscleId[] {
  return ids.filter((id) => extractMuscleSide(id) === side);
}

const HEAD_FRONT = ["head", "face", "neck-right", "neck-left"];
const HEAD_BACK = ["head-back", "nape", "neck-right", "neck-left"];
const CHEST = [
  "chest-upper-left",
  "chest-upper-right",
  "chest-lower-left",
  "chest-lower-right",
  "shoulder-front-left",
  "shoulder-front-right",
  "shoulder-side-left",
  "shoulder-side-right",
];
const ABDOMEN = [
  "abs-upper-left",
  "abs-upper-right",
  "abs-lower-left",
  "abs-lower-right",
  "serratus-anterior-left",
  "serratus-anterior-right",
  "obliques-left",
  "obliques-right",
];
const HIPS = ["hip-flexor-left", "hip-flexor-right", "adductors-left", "adductors-right"];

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
];

const GLUTES = [
  "gluteus-medius-left",
  "gluteus-maximus-left",
  "gluteus-medius-right",
  "gluteus-maximus-right",
];

function buildZones(): BasicZone[] {
  const f = frontIds();
  const b = backIds();
  const armF = pick(ARM_IDS, f);
  const armB = pick(ARM_IDS, b);
  const legF = pick(LEG_IDS, f);
  const legB = pick(LEG_IDS, b);

  return [
    { id: "front-head", label: "Head", view: "front", muscleIds: pick(HEAD_FRONT, f) },
    { id: "front-chest", label: "Chest", view: "front", muscleIds: pick(CHEST, f) },
    { id: "front-abdomen", label: "Abdomen", view: "front", muscleIds: pick(ABDOMEN, f) },
    { id: "front-hips", label: "Hips", view: "front", muscleIds: pick(HIPS, f) },
    {
      id: "front-arm-right",
      label: "Right arm",
      view: "front",
      muscleIds: bySide(armF, "right"),
    },
    {
      id: "front-arm-left",
      label: "Left arm",
      view: "front",
      muscleIds: bySide(armF, "left"),
    },
    {
      id: "front-leg-right",
      label: "Right leg",
      view: "front",
      muscleIds: bySide(legF, "right"),
    },
    {
      id: "front-leg-left",
      label: "Left leg",
      view: "front",
      muscleIds: bySide(legF, "left"),
    },
    { id: "back-head", label: "Head", view: "back", muscleIds: pick(HEAD_BACK, b) },
    { id: "back-torso", label: "Back", view: "back", muscleIds: pick(BACK_TORSO, b) },
    { id: "back-glutes", label: "Glutes", view: "back", muscleIds: pick(GLUTES, b) },
    {
      id: "back-arm-right",
      label: "Right arm",
      view: "back",
      muscleIds: bySide(armB, "right"),
    },
    {
      id: "back-arm-left",
      label: "Left arm",
      view: "back",
      muscleIds: bySide(armB, "left"),
    },
    {
      id: "back-leg-right",
      label: "Right leg",
      view: "back",
      muscleIds: bySide(legB, "right"),
    },
    {
      id: "back-leg-left",
      label: "Left leg",
      view: "back",
      muscleIds: bySide(legB, "left"),
    },
  ];
}

export const BASIC_ZONES = buildZones();

export function zonesForView(view: ZoneView): BasicZone[] {
  return BASIC_ZONES.filter((z) => z.view === view);
}

export function viewSideToZoneView(view: ViewSide): ZoneView {
  return view === ViewSide.FRONT ? "front" : "back";
}

export function findZoneById(zoneId: string): BasicZone | undefined {
  return BASIC_ZONES.find((z) => z.id === zoneId);
}

export const FRONT_VIEW_BOX = "0 0 35 93";
export const BACK_VIEW_BOX = "37 0 35 93";
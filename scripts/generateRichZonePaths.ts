/**
 * Builds united hit/highlight paths per basic zone in js-rich-body-highlighter
 * viewBox space (male), aligned to the illustration artwork.
 */
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import paper from "paper";
import {
  MUSCLES,
  PX2MM,
  VIEWBOX_HEIGHT,
  VIEWBOX_WIDTH,
  type MuscleDefinition,
} from "js-rich-body-highlighter";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outFile = join(__dirname, "../src/lib/richZonePaths.generated.ts");

type BodyView = "front" | "back";
type ImageHalf = "left" | "right";

type MaskRef = {
  id: string;
  imageHalf?: ImageHalf;
  ySlice?: { from: number; to: number };
};

type ZoneSpec = {
  id: string;
  view: BodyView;
  masks: MaskRef[];
};

const MID_X = VIEWBOX_WIDTH / 2;

const SPECS: ZoneSpec[] = [
  {
    id: "front-chest",
    view: "front",
    masks: [{ id: "pectoralis" }, { id: "deltoids" }],
  },
  {
    id: "front-abdomen",
    view: "front",
    masks: [
      { id: "rectus_abdominis" },
      { id: "obliques", ySlice: { from: 0, to: 0.56 } },
    ],
  },
  {
    id: "front-hips",
    view: "front",
    masks: [
      { id: "obliques", ySlice: { from: 0.5, to: 1 } },
      { id: "quadriceps", ySlice: { from: 0.36, to: 0.52 } },
    ],
  },
  {
    id: "front-arm-right",
    view: "front",
    masks: [
      { id: "biceps", imageHalf: "left" },
      { id: "forearms", imageHalf: "left" },
      { id: "deltoids", imageHalf: "left", ySlice: { from: 0, to: 0.22 } },
    ],
  },
  {
    id: "front-arm-left",
    view: "front",
    masks: [
      { id: "biceps", imageHalf: "right" },
      { id: "forearms", imageHalf: "right" },
      { id: "deltoids", imageHalf: "right", ySlice: { from: 0, to: 0.22 } },
    ],
  },
  {
    id: "front-leg-right",
    view: "front",
    masks: [
      { id: "quadriceps", imageHalf: "left", ySlice: { from: 0.48, to: 1 } },
      { id: "calves", imageHalf: "left" },
    ],
  },
  {
    id: "front-leg-left",
    view: "front",
    masks: [
      { id: "quadriceps", imageHalf: "right", ySlice: { from: 0.48, to: 1 } },
      { id: "calves", imageHalf: "right" },
    ],
  },
  {
    id: "back-torso",
    view: "back",
    masks: [
      { id: "upper_back" },
      { id: "lats" },
      { id: "lower_back" },
    ],
  },
  { id: "back-glutes", view: "back", masks: [{ id: "glutes" }] },
  {
    id: "back-arm-right",
    view: "back",
    masks: [
      { id: "deltoids_back", imageHalf: "left" },
      { id: "triceps", imageHalf: "left" },
      { id: "forearms_back", imageHalf: "left" },
    ],
  },
  {
    id: "back-arm-left",
    view: "back",
    masks: [
      { id: "deltoids_back", imageHalf: "right" },
      { id: "triceps", imageHalf: "right" },
      { id: "forearms_back", imageHalf: "right" },
    ],
  },
  {
    id: "back-leg-right",
    view: "back",
    masks: [
      { id: "hamstrings", imageHalf: "left" },
      { id: "calves_back", imageHalf: "left" },
    ],
  },
  {
    id: "back-leg-left",
    view: "back",
    masks: [
      { id: "hamstrings", imageHalf: "right" },
      { id: "calves_back", imageHalf: "right" },
    ],
  },
];

const maleById = new Map(
  MUSCLES.filter((m) => m.gender === "male").map((m) => [m.id, m]),
);

paper.setup(new paper.Size(VIEWBOX_WIDTH, VIEWBOX_HEIGHT));

function maskPath(def: MuscleDefinition): paper.PathItem {
  const item = new paper.CompoundPath(def.d);
  if (def.offset) {
    item.translate(
      new paper.Point(def.offset.x * PX2MM, def.offset.y * PX2MM),
    );
  }
  return item;
}

function halfRect(half: ImageHalf): paper.Path.Rectangle {
  if (half === "left") {
    return new paper.Path.Rectangle(
      new paper.Point(0, 0),
      new paper.Size(MID_X, VIEWBOX_HEIGHT),
    );
  }
  return new paper.Path.Rectangle(
    new paper.Point(MID_X, 0),
    new paper.Size(MID_X, VIEWBOX_HEIGHT),
  );
}

function yRect(slice: { from: number; to: number }): paper.Path.Rectangle {
  const y0 = VIEWBOX_HEIGHT * slice.from;
  const y1 = VIEWBOX_HEIGHT * slice.to;
  return new paper.Path.Rectangle(
    new paper.Point(0, y0),
    new paper.Size(VIEWBOX_WIDTH, y1 - y0),
  );
}

function preparePiece(
  def: MuscleDefinition,
  ref: MaskRef,
): paper.PathItem | null {
  let item = maskPath(def);
  if (ref.imageHalf) {
    const clipped = item.intersect(halfRect(ref.imageHalf));
    item.remove();
    item = clipped;
  }
  if (ref.ySlice) {
    const clipped = item.intersect(yRect(ref.ySlice));
    item.remove();
    item = clipped;
  }
  if (!item.pathData || item.isEmpty()) {
    item.remove();
    return null;
  }
  return item;
}

function uniteZone(spec: ZoneSpec): string | null {
  let united: paper.PathItem | null = null;
  for (const ref of spec.masks) {
    const def = maleById.get(ref.id);
    if (!def || def.view !== spec.view) continue;
    const piece = preparePiece(def, ref);
    if (!piece) continue;
    united = united
      ? (piece.unite(united) as paper.PathItem)
      : piece;
    if (united !== piece) piece.remove();
  }
  if (!united) return null;
  const d = united.pathData;
  united.remove();
  return d || null;
}

const paths: Record<string, string> = {};
for (const spec of SPECS) {
  const d = uniteZone(spec);
  if (d) paths[spec.id] = d;
}

const file = `// Generated by scripts/generateRichZonePaths.ts — do not edit.
import { VIEWBOX_HEIGHT, VIEWBOX_WIDTH } from "js-rich-body-highlighter";

export const RICH_VIEWBOX = {
  width: VIEWBOX_WIDTH,
  height: VIEWBOX_HEIGHT,
} as const;

export const RICH_ZONE_PATHS: Record<string, string> = ${JSON.stringify(paths, null, 2)};
`;

writeFileSync(outFile, file, "utf8");
console.log(`Wrote ${outFile} (${Object.keys(paths).length} zones)`);
import { useMemo } from "react";
import {
  ViewSide,
  getMuscleColor,
  type BodyState,
  type BodyPartState,
} from "body-muscles";
import { MuscleMap } from "js-rich-body-highlighter/react";
import {
  viewSideToZoneView,
  zonesForView,
  type BasicZone,
} from "../lib/basicZones";
import {
  RICH_VIEWBOX,
  RICH_ZONE_HIT_PATHS,
  RICH_ZONE_PATHS,
} from "../lib/richZonePaths.generated";

const HIGHLIGHT_COLOR = "#e86d2e";

type Props = {
  view: ViewSide;
  bodyState: BodyState;
  hoveredZoneId: string | null;
  selectedZoneIds: Set<string>;
  onZoneHover: (zoneId: string | null) => void;
  onZoneClick: (zone: BasicZone) => void;
};

export function RichBodyFigure({
  view,
  bodyState,
  hoveredZoneId,
  selectedZoneIds,
  onZoneHover,
  onZoneClick,
}: Props) {
  const zoneView = viewSideToZoneView(view);
  const zones = useMemo(
    () => paintOrder(zonesForView(zoneView).filter((z) => RICH_ZONE_PATHS[z.id])),
    [zoneView],
  );

  const viewLabel =
    view === ViewSide.FRONT ? "Front body map" : "Back body map";

  return (
    <div className="rich-body-figure">
      <div className="rich-body-stack">
        <MuscleMap
          className="rich-body-map"
          gender="male"
          theme="light"
          view={view === ViewSide.FRONT ? "front" : "back"}
          width="100%"
          highlights={[]}
          hoverHighlight={false}
        />
        <svg
          className="rich-zone-overlay"
          viewBox={`0 0 ${RICH_VIEWBOX.width} ${RICH_VIEWBOX.height}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={viewLabel}
        >
          {zones.map((zone) => {
            const visual = RICH_ZONE_PATHS[zone.id];
            const hit = RICH_ZONE_HIT_PATHS[zone.id] ?? visual;
            if (!visual) return null;

            const selected = selectedZoneIds.has(zone.id);
            const hovered = hoveredZoneId === zone.id;
            const { fill, fillOpacity } = zoneFill(
              zone,
              bodyState,
              selected,
              hovered,
            );

            return (
              <g key={zone.id} className="rich-zone-group">
                <path
                  d={hit}
                  className="rich-zone-hit"
                  fill="transparent"
                  onMouseEnter={() => onZoneHover(zone.id)}
                  onMouseLeave={() => onZoneHover(null)}
                  onClick={() => onZoneClick(zone)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onZoneClick(zone);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  aria-label={zone.label}
                  aria-pressed={selected}
                />
                <path
                  d={visual}
                  className={`rich-zone-path ${selected ? "is-selected" : ""} ${hovered ? "is-hovered" : ""}`}
                  fill={fill}
                  fillOpacity={fillOpacity}
                  stroke="none"
                  pointerEvents="none"
                  aria-hidden
                />
              </g>
            );
          })}
        </svg>
      </div>
      <p className="rich-body-hint">
        Use region chips for head. Limbs are drawn above torso for easier
        targeting.
      </p>
    </div>
  );
}

function zoneFill(
  zone: BasicZone,
  bodyState: BodyState,
  selected: boolean,
  hovered: boolean,
): { fill: string; fillOpacity: number } {
  if (selected) {
    const state = pickZoneState(zone, bodyState);
    return {
      fill: getMuscleColor(
        state ?? { intensity: 7, selected: true },
        false,
      ),
      fillOpacity: 0.55,
    };
  }
  if (hovered) {
    return { fill: HIGHLIGHT_COLOR, fillOpacity: 0.4 };
  }
  return { fill: "transparent", fillOpacity: 0 };
}

function pickZoneState(
  zone: BasicZone,
  bodyState: BodyState,
): BodyPartState | undefined {
  for (const id of zone.muscleIds) {
    const s = bodyState[id];
    if (s?.selected) return s;
  }
  return undefined;
}

/** Later paint order = on top for hits (limbs above torso). */
function paintOrder(list: BasicZone[]): BasicZone[] {
  const rank = (id: string) => {
    if (id.includes("-leg-")) return 4;
    if (id.includes("-arm-")) return 3;
    if (id.includes("-hips") || id.includes("-glutes")) return 2;
    return 1;
  };
  return [...list].sort((a, b) => rank(a.id) - rank(b.id));
}
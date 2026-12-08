import { useMemo } from "react";
import {
  filterMuscles,
  getMuscleColor,
  INTENSITY_COLORS,
  ViewSide,
  type BodyState,
  type BodyPartState,
} from "body-muscles";
import {
  BACK_VIEW_BOX,
  FRONT_VIEW_BOX,
  viewSideToZoneView,
  zonesForView,
  type BasicZone,
} from "../lib/basicZones";

type Props = {
  view: ViewSide;
  bodyState: BodyState;
  hoveredZoneId: string | null;
  selectedZoneIds: Set<string>;
  onZoneHover: (zoneId: string | null) => void;
  onZoneClick: (zone: BasicZone) => void;
};

export function ZoneBodyFigure({
  view,
  bodyState,
  hoveredZoneId,
  selectedZoneIds,
  onZoneHover,
  onZoneClick,
}: Props) {
  const zoneView = viewSideToZoneView(view);
  const muscles = useMemo(() => filterMuscles(view), [view]);
  const muscleById = useMemo(
    () => new Map(muscles.map((m) => [m.id, m])),
    [muscles],
  );
  const zones = zonesForView(zoneView);
  const viewBox = view === ViewSide.FRONT ? FRONT_VIEW_BOX : BACK_VIEW_BOX;

  return (
    <svg
      viewBox={viewBox}
      className="zone-svg"
      role="img"
      aria-label={view === ViewSide.FRONT ? "Front body map" : "Back body map"}
    >
      <defs>
        <filter id={`zone-glow-${zoneView}`}>
          <feGaussianBlur stdDeviation="0.35" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Soft silhouette — no strokes so the body reads as one shape */}
      <g className="zone-svg-bg" aria-hidden>
        {muscles.map((m) => (
          <path key={`bg-${m.id}`} d={m.path} fill="#c4c0bb" stroke="none" />
        ))}
      </g>

      {zones.map((zone) => {
        const isZoneSelected = selectedZoneIds.has(zone.id);
        const isZoneHovered = hoveredZoneId === zone.id;
        const { fill, fillOpacity } = zoneFill(
          zone,
          bodyState,
          isZoneSelected,
          isZoneHovered,
        );
        const active = isZoneSelected || isZoneHovered;

        return (
          <g
            key={zone.id}
            className={`zone-group ${isZoneSelected ? "is-selected" : ""} ${isZoneHovered ? "is-hovered" : ""}`}
            style={{
              filter: active ? `url(#zone-glow-${zoneView})` : undefined,
            }}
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
            aria-pressed={isZoneSelected}
          >
            {zone.muscleIds.map((id) => {
              const muscle = muscleById.get(id);
              if (!muscle) return null;

              return (
                <path
                  key={id}
                  d={muscle.path}
                  className="zone-path"
                  fill={fill}
                  stroke="none"
                  style={{ fillOpacity }}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/** One color per zone so sub-paths blend into a single region (no seam strokes). */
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
      fillOpacity: 1,
    };
  }
  if (hovered) {
    return { fill: INTENSITY_COLORS[4], fillOpacity: 1 };
  }
  return { fill: INTENSITY_COLORS[0], fillOpacity: 0.5 };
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
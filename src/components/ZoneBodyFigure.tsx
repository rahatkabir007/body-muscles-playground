import { useMemo } from "react";
import {
  filterMuscles,
  getMuscleColor,
  INTENSITY_COLORS,
  ViewSide,
  type BodyState,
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

      <g className="zone-svg-bg" aria-hidden>
        {muscles.map((m) => (
          <path key={`bg-${m.id}`} d={m.path} fill="#d6d3d1" />
        ))}
      </g>

      {zones.map((zone) => {
        const isZoneSelected = selectedZoneIds.has(zone.id);
        const isZoneHovered = hoveredZoneId === zone.id;

        return (
          <g
            key={zone.id}
            className={`zone-group ${isZoneSelected ? "is-selected" : ""}`}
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
              const state = bodyState[id] ?? { intensity: 0, selected: false };
              const fill =
                isZoneHovered && !isZoneSelected && state.intensity === 0
                  ? INTENSITY_COLORS[4]
                  : getMuscleColor(state, isZoneHovered);
              const dim =
                !isZoneSelected && !isZoneHovered && state.intensity === 0;

              return (
                <path
                  key={id}
                  d={muscle.path}
                  className="zone-path"
                  fill={fill}
                  style={{
                    fillOpacity: dim ? 0.55 : 1,
                    filter:
                      isZoneSelected || isZoneHovered
                        ? `url(#zone-glow-${zoneView})`
                        : undefined,
                  }}
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
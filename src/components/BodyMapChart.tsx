import { useMemo, useState } from "react";
import { ViewSide, type BodyState } from "body-muscles";
import {
  replaceMuscleSelection,
  toggleMuscleSet,
} from "../lib/bodyState";
import { loadCustomGroups, type CustomGroup } from "../lib/customGroups";
import { BASIC_ZONES, type BasicZone } from "../lib/basicZones";
import { isZoneFullySelected, zonesForBodyView } from "../lib/muscleGroups";
import { CustomGroupsPanel } from "./CustomGroupsPanel";
import {
  ZoneBodyFigure,
  type BodyFigureAppearance,
} from "./ZoneBodyFigure";

export function BodyMapChart() {
  const [view, setView] = useState<ViewSide>(ViewSide.FRONT);
  const [bodyState, setBodyState] = useState<BodyState>({});
  const [customGroups, setCustomGroups] = useState<CustomGroup[]>(() =>
    loadCustomGroups(),
  );
  const [intensity, setIntensity] = useState(7);
  const [hoveredZoneId, setHoveredZoneId] = useState<string | null>(null);
  const [lastZone, setLastZone] = useState<BasicZone | null>(null);
  /** On = toggle multiple regions; off = only one region at a time. */
  const [multiSelectMode, setMultiSelectMode] = useState(true);
  const [appearance, setAppearance] = useState<BodyFigureAppearance>("skin");

  const zonesInView = useMemo(() => zonesForBodyView(view), [view]);

  const selectedZoneIds = useMemo(() => {
    const set = new Set<string>();
    for (const zone of BASIC_ZONES_IN_STATE(bodyState)) {
      set.add(zone.id);
    }
    return set;
  }, [bodyState]);

  const selectedRegionCount = selectedZoneIds.size;
  const selectedMuscleCount = useMemo(
    () => Object.values(bodyState).filter((s) => s?.selected).length,
    [bodyState],
  );

  function applyZone(zone: BasicZone) {
    setLastZone(zone);
    setBodyState((prev) => {
      if (multiSelectMode) {
        return toggleMuscleSet(prev, zone.muscleIds, intensity);
      }
      const allOn = zone.muscleIds.every((id) => prev[id]?.selected);
      if (allOn) return {};
      return replaceMuscleSelection(prev, zone.muscleIds, intensity);
    });
  }

  function selectRegionChip(zone: BasicZone) {
    setLastZone(zone);
    setBodyState((prev) => toggleMuscleSet(prev, zone.muscleIds, intensity));
  }

  function clearAll() {
    setBodyState({});
    setLastZone(null);
  }

  function applyIntensityToSelection(next: number) {
    setIntensity(next);
    setBodyState((prev) => {
      const keys = Object.keys(prev).filter((id) => prev[id]?.selected);
      if (keys.length === 0) return prev;
      const updated = { ...prev };
      for (const id of keys) {
        updated[id] = { ...updated[id]!, intensity: next, selected: true };
      }
      return updated;
    });
  }

  return (
    <div className="body-map-layout">
      <section className="chart-card" aria-label="Body diagram">
        <div className="chart-card-header">
          <h2>{view === ViewSide.FRONT ? "Front view" : "Back view"}</h2>
          <p className="selection-pill">
            {selectedRegionCount === 0
              ? "Nothing selected"
              : `${selectedRegionCount} region${selectedRegionCount === 1 ? "" : "s"}`}
          </p>
        </div>
        <div className="body-map-chart">
          <ZoneBodyFigure
            view={view}
            bodyState={bodyState}
            hoveredZoneId={hoveredZoneId}
            selectedZoneIds={selectedZoneIds}
            onZoneHover={setHoveredZoneId}
            onZoneClick={applyZone}
            appearance={appearance}
          />
        </div>
      </section>

      <aside className="body-map-panel">
        <div className="panel-block">
          <h3>View</h3>
          <div className="segmented" role="tablist" aria-label="Body view">
            <button
              type="button"
              role="tab"
              aria-selected={view === ViewSide.FRONT}
              className={view === ViewSide.FRONT ? "active" : ""}
              onClick={() => setView(ViewSide.FRONT)}
            >
              Front
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === ViewSide.BACK}
              className={view === ViewSide.BACK ? "active" : ""}
              onClick={() => setView(ViewSide.BACK)}
            >
              Back
            </button>
          </div>
        </div>

        <div className="panel-block">
          <h3>Body style</h3>
          <div className="segmented" role="tablist" aria-label="Figure style">
            <button
              type="button"
              role="tab"
              aria-selected={appearance === "skin"}
              className={appearance === "skin" ? "active" : ""}
              onClick={() => setAppearance("skin")}
            >
              Illustrated body
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={appearance === "anatomy"}
              className={appearance === "anatomy" ? "active" : ""}
              onClick={() => setAppearance("anatomy")}
            >
              Muscle map
            </button>
          </div>
        </div>

        <div className="panel-block">
          <h3>When you click the map</h3>
          <div className="switch-row">
            <div className="switch-copy">
              <span className="switch-label">Multi-select regions</span>
              <span className="switch-hint">
                On: toggle regions on and off. Off: one region at a time.
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={multiSelectMode}
                onChange={(e) => setMultiSelectMode(e.target.checked)}
              />
              <span className="switch-track" aria-hidden>
                <span className="switch-thumb" />
              </span>
            </label>
          </div>
        </div>

        <div className="panel-block">
          <h3>Highlight strength</h3>
          <div className="intensity-row">
            <input
              type="range"
              min={1}
              max={10}
              value={intensity}
              onChange={(e) => applyIntensityToSelection(Number(e.target.value))}
              aria-valuemin={1}
              aria-valuemax={10}
              aria-valuenow={intensity}
              aria-label="Highlight intensity"
            />
            <span className="intensity-value">{intensity}</span>
          </div>
        </div>

        <CustomGroupsPanel
          bodyState={bodyState}
          customGroups={customGroups}
          onCustomGroupsChange={setCustomGroups}
          onToggleGroup={(ids) =>
            setBodyState((prev) => toggleMuscleSet(prev, ids, intensity))
          }
          onLoadGroup={(ids) =>
            setBodyState((prev) => replaceMuscleSelection(prev, ids, intensity))
          }
        />

        <div className="panel-block">
          <h3>Body regions</h3>
          <p className="group-section-hint">
            Simplified areas for this view (head, chest, arms, legs, etc.).
          </p>
          <div className="group-grid">
            {zonesInView.map((zone) => (
              <button
                key={zone.id}
                type="button"
                className={`group-chip ${selectedZoneIds.has(zone.id) ? "active" : ""}`}
                onClick={() => selectRegionChip(zone)}
              >
                {zone.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn-ghost btn-ghost-spaced"
            onClick={clearAll}
            disabled={selectedMuscleCount === 0}
          >
            Clear all highlights
          </button>
        </div>

        <div className="panel-block selection-info">
          <h3>Last selection</h3>
          {lastZone ? (
            <>
              <p className="selection-name">{lastZone.label}</p>
              <p className="selection-meta">
                {lastZone.view} view · {lastZone.muscleIds.length} muscles mapped
              </p>
              <p className="mono">{lastZone.id}</p>
            </>
          ) : (
            <p className="selection-empty">Click a region on the figure.</p>
          )}
        </div>
      </aside>
    </div>
  );
}

function BASIC_ZONES_IN_STATE(state: BodyState): BasicZone[] {
  return BASIC_ZONES.filter((z) => isZoneFullySelected(z, state));
}
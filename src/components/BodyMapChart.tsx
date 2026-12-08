import { useEffect, useMemo, useRef, useState } from "react";
import {
  BodyChart,
  ViewSide,
  type BodyState,
  type MuscleId,
} from "body-muscles";
import {
  findGroupForMuscle,
  GROUP_LABELS,
  LIBRARY_GROUP_KEYS,
  muscleIdsForGroup,
} from "../lib/muscleGroups";
import {
  replaceMuscleSelection,
  toggleMuscle,
  toggleMuscleSet,
} from "../lib/bodyState";
import {
  loadCustomGroups,
  type CustomGroup,
} from "../lib/customGroups";
import { CustomGroupsPanel } from "./CustomGroupsPanel";

export function BodyMapChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<BodyChart | null>(null);
  const [view, setView] = useState<ViewSide>(ViewSide.FRONT);
  const [bodyState, setBodyState] = useState<BodyState>({});
  const [customGroups, setCustomGroups] = useState<CustomGroup[]>(() =>
    loadCustomGroups(),
  );
  const [intensity, setIntensity] = useState(7);
  const intensityRef = useRef(intensity);
  intensityRef.current = intensity;

  const [lastClicked, setLastClicked] = useState<{
    id: MuscleId;
    name: string;
    group?: string;
  } | null>(null);
  const [groupSelectMode, setGroupSelectMode] = useState(false);
  const groupSelectModeRef = useRef(groupSelectMode);
  groupSelectModeRef.current = groupSelectMode;

  const selectedCount = useMemo(
    () => Object.values(bodyState).filter((s) => s?.selected).length,
    [bodyState],
  );

  const activeGroups = useMemo(() => {
    const set = new Set<string>();
    for (const key of LIBRARY_GROUP_KEYS) {
      if (isLibraryGroupFullySelected(key, bodyState)) set.add(key);
    }
    return set;
  }, [bodyState]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chart = new BodyChart(el, {
      view,
      bodyState,
      showViewLabel: false,
      ariaLabel: "Interactive muscle body map",
      onMuscleClick: (id, name) => {
        setLastClicked({
          id,
          name,
          group: findGroupForMuscle(id),
        });

        if (groupSelectModeRef.current) {
          const groupKey = findGroupForMuscle(id);
          if (!groupKey) return;
          setBodyState((prev) =>
            toggleMuscleSet(prev, muscleIdsForGroup(groupKey), intensityRef.current),
          );
          return;
        }

        setBodyState((prev) => toggleMuscle(prev, id, intensityRef.current));
      },
    });

    chartRef.current = chart;
    return () => {
      chart.destroy();
      chartRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- init once
  }, []);

  useEffect(() => {
    chartRef.current?.update({ bodyState, view });
  }, [bodyState, view]);

  function selectLibraryGroup(groupKey: string) {
    setBodyState((prev) =>
      toggleMuscleSet(prev, muscleIdsForGroup(groupKey), intensity),
    );
  }

  function clearAll() {
    setBodyState({});
    setLastClicked(null);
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
            {selectedCount === 0
              ? "Nothing selected"
              : `${selectedCount} muscle${selectedCount === 1 ? "" : "s"}`}
          </p>
        </div>
        <div className="body-map-chart" ref={containerRef} />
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
          <h3>When you click the map</h3>
          <div className="switch-row">
            <div className="switch-copy">
              <span className="switch-label">Select whole group</span>
              <span className="switch-hint">
                Off: one muscle at a time. On: library groups from a single
                click.
              </span>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={groupSelectMode}
                onChange={(e) => setGroupSelectMode(e.target.checked)}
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
          <h3>Library groups</h3>
          <p className="group-section-hint">
            Presets from the muscle map package.
          </p>
          <div className="group-grid">
            {LIBRARY_GROUP_KEYS.map((key) => (
              <button
                key={key}
                type="button"
                className={`group-chip ${activeGroups.has(key) ? "active" : ""}`}
                onClick={() => selectLibraryGroup(key)}
              >
                {GROUP_LABELS[key] ?? key}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn-ghost btn-ghost-spaced"
            onClick={clearAll}
            disabled={selectedCount === 0}
          >
            Clear all highlights
          </button>
        </div>

        <div className="panel-block selection-info">
          <h3>Last selection</h3>
          {lastClicked ? (
            <>
              <p className="selection-name">{lastClicked.name}</p>
              {lastClicked.group && (
                <p className="selection-meta">
                  {GROUP_LABELS[lastClicked.group] ?? lastClicked.group}
                </p>
              )}
              <p className="mono">{lastClicked.id}</p>
            </>
          ) : (
            <p className="selection-empty">Click a region on the figure.</p>
          )}
        </div>
      </aside>
    </div>
  );
}

function isLibraryGroupFullySelected(groupKey: string, state: BodyState): boolean {
  const ids = muscleIdsForGroup(groupKey);
  if (ids.length === 0) return false;
  return ids.every((id) => state[id]?.selected);
}
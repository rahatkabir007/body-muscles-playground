import { useState } from "react";
import type { BodyState, MuscleId } from "body-muscles";
import {
  type CustomGroup,
  isMuscleSetFullySelected,
  persistCustomGroups,
  sameMuscleSet,
  selectedMuscleIds,
} from "../lib/customGroups";

type Props = {
  bodyState: BodyState;
  customGroups: CustomGroup[];
  onCustomGroupsChange: (groups: CustomGroup[]) => void;
  onToggleGroup: (muscleIds: MuscleId[]) => void;
  onLoadGroup: (muscleIds: MuscleId[]) => void;
};

export function CustomGroupsPanel({
  bodyState,
  customGroups,
  onCustomGroupsChange,
  onToggleGroup,
  onLoadGroup,
}: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const currentIds = selectedMuscleIds(bodyState);
  const canSave = currentIds.length > 0 && name.trim().length > 0;

  function saveGroup() {
    const trimmed = name.trim();
    if (!trimmed || currentIds.length === 0) return;

    const duplicate = customGroups.find(
      (g) => g.name.toLowerCase() === trimmed.toLowerCase(),
    );
    if (duplicate) {
      setError("A group with this name already exists.");
      return;
    }

    const existing = customGroups.find((g) =>
      sameMuscleSet(g.muscleIds, currentIds),
    );
    if (existing) {
      setError(`This selection is already saved as “${existing.name}”.`);
      return;
    }

    const next: CustomGroup[] = [
      ...customGroups,
      {
        id: crypto.randomUUID(),
        name: trimmed,
        muscleIds: currentIds,
        createdAt: Date.now(),
      },
    ];
    onCustomGroupsChange(next);
    persistCustomGroups(next);
    setName("");
    setError(null);
  }

  function removeGroup(id: string) {
    const next = customGroups.filter((g) => g.id !== id);
    onCustomGroupsChange(next);
    persistCustomGroups(next);
  }

  return (
    <div className="panel-block custom-groups-panel">
      <h3>Your groups</h3>
      <p className="group-section-hint">
        Select muscles on the map, name the set, then save. Groups stay in this
        browser.
      </p>

      <div className="save-group-row">
        <input
          type="text"
          className="text-input"
          placeholder="Group name"
          value={name}
          maxLength={48}
          onChange={(e) => {
            setName(e.target.value);
            setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") saveGroup();
          }}
          aria-label="Custom group name"
        />
        <button
          type="button"
          className="btn-primary"
          disabled={!canSave}
          onClick={saveGroup}
        >
          Save
        </button>
      </div>

      {currentIds.length > 0 && (
        <p className="save-preview">
          Saving {currentIds.length} muscle
          {currentIds.length === 1 ? "" : "s"} from current selection.
        </p>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {customGroups.length === 0 ? (
        <p className="selection-empty">No custom groups yet.</p>
      ) : (
        <ul className="custom-group-list">
          {customGroups.map((group) => {
            const active = isMuscleSetFullySelected(group.muscleIds, bodyState);
            return (
              <li key={group.id} className="custom-group-item">
                <button
                  type="button"
                  className={`custom-group-chip ${active ? "active" : ""}`}
                  onClick={() => onToggleGroup(group.muscleIds)}
                  title="Toggle highlights on the map"
                >
                  <span className="custom-group-name">{group.name}</span>
                  <span className="custom-group-count">
                    {group.muscleIds.length}
                  </span>
                </button>
                <div className="custom-group-actions">
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onLoadGroup(group.muscleIds)}
                    title="Replace map selection with this group"
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    onClick={() => removeGroup(group.id)}
                    aria-label={`Delete ${group.name}`}
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
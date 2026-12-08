import { ViewSide } from "body-muscles";
import {
  BASIC_ZONES,
  findZoneById,
  viewSideToZoneView,
  zonesForView,
  type BasicZone,
} from "./basicZones";

/** Basic body regions for the simplified map (not full library groups). */
export function zonesForBodyView(view: ViewSide): BasicZone[] {
  return zonesForView(viewSideToZoneView(view));
}

export function muscleIdsForZone(zoneId: string): string[] {
  return findZoneById(zoneId)?.muscleIds ?? [];
}

export function findZoneContainingMuscle(muscleId: string): BasicZone | undefined {
  return BASIC_ZONES.find((z) => z.muscleIds.includes(muscleId));
}

export function isZoneFullySelected(zone: BasicZone, state: Record<string, { selected?: boolean } | undefined>): boolean {
  if (zone.muscleIds.length === 0) return false;
  return zone.muscleIds.every((id) => state[id]?.selected);
}
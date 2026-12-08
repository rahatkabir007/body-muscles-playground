import type { BodyState } from "body-muscles";
import { ViewSide } from "body-muscles";
import type { BasicZone } from "../lib/basicZones";
import { RichBodyFigure } from "./RichBodyFigure";

type Props = {
  view: ViewSide;
  bodyState: BodyState;
  hoveredZoneId: string | null;
  selectedZoneIds: Set<string>;
  onZoneHover: (zoneId: string | null) => void;
  onZoneClick: (zone: BasicZone) => void;
};

/** Illustrated body only (shared with custom-body-svg). */
export function ZoneBodyFigure(props: Props) {
  return <RichBodyFigure {...props} />;
}
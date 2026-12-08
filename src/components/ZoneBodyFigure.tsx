import type { ViewSide, BodyState } from "body-muscles";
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

/** Illustrated body (shared with custom-body-svg via @playground alias). */
export function ZoneBodyFigure(props: Props) {
  return <RichBodyFigure {...props} />;
}
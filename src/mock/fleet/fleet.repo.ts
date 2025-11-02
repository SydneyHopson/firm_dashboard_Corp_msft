import { fleetData } from "../fleet/fleetData";
import type { FleetItem } from "./fleet.types";

export const getFleet = (): FleetItem[] => fleetData;

export const bySite = (site: string): FleetItem[] =>
  fleetData.filter(f => f.site.toUpperCase() === site.toUpperCase());

export const byStatus = (status: string): FleetItem[] =>
  fleetData.filter(f => f.status.toLowerCase() === status.toLowerCase());

export const equipmentOnly = (): FleetItem[] =>
  fleetData.filter(f => f.assetType.toLowerCase() === "equipment");

export const vehiclesOnly = (): FleetItem[] =>
  fleetData.filter(f =>
    f.assetType.toLowerCase().includes("truck") ||
    f.assetType.toLowerCase().includes("van")
  );

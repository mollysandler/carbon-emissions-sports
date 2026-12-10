import { OTHER_OPTION, VEHICLE_CATEGORIES } from "./trip-form";

// A vehicle as returned by /api/vehicles?step=vehicle (EPA fueleconomy.gov data)
export interface VehicleInfo {
  id: string;
  year: string;
  make: string;
  model: string;
  vehicleClass: string; // EPA class, e.g. "Midsize Cars", "Small Sport Utility Vehicle 4WD"
  fuelType: string; // e.g. "Regular Gasoline", "Diesel", "Electricity"
  atvType: string; // "", "Hybrid", "Plug-in Hybrid", "EV", ...
  combinedMpg: number; // MPGe for electric vehicles
  co2GramsPerMile: number; // tailpipe CO₂
}

export function vehicleLabel(v: VehicleInfo): string {
  return `${v.year} ${v.make} ${v.model}`;
}

function fuelLabel(v: VehicleInfo): string {
  if (v.atvType === "EV" || v.fuelType === "Electricity") return "Electric";
  if (v.atvType === "Plug-in Hybrid") return "Plug-in hybrid";
  if (/diesel/i.test(v.fuelType)) return "Diesel";
  if (v.atvType === "Hybrid") return "Hybrid";
  return v.fuelType;
}

const LARGE_CLASS = /sport utility|pickup|van|special purpose/i;

// Maps an EPA vehicle onto the Google Form's "Vehicle Category" answer.
// Gas (including hybrid) cars use the two listed options; anything else is
// sent as an "Other" answer naming the car and its fuel.
export function vehicleCategoryFor(v: VehicleInfo): { category: string; other: string } {
  const gasoline =
    /gasoline/i.test(v.fuelType) && v.atvType !== "EV" && v.atvType !== "Plug-in Hybrid";
  if (gasoline) {
    const [sedan, large] = VEHICLE_CATEGORIES;
    return { category: LARGE_CLASS.test(v.vehicleClass) ? large : sedan, other: "" };
  }
  return { category: OTHER_OPTION, other: `${vehicleLabel(v)} (${fuelLabel(v)})` };
}

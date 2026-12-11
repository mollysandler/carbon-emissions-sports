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

export function fuelLabel(v: VehicleInfo): string {
  if (v.atvType === "EV" || v.fuelType === "Electricity") return "Electric";
  if (v.atvType === "Plug-in Hybrid") return "Plug-in hybrid";
  if (/diesel/i.test(v.fuelType)) return "Diesel";
  if (v.atvType === "Hybrid") return "Hybrid";
  return v.fuelType;
}

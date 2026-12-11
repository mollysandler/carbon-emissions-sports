// The trip form's questions and options. Submissions are saved to the
// "Trips (website)" tab of the responses spreadsheet (see lib/sheet.ts).

export const TRAVEL_REASONS = ["Tournament", "Practice"] as const;
export const PEOPLE_IN_VEHICLE = ["1", "2", "3", "4", "5", "6", "7 or more"] as const;

export { OTHER_OPTION } from "./form-utils";

export interface TripSubmission {
  team: string;
  driverName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  travelReason: string; // one of TRAVEL_REASONS, or OTHER_OPTION
  travelReasonOther?: string;
  stops: string; // numbered, one stop per line
  peopleInVehicle: string; // one of PEOPLE_IN_VEHICLE
  // The car: picked from EPA data (with fuel, MPG and CO₂), or typed in
  vehicle: string;
  vehicleFuel?: string;
  vehicleMpg?: string;
  vehicleCo2?: string;
}

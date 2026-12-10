// The trip form's questions and options, matching the "Ultimate Climate
// Tracker" Google Form. Site submissions are saved to the "Trips (website)" tab
// of the responses spreadsheet (see lib/sheet.ts). Until that's set up, they
// fall back to this Google Form, using the entry IDs below.

export const GOOGLE_FORM_ID =
  "1FAIpQLSdULQIqoF2R8MwchOeh-ZVOBUE0ZmBFcplaqd8D-av-7uAnPA";

export const GOOGLE_FORM_ENTRIES = {
  team: "entry.1544314866",
  driverName: "entry.2089051517",
  startDate: "entry.259907680",
  endDate: "entry.563274686",
  travelReason: "entry.1537764975",
  stops: "entry.1465533632",
  vehicleCategory: "entry.1209112706",
  peopleInVehicle: "entry.559976119",
} as const;

// Choice values must match the Google Form's options exactly.
export const TRAVEL_REASONS = ["Tournament", "Practice"] as const;
export const VEHICLE_CATEGORIES = [
  "Gasoline sedan/hatchback",
  "Gasoline SUV, pickup, or minivan",
] as const;
export const PEOPLE_IN_VEHICLE = ["1", "2", "3", "4", "5", "6", "7 or more"] as const;

export { OTHER_OPTION } from "./google-form";

export interface TripSubmission {
  team: string;
  driverName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  travelReason: string; // one of TRAVEL_REASONS, or OTHER_OPTION
  travelReasonOther?: string;
  stops: string;
  vehicleCategory: string; // one of VEHICLE_CATEGORIES, or OTHER_OPTION
  vehicleCategoryOther?: string;
  peopleInVehicle: string; // one of PEOPLE_IN_VEHICLE
  // Filled in when the driver picks their car from EPA data
  vehicle?: string;
  vehicleMpg?: string;
  vehicleCo2?: string;
}

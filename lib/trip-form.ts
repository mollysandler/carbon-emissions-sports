// Shared definition of the "Ultimate Climate Tracker" Google Form.
// Submissions from the site are forwarded to this form, so responses land in
// the same linked Google Sheet as responses submitted on Google Forms itself.
//
// If a question is added, removed or renamed in the Google Form, its entry IDs
// may change: update GOOGLE_FORM_ENTRIES to match.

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

// Value Google Forms expects when the "Other" choice is selected.
export const OTHER_OPTION = "__other_option__";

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
}

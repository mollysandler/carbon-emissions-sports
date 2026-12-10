import { NextResponse } from "next/server";
import {
  DATE_RE,
  OTHER_OPTION,
  appendChoice,
  appendDate,
  submitGoogleForm,
  text,
} from "@/lib/google-form";
import { appendToSheet, sheetConfigured } from "@/lib/sheet";
import {
  GOOGLE_FORM_ENTRIES as E,
  GOOGLE_FORM_ID,
  PEOPLE_IN_VEHICLE,
  TRAVEL_REASONS,
  VEHICLE_CATEGORIES,
  type TripSubmission,
} from "@/lib/trip-form";

function validate(body: Partial<TripSubmission>): string | null {
  if (!text(body.team)) return "Team is required.";
  if (!text(body.driverName)) return "Driver name is required.";
  if (!DATE_RE.test(text(body.startDate))) return "Travel start date is required.";
  if (!DATE_RE.test(text(body.endDate))) return "Travel end date is required.";
  if (text(body.endDate) < text(body.startDate))
    return "Travel end date can't be before the start date.";

  const reason = text(body.travelReason);
  if (reason === OTHER_OPTION) {
    if (!text(body.travelReasonOther)) return "Please describe the travel reason.";
  } else if (!(TRAVEL_REASONS as readonly string[]).includes(reason)) {
    return "Travel reason is required.";
  }

  if (!text(body.stops)) return "Stops are required.";

  const vehicle = text(body.vehicleCategory);
  if (vehicle === OTHER_OPTION) {
    if (!text(body.vehicleCategoryOther)) return "Please describe the vehicle.";
  } else if (!(VEHICLE_CATEGORIES as readonly string[]).includes(vehicle)) {
    return "Vehicle category is required.";
  }

  if (!(PEOPLE_IN_VEHICLE as readonly string[]).includes(text(body.peopleInVehicle)))
    return "Number of people in the vehicle is required.";

  return null;
}

// A choice answer as written in the sheet: the option, or the "Other" text
const choice = (value: string, other: unknown) =>
  value === OTHER_OPTION ? text(other) : value;

export async function POST(request: Request) {
  let body: Partial<TripSubmission>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const error = validate(body);
  if (error) return NextResponse.json({ error }, { status: 400 });

  let submitError: string | null;

  if (sheetConfigured()) {
    // The "Trips (website)" tab. The first 8 columns match the Google Form's
    // questions so the two can be combined.
    submitError = await appendToSheet("trip", {
      Team: text(body.team),
      "Driver Name": text(body.driverName),
      "Travel Start Date": text(body.startDate),
      "Travel End Date": text(body.endDate),
      "Overall Travel Reason": choice(text(body.travelReason), body.travelReasonOther),
      "Stops in Order": text(body.stops),
      "Vehicle Category": choice(text(body.vehicleCategory), body.vehicleCategoryOther),
      "Average number of people in vehicle": text(body.peopleInVehicle),
      "Vehicle (EPA)": text(body.vehicle),
      "Combined MPG (EPA)": text(body.vehicleMpg),
      "Tailpipe CO₂ g/mile (EPA)": text(body.vehicleCo2),
    });
  } else {
    // Fallback until the sheet script is set up: the original Google Form
    const params = new URLSearchParams();
    params.append(E.team, text(body.team));
    params.append(E.driverName, text(body.driverName));
    appendDate(params, E.startDate, text(body.startDate));
    appendDate(params, E.endDate, text(body.endDate));
    appendChoice(params, E.travelReason, text(body.travelReason), body.travelReasonOther);
    params.append(E.stops, text(body.stops));
    appendChoice(params, E.vehicleCategory, text(body.vehicleCategory), body.vehicleCategoryOther);
    params.append(E.peopleInVehicle, text(body.peopleInVehicle));
    submitError = await submitGoogleForm(GOOGLE_FORM_ID, params);
  }

  if (submitError) return NextResponse.json({ error: submitError }, { status: 502 });
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { DATE_RE, OTHER_OPTION, text } from "@/lib/form-utils";
import { appendToSheet, sheetConfigured } from "@/lib/sheet";
import { PEOPLE_IN_VEHICLE, TRAVEL_REASONS, type TripSubmission } from "@/lib/trip-form";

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
  if (!text(body.vehicle)) return "Please pick your car, or type it in.";

  if (!(PEOPLE_IN_VEHICLE as readonly string[]).includes(text(body.peopleInVehicle)))
    return "Number of people in the vehicle is required.";

  return null;
}

export async function POST(request: Request) {
  if (!sheetConfigured()) {
    return NextResponse.json(
      { error: "Trip logging isn't set up yet. Check back soon!" },
      { status: 503 },
    );
  }

  let body: Partial<TripSubmission>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const error = validate(body);
  if (error) return NextResponse.json({ error }, { status: 400 });

  const reason = text(body.travelReason);

  // The "Trips (website)" tab. Column names match the original Google Form's
  // questions where they overlap, so the two can be combined.
  const submitError = await appendToSheet("trip", {
    Team: text(body.team),
    "Driver Name": text(body.driverName),
    "Travel Start Date": text(body.startDate),
    "Travel End Date": text(body.endDate),
    "Overall Travel Reason": reason === OTHER_OPTION ? text(body.travelReasonOther) : reason,
    "Stops in Order": text(body.stops),
    "Average number of people in vehicle": text(body.peopleInVehicle),
    Vehicle: text(body.vehicle),
    "Fuel Type": text(body.vehicleFuel),
    "Combined MPG (EPA)": text(body.vehicleMpg),
    "Tailpipe CO₂ g/mile (EPA)": text(body.vehicleCo2),
  });

  if (submitError) return NextResponse.json({ error: submitError }, { status: 502 });
  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import {
  GOOGLE_FORM_ENTRIES as E,
  GOOGLE_FORM_ID,
  OTHER_OPTION,
  PEOPLE_IN_VEHICLE,
  TRAVEL_REASONS,
  VEHICLE_CATEGORIES,
  type TripSubmission,
} from "@/lib/trip-form";

const FORM_RESPONSE_URL = `https://docs.google.com/forms/d/e/${GOOGLE_FORM_ID}/formResponse`;
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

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

function appendDate(params: URLSearchParams, entry: string, value: string) {
  const [, year, month, day] = DATE_RE.exec(value)!;
  params.append(`${entry}_year`, year);
  params.append(`${entry}_month`, String(Number(month)));
  params.append(`${entry}_day`, String(Number(day)));
}

function appendChoice(
  params: URLSearchParams,
  entry: string,
  value: string,
  other: string | undefined,
) {
  params.append(entry, value);
  if (value === OTHER_OPTION) {
    params.append(`${entry}.other_option_response`, text(other));
  }
}

export async function POST(request: Request) {
  let body: Partial<TripSubmission>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const error = validate(body);
  if (error) return NextResponse.json({ error }, { status: 400 });

  const params = new URLSearchParams();
  params.append(E.team, text(body.team));
  params.append(E.driverName, text(body.driverName));
  appendDate(params, E.startDate, text(body.startDate));
  appendDate(params, E.endDate, text(body.endDate));
  appendChoice(params, E.travelReason, text(body.travelReason), body.travelReasonOther);
  params.append(E.stops, text(body.stops));
  appendChoice(params, E.vehicleCategory, text(body.vehicleCategory), body.vehicleCategoryOther);
  params.append(E.peopleInVehicle, text(body.peopleInVehicle));

  try {
    const res = await fetch(FORM_RESPONSE_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      redirect: "follow",
    });
    if (!res.ok) {
      console.error("Google Form rejected submission", res.status);
      return NextResponse.json(
        { error: "The form service rejected the submission. Please try again." },
        { status: 502 },
      );
    }
  } catch (err) {
    console.error("Could not reach Google Forms", err);
    return NextResponse.json(
      { error: "Couldn't reach the form service. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}

import { NextResponse } from "next/server";
import { DATE_RE, OTHER_OPTION, text } from "@/lib/google-form";
import { appendToSheet, sheetConfigured } from "@/lib/sheet";
import { ACTION_SUBMISSIONS_OPEN, ACTION_TYPES, type ActionSubmission } from "@/lib/climate-actions";

function validate(body: Partial<ActionSubmission>): string | null {
  if (!text(body.name)) return "Your name is required.";
  if (!text(body.team)) return "Team is required.";
  if (!DATE_RE.test(text(body.date))) return "Date of the action is required.";

  const type = text(body.actionType);
  if (type === OTHER_OPTION) {
    if (!text(body.actionTypeOther)) return "Please describe the type of action.";
  } else if (!(ACTION_TYPES as readonly string[]).includes(type)) {
    return "Type of action is required.";
  }

  if (!text(body.description)) return "Please describe what you did.";

  const kg = Number(text(body.co2Kg));
  if (!text(body.co2Kg) || !Number.isFinite(kg) || kg < 0)
    return "Enter the CO₂ amount in kg as a number (0 or more).";

  const link = text(body.proofLink);
  if (link && !/^https?:\/\//i.test(link)) return "The proof link should start with http:// or https://.";

  return null;
}

export async function POST(request: Request) {
  if (!ACTION_SUBMISSIONS_OPEN || !sheetConfigured()) {
    return NextResponse.json(
      { error: "Climate action submissions aren't open yet. Check back soon!" },
      { status: 503 },
    );
  }

  let body: Partial<ActionSubmission>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const error = validate(body);
  if (error) return NextResponse.json({ error }, { status: 400 });

  const type = text(body.actionType);
  const submitError = await appendToSheet("action", {
    Name: text(body.name),
    Team: text(body.team),
    "Date of Action": text(body.date),
    "Type of Action": type === OTHER_OPTION ? text(body.actionTypeOther) : type,
    Description: text(body.description),
    "CO₂ Sequestered or Offset (kg)": Number(text(body.co2Kg)),
    "How Estimated": text(body.estimateMethod),
    "Proof Link": text(body.proofLink),
    Status: "Pending review",
  });

  if (submitError) return NextResponse.json({ error: submitError }, { status: 502 });
  return NextResponse.json({ ok: true });
}

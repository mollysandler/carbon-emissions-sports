import { NextResponse } from "next/server";
import {
  DATE_RE,
  OTHER_OPTION,
  appendChoice,
  appendDate,
  submitGoogleForm,
  text,
} from "@/lib/google-form";
import {
  ACTION_FORM_ENTRIES as E,
  ACTION_FORM_ID,
  ACTION_TYPES,
  actionFormConfigured,
  type ActionSubmission,
} from "@/lib/climate-actions";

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
  if (!actionFormConfigured()) {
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

  const params = new URLSearchParams();
  params.append(E.name, text(body.name));
  params.append(E.team, text(body.team));
  appendDate(params, E.date, text(body.date));
  appendChoice(params, E.actionType, text(body.actionType), body.actionTypeOther);
  params.append(E.description, text(body.description));
  params.append(E.co2Kg, text(body.co2Kg));
  params.append(E.estimateMethod, text(body.estimateMethod));
  params.append(E.proofLink, text(body.proofLink));

  const submitError = await submitGoogleForm(ACTION_FORM_ID, params);
  if (submitError) return NextResponse.json({ error: submitError }, { status: 502 });
  return NextResponse.json({ ok: true });
}

// Server-side helpers for forwarding a site form to a Google Form, so responses
// land in the Google Form's linked spreadsheet.

export const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

// Value Google Forms expects when a multiple-choice "Other" option is selected.
export const OTHER_OPTION = "__other_option__";

export function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

// Date questions (with year) are sent as three fields.
export function appendDate(params: URLSearchParams, entry: string, value: string) {
  const [, year, month, day] = DATE_RE.exec(value)!;
  params.append(`${entry}_year`, year);
  params.append(`${entry}_month`, String(Number(month)));
  params.append(`${entry}_day`, String(Number(day)));
}

// Multiple-choice questions, including the "Other" write-in.
export function appendChoice(
  params: URLSearchParams,
  entry: string,
  value: string,
  other: unknown,
) {
  params.append(entry, value);
  if (value === OTHER_OPTION) {
    params.append(`${entry}.other_option_response`, text(other));
  }
}

// Returns an error message for the user, or null on success.
export async function submitGoogleForm(
  formId: string,
  params: URLSearchParams,
): Promise<string | null> {
  try {
    const res = await fetch(`https://docs.google.com/forms/d/e/${formId}/formResponse`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      redirect: "follow",
    });
    if (!res.ok) {
      console.error("Google Form rejected submission", res.status);
      return "The form service rejected the submission. Please try again.";
    }
    return null;
  } catch (err) {
    console.error("Could not reach Google Forms", err);
    return "Couldn't reach the form service. Please try again.";
  }
}

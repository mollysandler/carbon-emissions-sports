// Server-only: appends website submissions to tabs in the responses
// spreadsheet, through the Apps Script web app in google-apps-script/Code.gs.
//
// Needs two environment variables (in Vercel, and in .env.local to test locally):
//   SHEETS_WEBHOOK_URL     the Apps Script web app URL (ends in /exec)
//   SHEETS_WEBHOOK_SECRET  the same value as the script's SITE_SECRET property

export type SheetTab = "trip" | "action";

// Column header → value. New headers become new columns in the tab.
export type SheetRow = Record<string, string | number>;

export function sheetConfigured(): boolean {
  return Boolean(process.env.SHEETS_WEBHOOK_URL && process.env.SHEETS_WEBHOOK_SECRET);
}

// Returns an error message for the user, or null on success.
export async function appendToSheet(type: SheetTab, row: SheetRow): Promise<string | null> {
  const url = process.env.SHEETS_WEBHOOK_URL;
  const secret = process.env.SHEETS_WEBHOOK_SECRET;
  if (!url || !secret) return "Submissions aren't set up yet. Check back soon!";

  try {
    // Apps Script answers a POST with a redirect to the result, which fetch follows
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ secret, type, row }),
      redirect: "follow",
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok) {
      console.error("Sheet webhook rejected submission", res.status, data?.error);
      return "Couldn't save your submission. Please try again.";
    }
    return null;
  } catch (err) {
    console.error("Could not reach sheet webhook", err);
    return "Couldn't save your submission. Please try again.";
  }
}

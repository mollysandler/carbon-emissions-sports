// Small helpers shared by the site's forms and their API routes.

export const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

// Value a multiple-choice field holds when its "Other" write-in is selected.
export const OTHER_OPTION = "__other_option__";

export function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

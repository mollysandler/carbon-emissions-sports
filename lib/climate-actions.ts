import { getTeamEmissions } from "./emissions-data";

// ---- Submission form ----
// Climate-action claims are forwarded to a Google Form, the same way trips are.
// To turn submissions on: create the Google Form with the questions below, then
// fill in its ID (from the form's /d/e/<ID>/viewform link) and each question's
// entry ID. Until then the form tells people submissions aren't open yet.

export const ACTION_FORM_ID = "";

export const ACTION_FORM_ENTRIES = {
  name: "", // Short answer: Your Name
  team: "", // Short answer: Team
  date: "", // Date (with year): Date of Action
  actionType: "", // Multiple choice, with "Other": Type of Action
  description: "", // Paragraph: What did you do?
  co2Kg: "", // Short answer: CO₂ sequestered or offset (kg)
  estimateMethod: "", // Short answer: How did you estimate it?
  proofLink: "", // Short answer: Link to photo or receipt
} as const;

export function actionFormConfigured(): boolean {
  return Boolean(ACTION_FORM_ID) && Object.values(ACTION_FORM_ENTRIES).every(Boolean);
}

// Choice values must match the Google Form's options exactly.
export const ACTION_TYPES = [
  "Tree planting",
  "Habitat restoration or cleanup",
  "Donation to a carbon offset organization",
] as const;

// EPA Greenhouse Gas Equivalencies: one tree seedling grown for 10 years
// sequesters about 0.060 metric tons (60 kg) of CO₂.
export const KG_CO2_PER_TREE = 60;

export interface ActionSubmission {
  name: string;
  team: string;
  date: string; // YYYY-MM-DD
  actionType: string; // one of ACTION_TYPES, or OTHER_OPTION
  actionTypeOther?: string;
  description: string;
  co2Kg: string;
  estimateMethod?: string;
  proofLink?: string;
}

// ---- Approved actions ----
// Copy reviewed submissions from the responses spreadsheet here. Only actions
// listed here count toward the leaderboard. `team` must match a team name in
// lib/emissions-data.ts for its offsets to be set against that team's travel.

export interface ClimateAction {
  id: string;
  name: string;
  team: string;
  date: string;
  actionType: string;
  description: string;
  co2Kg: number;
}

// PLACEHOLDER - Replace with real, reviewed actions
export const climateActions: ClimateAction[] = [
  {
    id: "a1",
    name: "Player A",
    team: "Team Alpha",
    date: "2024-10-20",
    actionType: "Tree planting",
    description: "Planted 2 trees at the community park volunteer day.",
    co2Kg: 120,
  },
  {
    id: "a2",
    name: "Player F",
    team: "Team Beta",
    date: "2024-11-05",
    actionType: "Donation to a carbon offset organization",
    description: "Donated to fund 0.15 tonnes of verified offsets.",
    co2Kg: 150,
  },
  {
    id: "a3",
    name: "Player C",
    team: "Team Alpha",
    date: "2024-11-12",
    actionType: "Habitat restoration or cleanup",
    description: "Wetland restoration planting with the city parks crew.",
    co2Kg: 40,
  },
];

// ---- Leaderboard ----

export interface LeaderboardRow {
  team: string;
  emissionsKg: number;
  offsetKg: number;
  netKg: number;
  percentOffset: number; // 0–100+, of travel emissions
  actionCount: number;
}

// Teams ranked by the share of their travel emissions they've offset.
export function getOffsetLeaderboard(): LeaderboardRow[] {
  const emissions = new Map(getTeamEmissions().map((t) => [t.name, t.total]));
  const teamNames = new Set([...emissions.keys(), ...climateActions.map((a) => a.team)]);

  return [...teamNames]
    .map((team) => {
      const actions = climateActions.filter((a) => a.team === team);
      const emissionsKg = emissions.get(team) ?? 0;
      const offsetKg = actions.reduce((sum, a) => sum + a.co2Kg, 0);
      return {
        team,
        emissionsKg,
        offsetKg,
        netKg: emissionsKg - offsetKg,
        percentOffset: emissionsKg > 0 ? (offsetKg / emissionsKg) * 100 : 0,
        actionCount: actions.length,
      };
    })
    .sort((a, b) => b.percentOffset - a.percentOffset || b.offsetKg - a.offsetKg);
}

export function getRecentActions(limit = 10): ClimateAction[] {
  return [...climateActions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}

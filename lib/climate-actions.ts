import { getTeamEmissions } from "./emissions-data";

// ---- Submission form ----
// Set to true when the climate action program launches. While false, the form
// shows "not open yet" and the server rejects submissions.
export const ACTION_SUBMISSIONS_OPEN = false;

// Claims are saved to the "Climate Actions (website)" tab of the responses
// spreadsheet (see lib/sheet.ts), marked "Pending review".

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
// Copy reviewed submissions from the "Climate Actions (website)" tab here. Only actions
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

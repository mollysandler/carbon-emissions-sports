// CO2 emissions constant: average grams CO2 per mile per person for a car
// Based on EPA estimate of ~404 grams CO2 per mile for average passenger vehicle
// Divided by carpool size to get per-person emissions
const CO2_GRAMS_PER_MILE = 404;

export interface TravelEntry {
  id: string;
  type: "tournament" | "practice";
  season: string; // e.g. "2024"; a season is made up of several tournaments
  event: string; // tournament name for tournament trips
  date: string;
  milesOneWay: number;
  carpoolSize: number;
  participants: string[];
}

export interface Player {
  id: string;
  name: string;
  team: string;
}

export interface Team {
  id: string;
  name: string;
}

// PLACEHOLDER DATA - Replace with real data
export const teams: Team[] = [
  { id: "team-1", name: "Team Alpha" },
  { id: "team-2", name: "Team Beta" },
];

export const players: Player[] = [
  { id: "player-1", name: "Player A", team: "team-1" },
  { id: "player-2", name: "Player B", team: "team-1" },
  { id: "player-3", name: "Player C", team: "team-1" },
  { id: "player-4", name: "Player D", team: "team-1" },
  { id: "player-5", name: "Player E", team: "team-2" },
  { id: "player-6", name: "Player F", team: "team-2" },
  { id: "player-7", name: "Player G", team: "team-2" },
  { id: "player-8", name: "Player H", team: "team-2" },
];

export const travelData: TravelEntry[] = [
  // PLACEHOLDER - Tournament travel
  {
    id: "t1",
    type: "tournament",
    season: "2024",
    event: "Fall Championship",
    date: "2024-10-15",
    milesOneWay: 150,
    carpoolSize: 4,
    participants: ["player-1", "player-2", "player-3", "player-4"],
  },
  {
    id: "t2a",
    type: "tournament",
    season: "2024",
    event: "Regional Qualifier",
    date: "2024-11-02",
    milesOneWay: 85,
    carpoolSize: 2,
    participants: ["player-1", "player-2"],
  },
  {
    id: "t2b",
    type: "tournament",
    season: "2024",
    event: "Regional Qualifier",
    date: "2024-11-02",
    milesOneWay: 85,
    carpoolSize: 3,
    participants: ["player-5", "player-6", "player-7"],
  },
  {
    id: "t3a",
    type: "tournament",
    season: "2024",
    event: "State Finals",
    date: "2024-11-20",
    milesOneWay: 220,
    carpoolSize: 3,
    participants: ["player-1", "player-2", "player-3", "player-4"],
  },
  {
    id: "t3b",
    type: "tournament",
    season: "2024",
    event: "State Finals",
    date: "2024-11-20",
    milesOneWay: 220,
    carpoolSize: 4,
    participants: ["player-5", "player-6", "player-7", "player-8"],
  },
  // PLACEHOLDER - Practice travel
  {
    id: "p1",
    type: "practice",
    season: "2024",
    event: "Weekly Practice",
    date: "2024-10-01",
    milesOneWay: 12,
    carpoolSize: 2,
    participants: ["player-1", "player-2", "player-3", "player-4"],
  },
  {
    id: "p2",
    type: "practice",
    season: "2024",
    event: "Weekly Practice",
    date: "2024-10-08",
    milesOneWay: 12,
    carpoolSize: 2,
    participants: ["player-1", "player-2", "player-3", "player-5", "player-6"],
  },
  {
    id: "p3",
    type: "practice",
    season: "2024",
    event: "Weekly Practice",
    date: "2024-10-15",
    milesOneWay: 12,
    carpoolSize: 3,
    participants: ["player-1", "player-2", "player-3", "player-4", "player-7", "player-8"],
  },
  {
    id: "p4",
    type: "practice",
    season: "2024",
    event: "Weekly Practice",
    date: "2024-10-22",
    milesOneWay: 12,
    carpoolSize: 2,
    participants: ["player-2", "player-3", "player-4", "player-5", "player-6", "player-7"],
  },
  {
    id: "p5",
    type: "practice",
    season: "2024",
    event: "Weekly Practice",
    date: "2024-10-29",
    milesOneWay: 12,
    carpoolSize: 2,
    participants: ["player-1", "player-3", "player-4", "player-5", "player-8"],
  },
];

// Tournament results, entered by hand. `tournament` and `season` must match the
// trip data exactly. Winners can be any team name, tracked here or not.
// The climate award is not entered: it's calculated from the trip data.
export interface TournamentResult {
  tournament: string;
  season: string;
  winner?: string;
  spiritAward?: string;
}

// PLACEHOLDER - Replace with real results
export const tournamentResults: TournamentResult[] = [
  { tournament: "Fall Championship", season: "2024", winner: "Team Alpha", spiritAward: "Team Alpha" },
  { tournament: "Regional Qualifier", season: "2024", winner: "Team Beta", spiritAward: "Team Alpha" },
  { tournament: "State Finals", season: "2024", winner: "Team Alpha", spiritAward: "Team Beta" },
];

// Calculate CO2 emissions in kg for a travel entry per person
export function calculateCO2(milesOneWay: number, carpoolSize: number): number {
  const totalMiles = milesOneWay * 2; // round trip
  const gramsPerPerson = (totalMiles * CO2_GRAMS_PER_MILE) / carpoolSize;
  return gramsPerPerson / 1000; // convert to kg
}

// ---- Filtering ----

export const ALL = "all";

export interface TripFilter {
  season: string; // ALL or a season
  tournament: string; // ALL or a tournament name
}

export function getSeasons(): string[] {
  return [...new Set(travelData.map((t) => t.season))].sort().reverse();
}

// Tournaments in a season (or every season), in date order
export function getTournaments(season: string): string[] {
  const firstDate: Record<string, string> = {};
  travelData
    .filter((t) => t.type === "tournament" && (season === ALL || t.season === season))
    .forEach((t) => {
      if (!firstDate[t.event] || t.date < firstDate[t.event]) firstDate[t.event] = t.date;
    });
  return Object.keys(firstDate).sort((a, b) => firstDate[a].localeCompare(firstDate[b]));
}

export function filterTrips(filter: TripFilter): TravelEntry[] {
  return travelData.filter(
    (t) =>
      (filter.season === ALL || t.season === filter.season) &&
      (filter.tournament === ALL || (t.type === "tournament" && t.event === filter.tournament)),
  );
}

// ---- Aggregates (pass the trips to include; defaults to all trips) ----

// Emissions per player, for players who took at least one of the given trips
export function getPlayerEmissions(trips: TravelEntry[] = travelData) {
  return players
    .map((player) => {
      const playerTrips = trips.filter((t) => t.participants.includes(player.id));
      let tournament = 0;
      let practice = 0;
      playerTrips.forEach((t) => {
        const co2 = calculateCO2(t.milesOneWay, t.carpoolSize);
        if (t.type === "tournament") tournament += co2;
        else practice += co2;
      });
      const lastUpdated = playerTrips.reduce(
        (latest, t) => (t.date > latest ? t.date : latest),
        "",
      );
      return {
        ...player,
        tournament,
        practice,
        total: tournament + practice,
        tripCount: playerTrips.length,
        lastUpdated,
      };
    })
    .filter((p) => p.tripCount > 0);
}

// Emissions per team, for teams with at least one player on the given trips.
// Averages only count players who traveled, so a team that joins partway
// through a season isn't diluted by tournaments it didn't attend.
export function getTeamEmissions(trips: TravelEntry[] = travelData) {
  const playerEmissions = getPlayerEmissions(trips);

  return teams
    .map((team) => {
      const teamPlayers = playerEmissions.filter((p) => p.team === team.id);
      const tournament = teamPlayers.reduce((sum, p) => sum + p.tournament, 0);
      const practice = teamPlayers.reduce((sum, p) => sum + p.practice, 0);
      const total = tournament + practice;
      const tripCount = teamPlayers.reduce((sum, p) => sum + p.tripCount, 0);
      const avgPerPlayer = teamPlayers.length > 0 ? total / teamPlayers.length : 0;
      const lastUpdated = teamPlayers.reduce(
        (latest, p) => (p.lastUpdated > latest ? p.lastUpdated : latest),
        "",
      );

      return {
        ...team,
        tournament,
        practice,
        total,
        tripCount,
        playerCount: teamPlayers.length,
        avgPerPlayer,
        lastUpdated,
      };
    })
    .filter((t) => t.playerCount > 0);
}

// Summary stats for the given trips
export function getSummaryStats(trips: TravelEntry[] = travelData) {
  const playerEmissions = getPlayerEmissions(trips);
  const totalCO2 = playerEmissions.reduce((sum, p) => sum + p.total, 0);
  const tournamentCO2 = playerEmissions.reduce((sum, p) => sum + p.tournament, 0);
  const practiceCO2 = playerEmissions.reduce((sum, p) => sum + p.practice, 0);
  const totalMiles = trips.reduce((sum, t) => sum + t.milesOneWay * 2 * t.participants.length, 0);
  const avgCarpoolSize =
    trips.length > 0 ? trips.reduce((sum, t) => sum + t.carpoolSize, 0) / trips.length : 0;

  return {
    totalCO2,
    tournamentCO2,
    practiceCO2,
    totalMiles,
    avgCarpoolSize,
    totalTrips: trips.length,
    playerCount: playerEmissions.length,
    teamCount: new Set(playerEmissions.map((p) => p.team)).size,
  };
}

// ---- Tournament stats ----

export interface TournamentStats {
  tournament: string;
  season: string;
  date: string; // first trip date
  winner?: string;
  spiritAward?: string;
  // Team(s) with the lowest average CO2 per traveling player. Empty when
  // fewer than two tracked teams traveled, since there's nothing to compare.
  climateAward: { teams: string[]; avgPerPlayer: number } | null;
  totalCO2: number;
  teamCount: number;
  playerCount: number;
}

export function getTournamentStats(filter: TripFilter): TournamentStats[] {
  return getTournaments(filter.season)
    .filter((name) => filter.tournament === ALL || name === filter.tournament)
    .flatMap((name) => {
      // The same tournament name can recur across seasons: one row per season
      const seasons = [
        ...new Set(
          travelData
            .filter((t) => t.type === "tournament" && t.event === name)
            .map((t) => t.season)
            .filter((s) => filter.season === ALL || s === filter.season),
        ),
      ];
      return seasons.map((season) => {
        const trips = filterTrips({ season, tournament: name });
        const teamStats = getTeamEmissions(trips);
        const result = tournamentResults.find(
          (r) => r.tournament === name && r.season === season,
        );

        let climateAward: TournamentStats["climateAward"] = null;
        if (teamStats.length >= 2) {
          const lowest = Math.min(...teamStats.map((t) => t.avgPerPlayer));
          climateAward = {
            teams: teamStats
              .filter((t) => Math.abs(t.avgPerPlayer - lowest) < 1e-9)
              .map((t) => t.name),
            avgPerPlayer: lowest,
          };
        }

        return {
          tournament: name,
          season,
          date: trips.reduce((d, t) => (!d || t.date < d ? t.date : d), ""),
          winner: result?.winner,
          spiritAward: result?.spiritAward,
          climateAward,
          totalCO2: teamStats.reduce((sum, t) => sum + t.total, 0),
          teamCount: teamStats.length,
          playerCount: teamStats.reduce((sum, t) => sum + t.playerCount, 0),
        };
      });
    })
    .sort((a, b) => a.date.localeCompare(b.date));
}

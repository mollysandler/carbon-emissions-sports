"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ALL, getTournamentStats, type TripFilter } from "@/lib/emissions-data";

const formatDate = (date: string) =>
  date
    ? new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "—";

function Award({ children, className }: { children?: React.ReactNode; className: string }) {
  if (!children) return <span className="text-muted-foreground">—</span>;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${className}`}
    >
      {children}
    </span>
  );
}

export function TournamentStats({ filter }: { filter: TripFilter }) {
  const rows = getTournamentStats(filter);

  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-foreground">Tournament Results</CardTitle>
        <CardDescription>
          The climate award goes to the team with the lowest CO₂ per traveling player.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No tournaments recorded for this selection.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Tournament</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">Winner</TableHead>
                <TableHead className="text-muted-foreground">Spirit Award</TableHead>
                <TableHead className="text-muted-foreground">Climate Award</TableHead>
                <TableHead className="text-right text-muted-foreground">Teams</TableHead>
                <TableHead className="text-right text-muted-foreground">Total CO₂</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={`${row.season}-${row.tournament}`} className="border-border">
                  <TableCell className="font-medium text-foreground">
                    {row.tournament}
                    {filter.season === ALL && (
                      <span className="ml-2 text-xs text-muted-foreground">{row.season}</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {formatDate(row.date)}
                  </TableCell>
                  <TableCell>
                    <Award className="bg-chart-4/10 text-chart-4">{row.winner}</Award>
                  </TableCell>
                  <TableCell>
                    <Award className="bg-chart-3/10 text-chart-3">{row.spiritAward}</Award>
                  </TableCell>
                  <TableCell>
                    {row.climateAward ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Award className="bg-primary/10 text-primary">
                          {row.climateAward.teams.join(" & ")}
                        </Award>
                        <span className="text-xs text-muted-foreground">
                          {row.climateAward.avgPerPlayer.toFixed(1)} kg/player
                        </span>
                      </div>
                    ) : (
                      <span
                        className="text-sm text-muted-foreground"
                        title="Needs at least two tracked teams at the tournament"
                      >
                        —
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right text-foreground">{row.teamCount}</TableCell>
                  <TableCell className="text-right font-semibold text-primary">
                    {row.totalCO2.toFixed(1)} kg
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

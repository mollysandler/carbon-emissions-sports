import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getOffsetLeaderboard, getRecentActions } from "@/lib/climate-actions";

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

export function OffsetLeaderboard() {
  const rows = getOffsetLeaderboard();
  const recent = getRecentActions(5);

  return (
    <div className="space-y-6">
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-foreground">Offset Leaderboard</CardTitle>
          <CardDescription>
            Teams ranked by how much of their travel emissions they&apos;ve offset with reviewed
            climate actions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {rows.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No climate actions yet. Be the first!
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="w-10 text-muted-foreground">#</TableHead>
                  <TableHead className="text-muted-foreground">Team</TableHead>
                  <TableHead className="text-right text-muted-foreground">Travel CO₂</TableHead>
                  <TableHead className="text-right text-muted-foreground">Offset</TableHead>
                  <TableHead className="text-right text-muted-foreground">Net CO₂</TableHead>
                  <TableHead className="w-48 text-muted-foreground">% Offset</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row, i) => (
                  <TableRow key={row.team} className="border-border">
                    <TableCell className="font-semibold text-muted-foreground">{i + 1}</TableCell>
                    <TableCell className="font-medium text-foreground">
                      {row.team}
                      <span className="ml-2 text-xs text-muted-foreground">
                        {row.actionCount} {row.actionCount === 1 ? "action" : "actions"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-foreground">
                      {row.emissionsKg.toFixed(1)} kg
                    </TableCell>
                    <TableCell className="text-right text-primary">
                      −{row.offsetKg.toFixed(1)} kg
                    </TableCell>
                    <TableCell className="text-right font-semibold text-foreground">
                      {row.netKg.toFixed(1)} kg
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={Math.min(row.percentOffset, 100)} className="h-2" />
                        <span className="w-12 text-right text-xs text-muted-foreground">
                          {row.emissionsKg > 0 ? `${Math.round(row.percentOffset)}%` : "—"}
                        </span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {recent.length > 0 && (
        <Card className="border-border bg-card">
          <CardHeader>
            <CardTitle className="text-foreground">Recent Climate Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {recent.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {a.name} <span className="text-muted-foreground">· {a.team}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">{a.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.actionType} · {formatDate(a.date)}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-primary">
                    −{a.co2Kg} kg
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

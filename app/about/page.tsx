import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "About Us | CO2 Emissions Tracker",
};

// PLACEHOLDER - Replace with the climate team's real info
const MISSION =
  "We're a group of players working to measure and shrink the carbon footprint of club ultimate travel — and to make climate action part of team culture.";

const TEAM_MEMBERS: { name: string; role: string }[] = [
  { name: "Name", role: "Role" },
  { name: "Name", role: "Role" },
  { name: "Name", role: "Role" },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">About Us</h1>
        <p className="mt-2 text-lg text-muted-foreground">{MISSION}</p>
      </div>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-foreground">What we do</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-muted-foreground">
          <p>Coming soon.</p>
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-foreground">The Climate Team</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-4 sm:grid-cols-3">
            {TEAM_MEMBERS.map((m, i) => (
              <li key={i} className="rounded-lg border border-border p-4">
                <p className="font-medium text-foreground">{m.name}</p>
                <p className="text-sm text-muted-foreground">{m.role}</p>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <section className="rounded-lg border border-border bg-card/50 p-4">
        <p className="text-center text-sm text-muted-foreground">
          <span className="font-medium text-primary">PLACEHOLDER</span> — Team info coming soon.
        </p>
      </section>
    </div>
  );
}

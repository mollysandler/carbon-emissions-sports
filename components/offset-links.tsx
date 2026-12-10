import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";

const ORGANIZATIONS = [
  {
    name: "Gold Standard",
    url: "https://www.goldstandard.org",
    description: "Buy certified carbon credits from independently verified climate projects.",
  },
  {
    name: "Cool Effect",
    url: "https://www.cooleffect.org",
    description: "Nonprofit funding vetted carbon reduction projects around the world.",
  },
  {
    name: "Wren",
    url: "https://www.wren.co",
    description: "Monthly subscription that funds carbon removal and climate projects.",
  },
  {
    name: "One Tree Planted",
    url: "https://onetreeplanted.org",
    description: "Nonprofit reforestation: $1 plants one tree.",
  },
  {
    name: "Arbor Day Foundation",
    url: "https://www.arborday.org",
    description: "Tree planting and forest restoration, plus local planting events.",
  },
];

export function OffsetLinks() {
  return (
    <Card className="border-border bg-card">
      <CardHeader>
        <CardTitle className="text-foreground">Offset Your Travel</CardTitle>
        <CardDescription>
          Donate to organizations that remove or reduce carbon. Got a receipt? Submit it above as a
          climate action. Cutting travel and carpooling is still the most effective step: offsets
          help, but they aren&apos;t a substitute.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ORGANIZATIONS.map((org) => (
            <a
              key={org.name}
              href={org.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-lg border border-border p-4 transition-colors hover:bg-muted/50"
            >
              <p className="flex items-center gap-1.5 font-medium text-foreground">
                {org.name}
                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary" />
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{org.description}</p>
            </a>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

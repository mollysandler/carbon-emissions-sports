import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { OffsetLeaderboard } from "@/components/offset-leaderboard";
import { OffsetLinks } from "@/components/offset-links";
import { sheetConfigured } from "@/lib/sheet";
import { ACTION_SUBMISSIONS_OPEN } from "@/lib/climate-actions";

export const metadata: Metadata = {
  title: "Take Action | CO2 Emissions Tracker",
};

// Render per request so the form opens as soon as the sheet env vars are set
export const dynamic = "force-dynamic";

export default function TakeActionPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Take Action</h1>
        <p className="mt-1 text-muted-foreground">
          Every trip has a footprint. Here&apos;s how your team can balance it out.
        </p>
      </div>

      <section>
        <OffsetLeaderboard />
      </section>

      <section className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <ActionForm open={ACTION_SUBMISSIONS_OPEN && sheetConfigured()} />
        </div>
        <div className="lg:col-span-2">
          <OffsetLinks />
        </div>
      </section>

      <section className="rounded-lg border border-border bg-card/50 p-4">
        <p className="text-center text-sm text-muted-foreground">
          <span className="font-medium text-primary">PLACEHOLDER DATA</span> — The leaderboard and
          actions are examples. Add reviewed actions in{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
            lib/climate-actions.ts
          </code>
          .
        </p>
      </section>
    </div>
  );
}

"use client";

import { SummaryStats } from "@/components/summary-stats";
import { EmissionsTable } from "@/components/emissions-table";
import { InfoSection } from "@/components/info-section";
import { DashboardFilters } from "@/components/dashboard-filters";
import { TournamentStats } from "@/components/tournament-stats";
import { ALL, filterTrips, type TripFilter } from "@/lib/emissions-data";
import { useMemo, useState } from "react";

export default function Home() {
  const [filter, setFilter] = useState<TripFilter>({ season: ALL, tournament: ALL });
  const trips = useMemo(() => filterTrips(filter), [filter]);
  const tournamentSelected = filter.tournament !== ALL;

  return (
    <div className="space-y-8">
      <h1 className="sr-only">Dashboard</h1>

      {/* Info Section */}
      <section>
        <InfoSection />
      </section>

      {/* Filters */}
      <section>
        <DashboardFilters filter={filter} onChange={setFilter} />
      </section>

      {/* Summary Stats */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Overview</h2>
        <SummaryStats trips={trips} />
      </section>

      {/* Emissions Table */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Emissions Breakdown</h2>
        <EmissionsTable trips={trips} showPractice={!tournamentSelected} />
      </section>

      {/* Tournament Results */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Tournaments</h2>
        <TournamentStats filter={filter} />
      </section>

      {/* Data Note */}
      <section className="rounded-lg border border-border bg-card/50 p-4">
        <p className="text-center text-sm text-muted-foreground">
          <span className="font-medium text-primary">PLACEHOLDER DATA</span> — This data is for
          demonstration purposes. Replace the values in{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
            lib/emissions-data.ts
          </code>{" "}
          with your actual travel records.
        </p>
      </section>
    </div>
  );
}

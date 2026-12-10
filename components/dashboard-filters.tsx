"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ALL, getSeasons, getTournaments, type TripFilter } from "@/lib/emissions-data";

export function DashboardFilters({
  filter,
  onChange,
}: {
  filter: TripFilter;
  onChange: (filter: TripFilter) => void;
}) {
  const seasons = getSeasons();
  const tournaments = getTournaments(filter.season);

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="space-y-2">
        <Label htmlFor="season-filter">Season</Label>
        <Select
          value={filter.season}
          // A tournament belongs to one season, so reset it when the season changes
          onValueChange={(season) => onChange({ season, tournament: ALL })}
        >
          <SelectTrigger id="season-filter" className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All seasons</SelectItem>
            {seasons.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tournament-filter">Tournament</Label>
        <Select
          value={filter.tournament}
          onValueChange={(tournament) => onChange({ ...filter, tournament })}
        >
          <SelectTrigger id="tournament-filter" className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All trips (incl. practice)</SelectItem>
            {tournaments.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

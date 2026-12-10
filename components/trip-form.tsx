"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StopsInput, formatStops } from "@/components/stops-input";
import { VehiclePicker } from "@/components/vehicle-picker";
import { vehicleCategoryFor, vehicleLabel, type VehicleInfo } from "@/lib/vehicles";
import {
  OTHER_OPTION,
  PEOPLE_IN_VEHICLE,
  TRAVEL_REASONS,
  VEHICLE_CATEGORIES,
  type TripSubmission,
} from "@/lib/trip-form";

const EMPTY: TripSubmission = {
  team: "",
  driverName: "",
  startDate: "",
  endDate: "",
  travelReason: "",
  travelReasonOther: "",
  stops: "",
  vehicleCategory: "",
  vehicleCategoryOther: "",
  peopleInVehicle: "",
};

type Status = "idle" | "submitting" | "success" | "error";

function Required() {
  return <span className="text-destructive"> *</span>;
}

export function ChoiceWithOther({
  id,
  options,
  value,
  other,
  onChange,
  onOtherChange,
}: {
  id: string;
  options: readonly string[];
  value: string;
  other: string;
  onChange: (value: string) => void;
  onOtherChange: (value: string) => void;
}) {
  return (
    <RadioGroup value={value} onValueChange={onChange} className="gap-3">
      {options.map((option) => (
        <div key={option} className="flex items-center gap-2">
          <RadioGroupItem value={option} id={`${id}-${option}`} />
          <Label htmlFor={`${id}-${option}`} className="font-normal">
            {option}
          </Label>
        </div>
      ))}
      <div className="flex items-center gap-2">
        <RadioGroupItem value={OTHER_OPTION} id={`${id}-other`} />
        <Label htmlFor={`${id}-other`} className="font-normal">
          Other:
        </Label>
        <Input
          aria-label="Other"
          className="h-8 max-w-xs"
          value={other}
          onFocus={() => onChange(OTHER_OPTION)}
          onChange={(e) => {
            onChange(OTHER_OPTION);
            onOtherChange(e.target.value);
          }}
        />
      </div>
    </RadioGroup>
  );
}

export function TripForm() {
  const [form, setForm] = useState<TripSubmission>(EMPTY);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [vehicle, setVehicle] = useState<VehicleInfo | null>(null);
  const [stops, setStops] = useState<string[]>([""]);

  const set = <K extends keyof TripSubmission>(key: K, value: TripSubmission[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  // Picking a car from EPA data fills in the vehicle category and details
  function pickVehicle(v: VehicleInfo | null) {
    setVehicle(v);
    if (!v) {
      setForm((f) => ({ ...f, vehicle: "", vehicleMpg: "", vehicleCo2: "" }));
      return;
    }
    const { category, other } = vehicleCategoryFor(v);
    setForm((f) => ({
      ...f,
      vehicleCategory: category,
      vehicleCategoryOther: other || f.vehicleCategoryOther,
      vehicle: vehicleLabel(v),
      vehicleMpg: String(v.combinedMpg),
      vehicleCo2: String(Math.round(v.co2GramsPerMile)),
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/log-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, stops: formatStops(stops) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setStatus("success");
      setForm(EMPTY);
      setVehicle(null);
      setStops([""]);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <CardTitle>Trip logged — thanks!</CardTitle>
          <CardDescription>Your response has been recorded.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={() => setStatus("idle")}>
            Log another trip
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle>Log a Trip</CardTitle>
        <CardDescription>Each driver should submit this form separately.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="team">
                Team<Required />
              </Label>
              <Input
                id="team"
                required
                value={form.team}
                onChange={(e) => set("team", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="driverName">
                Driver Name<Required />
              </Label>
              <Input
                id="driverName"
                required
                value={form.driverName}
                onChange={(e) => set("driverName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="startDate">
                Travel Start Date<Required />
              </Label>
              <Input
                id="startDate"
                type="date"
                required
                value={form.startDate}
                onChange={(e) => set("startDate", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">
                Travel End Date<Required />
              </Label>
              <Input
                id="endDate"
                type="date"
                required
                min={form.startDate || undefined}
                value={form.endDate}
                onChange={(e) => set("endDate", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label>
              Overall Travel Reason<Required />
            </Label>
            <ChoiceWithOther
              id="travelReason"
              options={TRAVEL_REASONS}
              value={form.travelReason}
              other={form.travelReasonOther ?? ""}
              onChange={(v) => set("travelReason", v)}
              onOtherChange={(v) => set("travelReasonOther", v)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="stops">
              Stops in Order<Required />
            </Label>
            <StopsInput stops={stops} onChange={setStops} />
          </div>

          <VehiclePicker vehicle={vehicle} onChange={pickVehicle} />

          <div className="space-y-3">
            <Label>
              Vehicle Category<Required />
            </Label>
            <ChoiceWithOther
              id="vehicleCategory"
              options={VEHICLE_CATEGORIES}
              value={form.vehicleCategory}
              other={form.vehicleCategoryOther ?? ""}
              onChange={(v) => set("vehicleCategory", v)}
              onOtherChange={(v) => set("vehicleCategoryOther", v)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="peopleInVehicle">
              Average number of people in vehicle<Required />
            </Label>
            <Select
              value={form.peopleInVehicle}
              onValueChange={(v) => set("peopleInVehicle", v)}
            >
              <SelectTrigger id="peopleInVehicle" className="w-40">
                <SelectValue placeholder="Choose" />
              </SelectTrigger>
              <SelectContent>
                {PEOPLE_IN_VEHICLE.map((n) => (
                  <SelectItem key={n} value={n}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {status === "error" && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" disabled={status === "submitting"}>
            {status === "submitting" ? "Submitting…" : "Submit"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

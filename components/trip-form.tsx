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
import { fuelLabel, vehicleLabel, type VehicleInfo } from "@/lib/vehicles";
import {
  OTHER_OPTION,
  PEOPLE_IN_VEHICLE,
  TRAVEL_REASONS,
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
  peopleInVehicle: "",
  vehicle: "",
  vehicleFuel: "",
  vehicleMpg: "",
  vehicleCo2: "",
};

const NO_VEHICLE = { vehicle: "", vehicleFuel: "", vehicleMpg: "", vehicleCo2: "" };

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
  const [typeVehicle, setTypeVehicle] = useState(false); // car typed in, not picked

  const set = <K extends keyof TripSubmission>(key: K, value: TripSubmission[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  // Picking a car from EPA data fills in its fuel, MPG and CO₂
  function pickVehicle(v: VehicleInfo | null) {
    setVehicle(v);
    setForm((f) => ({
      ...f,
      ...(v
        ? {
            vehicle: vehicleLabel(v),
            vehicleFuel: fuelLabel(v),
            vehicleMpg: String(v.combinedMpg),
            vehicleCo2: String(Math.round(v.co2GramsPerMile)),
          }
        : NO_VEHICLE),
    }));
  }

  function switchVehicleMode(typed: boolean) {
    setTypeVehicle(typed);
    setVehicle(null);
    setForm((f) => ({ ...f, ...NO_VEHICLE }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.vehicle.trim()) {
      setStatus("error");
      setError("Please pick your car, or type it in.");
      return;
    }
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
      setTypeVehicle(false);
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

          <div className="space-y-2">
            <Label htmlFor={typeVehicle ? "vehicleTyped" : "vehicle-year"}>
              Your Car<Required />
            </Label>
            {typeVehicle ? (
              <div className="space-y-2">
                <Input
                  id="vehicleTyped"
                  required
                  placeholder="Year, make and model, e.g. 2015 Honda Fit"
                  value={form.vehicle}
                  onChange={(e) => set("vehicle", e.target.value)}
                />
                <button
                  type="button"
                  className="text-xs text-primary underline-offset-4 hover:underline"
                  onClick={() => switchVehicleMode(false)}
                >
                  Pick from the list instead
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <VehiclePicker vehicle={vehicle} onChange={pickVehicle} />
                <button
                  type="button"
                  className="text-xs text-primary underline-offset-4 hover:underline"
                  onClick={() => switchVehicleMode(true)}
                >
                  Can&apos;t find your car? Type it in
                </button>
              </div>
            )}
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

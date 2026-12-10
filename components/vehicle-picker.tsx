"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { VehicleInfo } from "@/lib/vehicles";

interface MenuItem {
  text: string;
  value: string;
}

// Loads a dropdown's options from /api/vehicles; null url means "not yet".
function useMenu(url: string | null) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setItems([]);
    setFailed(false);
    if (!url) return;
    let cancelled = false;
    setLoading(true);
    fetch(url)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data: MenuItem[]) => !cancelled && setItems(data))
      .catch(() => !cancelled && setFailed(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [url]);

  return { items, loading, failed };
}

function MenuSelect({
  id,
  label,
  value,
  onChange,
  menu,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  menu: ReturnType<typeof useMenu>;
  disabled: boolean;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <Select value={value} onValueChange={onChange} disabled={disabled || menu.loading}>
        <SelectTrigger id={id} className="w-full">
          <SelectValue placeholder={menu.loading ? "Loading…" : "Choose"} />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          {menu.items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function VehiclePicker({
  vehicle,
  onChange,
}: {
  vehicle: VehicleInfo | null;
  onChange: (vehicle: VehicleInfo | null) => void;
}) {
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [option, setOption] = useState("");
  const [vehicleFailed, setVehicleFailed] = useState(false);

  const q = (params: Record<string, string>) =>
    `/api/vehicles?${new URLSearchParams(params).toString()}`;

  const years = useMenu(q({ step: "years" }));
  const makes = useMenu(year ? q({ step: "makes", year }) : null);
  const models = useMenu(year && make ? q({ step: "models", year, make }) : null);
  const options = useMenu(
    year && make && model ? q({ step: "options", year, make, model }) : null,
  );

  // Pick the version automatically when there's only one
  useEffect(() => {
    if (options.items.length === 1 && !option) setOption(options.items[0].value);
  }, [options.items, option]);

  useEffect(() => {
    setVehicleFailed(false);
    if (!option) return;
    let cancelled = false;
    fetch(q({ step: "vehicle", id: option }))
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((v: VehicleInfo) => !cancelled && onChange(v))
      .catch(() => !cancelled && setVehicleFailed(true));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [option]);

  const reset = (level: "year" | "make" | "model" | "option") => {
    if (level === "year") setMake("");
    if (level === "year" || level === "make") setModel("");
    setOption("");
    onChange(null);
  };

  const failed =
    years.failed || makes.failed || models.failed || options.failed || vehicleFailed;

  return (
    <div className="space-y-3 rounded-md border border-border bg-muted/30 p-4">
      <div>
        <p className="text-sm font-medium text-foreground">Find your car (optional)</p>
        <p className="text-xs text-muted-foreground">
          Fills in the vehicle category below using EPA fuel economy data.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <MenuSelect
          id="vehicle-year"
          label="Year"
          value={year}
          menu={years}
          disabled={false}
          onChange={(v) => {
            setYear(v);
            reset("year");
          }}
        />
        <MenuSelect
          id="vehicle-make"
          label="Make"
          value={make}
          menu={makes}
          disabled={!year}
          onChange={(v) => {
            setMake(v);
            reset("make");
          }}
        />
        <MenuSelect
          id="vehicle-model"
          label="Model"
          value={model}
          menu={models}
          disabled={!make}
          onChange={(v) => {
            setModel(v);
            reset("model");
          }}
        />
        <MenuSelect
          id="vehicle-option"
          label="Version"
          value={option}
          menu={options}
          disabled={!model}
          onChange={(v) => {
            onChange(null);
            setOption(v);
          }}
        />
      </div>

      {failed && (
        <p className="text-xs text-destructive">
          Couldn&apos;t load vehicle data right now. You can still pick a category below.
        </p>
      )}

      {vehicle && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-card p-3 text-sm">
          <span className="font-medium text-foreground">
            {vehicle.year} {vehicle.make} {vehicle.model}
          </span>
          <span className="text-muted-foreground">
            {vehicle.combinedMpg} {vehicle.atvType === "EV" ? "MPGe" : "MPG"} combined ·{" "}
            {Math.round(vehicle.co2GramsPerMile)} g CO₂/mile
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setYear("");
              reset("year");
            }}
          >
            Clear
          </Button>
        </div>
      )}
    </div>
  );
}

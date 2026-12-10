import { NextResponse } from "next/server";

// Proxies the EPA's fueleconomy.gov vehicle API (free, no key) so the trip
// form can offer year → make → model → version dropdowns.
// Docs: https://www.fueleconomy.gov/feg/ws/
//
//   /api/vehicles?step=years
//   /api/vehicles?step=makes&year=2019
//   /api/vehicles?step=models&year=2019&make=Toyota
//   /api/vehicles?step=options&year=2019&make=Toyota&model=Camry
//   /api/vehicles?step=vehicle&id=40609

const BASE = "https://www.fueleconomy.gov/ws/rest";
const ONE_DAY = 60 * 60 * 24;

interface MenuItem {
  text: string;
  value: string;
}

async function epa(path: string) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { Accept: "application/json" },
    next: { revalidate: ONE_DAY },
  });
  if (!res.ok) throw new Error(`fueleconomy.gov ${res.status}`);
  return res.json();
}

// The API returns a single object instead of an array when there's one item,
// and null when there are none.
async function menu(path: string): Promise<MenuItem[]> {
  const data = await epa(path);
  const items = data?.menuItem;
  if (!items) return [];
  return Array.isArray(items) ? items : [items];
}

const isYear = (v: string | null): v is string => !!v && /^\d{4}$/.test(v);
const isName = (v: string | null): v is string => !!v && v.length <= 100;

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const step = q.get("step");
  const year = q.get("year");
  const make = q.get("make");
  const model = q.get("model");
  const id = q.get("id");

  try {
    switch (step) {
      case "years":
        return NextResponse.json(await menu("/vehicle/menu/year"));
      case "makes":
        if (!isYear(year)) break;
        return NextResponse.json(await menu(`/vehicle/menu/make?year=${year}`));
      case "models":
        if (!isYear(year) || !isName(make)) break;
        return NextResponse.json(
          await menu(`/vehicle/menu/model?year=${year}&make=${encodeURIComponent(make)}`),
        );
      case "options":
        if (!isYear(year) || !isName(make) || !isName(model)) break;
        return NextResponse.json(
          await menu(
            `/vehicle/menu/options?year=${year}&make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}`,
          ),
        );
      case "vehicle": {
        if (!id || !/^\d+$/.test(id)) break;
        const v = await epa(`/vehicle/${id}`);
        return NextResponse.json({
          id: String(v.id),
          year: String(v.year),
          make: v.make,
          model: v.model,
          vehicleClass: v.VClass,
          fuelType: v.fuelType1,
          atvType: v.atvType ?? "",
          combinedMpg: Number(v.comb08),
          co2GramsPerMile: Number(v.co2TailpipeGpm),
        });
      }
    }
  } catch (err) {
    console.error("Vehicle lookup failed", err);
    return NextResponse.json({ error: "Vehicle data is unavailable right now." }, { status: 502 });
  }

  return NextResponse.json({ error: "Invalid request." }, { status: 400 });
}

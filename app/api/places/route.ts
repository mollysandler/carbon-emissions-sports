import { NextResponse } from "next/server";

// Address autocomplete for the trip form's stops, proxied to Photon
// (https://photon.komoot.io): free OpenStreetMap search-as-you-type, no key.
// It's a shared public service meant for light use; if the site gets heavy
// traffic, switch to a keyed provider (e.g. Google Places or Mapbox).
//
//   /api/places?q=1600 amphitheatre

const ONE_DAY = 60 * 60 * 24;

interface PhotonProps {
  name?: string;
  housenumber?: string;
  street?: string;
  city?: string;
  district?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country?: string;
  countrycode?: string;
}

export interface PlaceSuggestion {
  label: string;
  lat: number;
  lon: number;
}

function label(p: PhotonProps): string {
  const streetLine = [p.housenumber, p.street].filter(Boolean).join(" ");
  const parts = [
    p.name && p.name !== streetLine ? p.name : "",
    streetLine,
    p.city || p.district || p.county,
    [p.state, p.postcode].filter(Boolean).join(" "),
    p.countrycode && p.countrycode !== "US" ? p.country : "",
  ];
  return parts.filter(Boolean).join(", ");
}

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 3 || q.length > 200) return NextResponse.json([]);

  try {
    const url = `https://photon.komoot.io/api/?${new URLSearchParams({ q, limit: "6", lang: "en" })}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "co2-emissions-tracker (club sports travel log)" },
      next: { revalidate: ONE_DAY },
    });
    if (!res.ok) throw new Error(`photon ${res.status}`);
    const data = await res.json();

    const seen = new Set<string>();
    const suggestions: PlaceSuggestion[] = [];
    for (const f of data.features ?? []) {
      const text = label(f.properties ?? {});
      if (!text || seen.has(text)) continue;
      seen.add(text);
      const [lon, lat] = f.geometry?.coordinates ?? [];
      suggestions.push({ label: text, lat, lon });
    }
    return NextResponse.json(suggestions.slice(0, 5));
  } catch (err) {
    console.error("Address search failed", err);
    return NextResponse.json({ error: "Address search is unavailable." }, { status: 502 });
  }
}

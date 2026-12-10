import type { Metadata } from "next";
import { TripForm } from "@/components/trip-form";

export const metadata: Metadata = {
  title: "Log a Trip | CO2 Emissions Tracker",
};

export default function LogTripPage() {
  return (
    <>
      <h1 className="sr-only">Log a Trip</h1>
      <TripForm />
    </>
  );
}

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ChoiceWithOther } from "@/components/trip-form";
import { ACTION_TYPES, KG_CO2_PER_TREE, type ActionSubmission } from "@/lib/climate-actions";

const EMPTY: ActionSubmission = {
  name: "",
  team: "",
  date: "",
  actionType: "",
  actionTypeOther: "",
  description: "",
  co2Kg: "",
  estimateMethod: "",
  proofLink: "",
};

type Status = "idle" | "submitting" | "success" | "error";

function Required() {
  return <span className="text-destructive"> *</span>;
}

export function ActionForm({ open }: { open: boolean }) {
  const [form, setForm] = useState<ActionSubmission>(EMPTY);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [trees, setTrees] = useState("");

  const set = <K extends keyof ActionSubmission>(key: K, value: ActionSubmission[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/submit-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setStatus("success");
      setForm(EMPTY);
      setTrees("");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Thanks for taking action!</CardTitle>
          <CardDescription>
            Your claim has been recorded. It will count toward the leaderboard once the climate
            team has reviewed it.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" onClick={() => setStatus("idle")}>
            Submit another action
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Submit a Climate Action</CardTitle>
        <CardDescription>
          Planted trees, joined a restoration day or donated to an offset project? Claim the CO₂
          it removed or offset. Claims are reviewed before they count on the leaderboard.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!open && (
          <p className="mb-6 rounded-md border border-border bg-muted/50 p-3 text-sm text-muted-foreground">
            Submissions aren&apos;t open yet. Check back soon!
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-6">
          <fieldset disabled={!open || status === "submitting"} className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="action-name">
                  Your Name<Required />
                </Label>
                <Input
                  id="action-name"
                  required
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="action-team">
                  Team<Required />
                </Label>
                <Input
                  id="action-team"
                  required
                  value={form.team}
                  onChange={(e) => set("team", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="action-date">
                  Date of Action<Required />
                </Label>
                <Input
                  id="action-date"
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => set("date", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label>
                Type of Action<Required />
              </Label>
              <ChoiceWithOther
                id="actionType"
                options={ACTION_TYPES}
                value={form.actionType}
                other={form.actionTypeOther ?? ""}
                onChange={(v) => set("actionType", v)}
                onOtherChange={(v) => set("actionTypeOther", v)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="action-description">
                What did you do?<Required />
              </Label>
              <Textarea
                id="action-description"
                required
                rows={3}
                placeholder="e.g. Planted 5 oak saplings at Riverside Park with the city volunteer crew."
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>

            {form.actionType === "Tree planting" && (
              <div className="space-y-2 rounded-md border border-border bg-muted/30 p-4">
                <Label htmlFor="action-trees">Estimate from trees planted</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="action-trees"
                    type="number"
                    min={0}
                    className="w-28"
                    value={trees}
                    onChange={(e) => setTrees(e.target.value)}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!trees || Number(trees) <= 0}
                    onClick={() => {
                      set("co2Kg", String(Number(trees) * KG_CO2_PER_TREE));
                      set(
                        "estimateMethod",
                        `${trees} trees × ${KG_CO2_PER_TREE} kg (EPA: one seedling grown 10 years)`,
                      );
                    }}
                  >
                    Use estimate
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  The EPA estimates one tree seedling grown for 10 years absorbs about{" "}
                  {KG_CO2_PER_TREE} kg of CO₂.
                </p>
              </div>
            )}

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="action-co2">
                  CO₂ sequestered or offset (kg)<Required />
                </Label>
                <Input
                  id="action-co2"
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={form.co2Kg}
                  onChange={(e) => set("co2Kg", e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  For donations, use the amount on your receipt (1 tonne = 1,000 kg).
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="action-method">How did you estimate it?</Label>
                <Input
                  id="action-method"
                  value={form.estimateMethod}
                  onChange={(e) => set("estimateMethod", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="action-proof">Link to a photo or receipt</Label>
              <Input
                id="action-proof"
                type="url"
                placeholder="https://"
                value={form.proofLink}
                onChange={(e) => set("proofLink", e.target.value)}
              />
            </div>

            {status === "error" && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Button type="submit">
              {status === "submitting" ? "Submitting…" : "Submit Action"}
            </Button>
          </fieldset>
        </form>
      </CardContent>
    </Card>
  );
}

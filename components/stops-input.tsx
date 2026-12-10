"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MapPin, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Suggestion {
  label: string;
}

// One stop: a text box with address suggestions as you type. Typing anything
// is allowed; picking a suggestion just fills in the full address.
function AddressInput({
  id,
  value,
  onChange,
  placeholder,
  autoFocus,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
}) {
  const listId = useId();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [query, setQuery] = useState(""); // what the user typed, to search for
  const picked = useRef(false);

  useEffect(() => {
    if (query.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/places?q=${encodeURIComponent(query)}`, { signal: controller.signal })
        .then((r) => (r.ok ? r.json() : []))
        .then((data: Suggestion[]) => {
          setSuggestions(Array.isArray(data) ? data : []);
          setActive(-1);
          setOpen(!picked.current);
        })
        .catch(() => {});
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function choose(s: Suggestion) {
    picked.current = true;
    onChange(s.label);
    setOpen(false);
    setSuggestions([]);
  }

  const showList = open && suggestions.length > 0;

  return (
    <div className="relative flex-1">
      <MapPin className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        id={id}
        value={value}
        placeholder={placeholder}
        autoFocus={autoFocus}
        autoComplete="off"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        className="pl-8"
        onChange={(e) => {
          picked.current = false;
          onChange(e.target.value);
          setQuery(e.target.value);
        }}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (!showList) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((i) => (i + 1) % suggestions.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
          } else if (e.key === "Enter" && active >= 0) {
            e.preventDefault();
            choose(suggestions[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-md border border-border bg-popover p-1 text-sm shadow-md"
        >
          {suggestions.map((s, i) => (
            <li
              key={s.label}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={cn(
                "cursor-pointer rounded-sm px-2 py-1.5 text-popover-foreground",
                i === active && "bg-accent text-accent-foreground",
              )}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(s)}
            >
              {s.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function StopsInput({
  stops,
  onChange,
}: {
  stops: string[];
  onChange: (stops: string[]) => void;
}) {
  const baseId = useId();
  const [focusLast, setFocusLast] = useState(false);

  const update = (i: number, value: string) =>
    onChange(stops.map((s, j) => (j === i ? value : s)));

  return (
    <div className="space-y-2">
      <ol className="space-y-2">
        {stops.map((stop, i) => (
          <li key={i} className="flex items-center gap-2">
            <span className="w-5 shrink-0 text-right text-sm text-muted-foreground">{i + 1}.</span>
            <AddressInput
              id={i === 0 ? "stops" : `${baseId}-stop-${i}`}
              value={stop}
              onChange={(v) => update(i, v)}
              placeholder={i === 0 ? "Start typing an address or place" : "Next stop"}
              autoFocus={focusLast && i === stops.length - 1}
            />
            {stops.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove stop ${i + 1}`}
                onClick={() => onChange(stops.filter((_, j) => j !== i))}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </li>
        ))}
      </ol>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="ml-7"
        onClick={() => {
          setFocusLast(true);
          onChange([...stops, ""]);
        }}
      >
        <Plus className="h-4 w-4" />
        Add stop
      </Button>
    </div>
  );
}

// "Stops in Order" as written to the sheet: one numbered stop per line
export function formatStops(stops: string[]): string {
  return stops
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s, i) => `${i + 1}. ${s}`)
    .join("\n");
}

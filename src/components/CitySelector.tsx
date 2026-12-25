import { ArrowRight, MapPin, Search, Sparkles } from "lucide-react";
import { useState } from "react";

import { cities, popularCities, type City } from "../lib/questions";

type CitySelectorProps = {
  selectedCity: City | null;
  onSelect: (city: City) => void;
  onStart: () => void;
  canStart?: boolean;
  questionCount?: number;
};

export function CitySelector({ selectedCity, onSelect, onStart, canStart = true, questionCount = 6 }: CitySelectorProps) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const normalizedQuery = query.trim().toLocaleLowerCase("en-IN");
  const matchingCities = cities.filter((city) =>
    `${city.name} ${city.state}`.toLocaleLowerCase("en-IN").includes(normalizedQuery),
  );
  const visibleCities = normalizedQuery ? matchingCities : showAll ? cities : popularCities;

  return (
    <section className="relative rounded-[2rem] border-2 border-foreground bg-card p-5 paper-shadow sm:p-7" aria-labelledby="city-picker-title">
      <div className="absolute -top-4 right-6 rotate-3 rounded-full border-2 border-foreground bg-bubblegum px-3 py-1 text-[11px] font-black uppercase tracking-wider text-foreground">
        No sign-up. No fuss.
      </div>
      <div className="flex items-center justify-between gap-4 pt-2">
        <div>
          <p className="mb-2 text-xs font-black uppercase tracking-[0.18em] text-primary">Step 1 of 2</p>
          <h2 id="city-picker-title" className="font-display text-3xl text-foreground">Pick your city</h2>
        </div>
        <div className="flex size-13 shrink-0 rotate-3 items-center justify-center rounded-2xl border-2 border-foreground bg-sunshine text-foreground comic-shadow-sm">
          <MapPin className="size-6" aria-hidden="true" />
        </div>
      </div>

      <p className="mt-3 text-sm font-medium leading-6 text-muted-foreground">
        Answer for the neighbourhood you know best. Best guesses are welcome!
      </p>

      <div className="mt-6">
        <label htmlFor="city-search" className="sr-only">Search for your city</label>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            id="city-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search city or state"
            autoComplete="off"
            className="h-13 w-full rounded-2xl border-2 border-foreground bg-background pr-4 pl-11 text-sm font-semibold text-foreground outline-hidden transition placeholder:text-muted-foreground focus:ring-4 focus:ring-primary/20"
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5" aria-live="polite">
        {visibleCities.map((city) => {
          const isSelected = selectedCity?.name === city.name;
          return (
            <button
              key={city.name}
              type="button"
              aria-label={`Select ${city.name}`}
              aria-pressed={isSelected}
              onClick={() => onSelect(city)}
              className={`min-w-0 rounded-2xl border-2 px-3.5 py-3 text-left transition-all focus-visible:ring-4 focus-visible:ring-primary/25 ${
                isSelected
                  ? "-rotate-1 border-foreground bg-sunshine text-foreground comic-shadow-sm"
                  : "border-foreground/20 bg-card text-foreground hover:-translate-y-0.5 hover:border-foreground hover:bg-sky/45"
              }`}
            >
              <span className="block truncate text-sm font-extrabold">{city.name}</span>
              <span className="mt-0.5 block truncate text-[11px] font-semibold text-muted-foreground">
                {city.state}
              </span>
            </button>
          );
        })}
      </div>

      {matchingCities.length === 0 ? (
        <p className="mt-4 rounded-xl border-2 border-foreground bg-bubblegum px-4 py-3 text-sm font-semibold text-foreground">
          No matching city yet. Try a nearby city or a different spelling.
        </p>
      ) : null}

      {!normalizedQuery && !showAll ? (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-4 w-full rounded-xl py-2 text-sm font-extrabold text-primary transition hover:bg-sky/45"
        >
          Show all 24 cities
        </button>
      ) : null}

      <button
        type="button"
        onClick={onStart}
        disabled={!selectedCity || !canStart}
        className="mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-2xl border-2 border-foreground bg-primary px-5 text-sm font-black text-primary-foreground comic-shadow-sm transition hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
      >
        {selectedCity ? `Start ${selectedCity.name} check` : "Select a city to begin"}
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>
      <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs font-bold text-muted-foreground">
        <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
        {questionCount} available questions · About 2 minutes
      </p>
    </section>
  );
}

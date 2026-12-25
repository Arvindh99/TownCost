import { Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  BusFront,
  Crown,
  Flame,
  Home,
  MapPin,
  ShoppingBag,
  ShoppingBasket,
  Sparkles,
  UsersRound,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { getCategoryRankings, type CityRanking, type LeaderboardResult } from "../lib/leaderboard";
import { categories, type Category } from "../lib/questions";

const categoryIcons: Record<Category, LucideIcon> = {
  Housing: Home,
  Groceries: ShoppingBasket,
  "Getting around": BusFront,
  "Home utilities": Zap,
  "Phone & internet": Wifi,
  "Household supplies": ShoppingBag,
};

type LeaderboardsProps = {
  result: LeaderboardResult;
  activeCategory: Category;
};

function CityHighlight({ ranking, type }: { ranking?: CityRanking | undefined; type: "cheapest" | "costliest" }) {
  const isCheapest = type === "cheapest";
  const Icon = isCheapest ? Crown : Flame;

  return (
    <div
      className={`relative overflow-hidden rounded-[1.75rem] border-2 border-foreground p-5 ${
        isCheapest ? "bg-leaf-soft" : "bg-bubblegum"
      }`}
    >
      <Sparkles className="absolute -right-2 -bottom-3 size-24 text-foreground/8" aria-hidden="true" />
      <div className="relative flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-card px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-foreground">
          <Icon className={`size-4 ${isCheapest ? "text-leaf" : "text-primary"}`} aria-hidden="true" />
          {isCheapest ? "Cheapest" : "Costliest"}
        </div>
        {isCheapest ? (
          <ArrowDown className="size-6 text-leaf" aria-hidden="true" />
        ) : (
          <ArrowUp className="size-6 text-primary" aria-hidden="true" />
        )}
      </div>
      {ranking ? (
        <div className="relative mt-5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-display text-3xl leading-tight text-foreground">{ranking.city.name}</p>
            <p className="mt-1 truncate text-xs font-semibold text-muted-foreground">{ranking.city.state}</p>
            <p className="mt-2 text-xs font-bold text-foreground">
              {isCheapest ? "Wallet-friendly winner!" : "Biggest bill energy!"}
            </p>
          </div>
          <p className="shrink-0 rounded-2xl border-2 border-foreground bg-card px-3 py-2 text-lg font-black text-foreground">
            {Math.round(ranking.score)}<span className="text-xs font-bold text-muted-foreground">/100</span>
          </p>
        </div>
      ) : (
        <p className="relative mt-4 text-sm font-semibold leading-6 text-muted-foreground">
          Add a check from another city to crown both ends of the leaderboard.
        </p>
      )}
    </div>
  );
}

export function Leaderboards({ result, activeCategory }: LeaderboardsProps) {
  const rankings = getCategoryRankings(result.rankings, activeCategory);
  const cheapest = rankings[0];
  const costliest = rankings.length > 1 ? rankings[rankings.length - 1] : undefined;
  const ActiveIcon = categoryIcons[activeCategory];
  const visitorAnswers = rankings.reduce((total, ranking) => total + ranking.answerCount, 0);

  return (
    <section id="leaderboards" className="mt-16 scroll-mt-6 lg:mt-24" aria-labelledby="leaderboards-title">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <div className="inline-flex -rotate-2 items-center gap-2 rounded-full border-2 border-foreground bg-sky px-3.5 py-2 text-xs font-extrabold uppercase tracking-[0.12em] text-foreground">
            <BarChart3 className="size-4" aria-hidden="true" />
            The great city price-off
          </div>
          <h2 id="leaderboards-title" className="mt-4 font-display text-4xl leading-tight text-foreground sm:text-5xl">
            Which city wins at spending less?
          </h2>
          <p className="mt-3 text-sm font-medium leading-6 text-muted-foreground sm:text-base">
            Pick an essential. We’ll line up every city from the lowest reported price bands to the highest.
          </p>
        </div>
        <div className="inline-flex w-fit items-center gap-2 rounded-full border-2 border-foreground bg-card px-4 py-2 text-xs font-extrabold text-foreground comic-shadow-sm">
          <UsersRound className="size-4 text-primary" aria-hidden="true" />
          Shared visitor answers
        </div>
      </div>

      <nav className="mt-8 flex gap-3 overflow-x-auto px-1 py-2" aria-label="Leaderboard categories">
        {categories.map((category) => {
          const isActive = category === activeCategory;
          const Icon = categoryIcons[category];
          return (
            <Link
              key={category}
              to="/"
              search={{ category }}
              resetScroll={false}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border-2 px-4 py-2.5 text-sm font-extrabold transition ${
                isActive
                  ? "-rotate-1 border-foreground bg-sunshine text-foreground comic-shadow-sm"
                  : "border-foreground/25 bg-card text-muted-foreground hover:-translate-y-0.5 hover:border-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-4" aria-hidden="true" />
              {category}
            </Link>
          );
        })}
      </nav>

      <div className="mt-5 overflow-hidden rounded-[2rem] border-2 border-foreground bg-card paper-shadow">
        <div className="border-b-2 border-foreground bg-tangerine px-5 py-5 sm:px-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-display text-3xl text-foreground">
              <ActiveIcon className="size-7" aria-hidden="true" />
              {activeCategory}
            </h3>
            <span className="rounded-full border-2 border-foreground bg-card px-3 py-1 text-xs font-extrabold text-foreground">
              {rankings.length} {rankings.length === 1 ? "city" : "cities"} · {visitorAnswers} {visitorAnswers === 1 ? "answer" : "answers"}
            </span>
          </div>
          <p className="mt-2 max-w-3xl text-xs font-semibold leading-5 text-foreground/75">
            Each answer becomes a 0–100 price-band score: 0 is the lowest band and 100 the highest. Scores are averaged by city.
          </p>
        </div>

        {result.error ? (
          <p className="border-b-2 border-foreground bg-bubblegum px-5 py-3 text-center text-sm font-bold text-foreground" role="status">
            {result.error}
          </p>
        ) : null}

        {cheapest ? (
          <div className="p-5 sm:p-7">
            <div className="grid gap-5 sm:grid-cols-2">
              <CityHighlight ranking={cheapest} type="cheapest" />
              <CityHighlight ranking={costliest} type="costliest" />
            </div>

            <ol className="mt-6 divide-y-2 divide-border overflow-hidden rounded-2xl border-2 border-foreground bg-background px-4 sm:px-5" aria-label={`${activeCategory} cities from cheapest to costliest`}>
              {rankings.map((ranking, index) => (
                <li key={`${ranking.category}-${ranking.city.name}-${ranking.city.state}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 py-4">
                  <span className={`flex size-9 items-center justify-center rounded-xl border-2 border-foreground text-sm font-black ${index === 0 ? "bg-sunshine text-foreground" : "bg-card text-muted-foreground"}`}>
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 truncate text-sm font-extrabold text-foreground">
                      <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="truncate">{ranking.city.name}</span>
                    </p>
                    <p className="mt-1 text-xs font-semibold text-muted-foreground">
                      {ranking.answerCount} price {ranking.answerCount === 1 ? "answer" : "answers"} · {ranking.checkCount} {ranking.checkCount === 1 ? "check" : "checks"}
                    </p>
                    <div className="mt-2 h-2 max-w-56 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                      <div
                        className={`h-full rounded-full ${index === 0 ? "bg-leaf" : index === rankings.length - 1 && rankings.length > 1 ? "bg-primary" : "bg-sky"}`}
                        style={{ width: `${Math.max(4, ranking.score)}%` }}
                      />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black text-foreground">{Math.round(ranking.score)}<span className="text-xs font-bold text-muted-foreground">/100</span></p>
                    {index === 0 ? <p className="mt-0.5 text-[10px] font-black uppercase tracking-wider text-leaf">Cheapest</p> : null}
                    {index === rankings.length - 1 && rankings.length > 1 ? <p className="mt-0.5 text-[10px] font-black uppercase tracking-wider text-primary">Costliest</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <div className="px-6 py-12 text-center sm:py-16">
            <span className="mx-auto flex size-16 rotate-3 items-center justify-center rounded-2xl border-2 border-foreground bg-sunshine text-foreground comic-shadow-sm">
              <ActiveIcon className="size-8" aria-hidden="true" />
            </span>
            <h4 className="mt-5 font-display text-3xl text-foreground">No {activeCategory.toLowerCase()} rankings yet</h4>
            <p className="mx-auto mt-2 max-w-md text-sm font-medium leading-6 text-muted-foreground">
              Complete and share a price check to put the first city on this board. Skipped answers stay out of the scoring.
            </p>
          </div>
        )}
      </div>
      <p className="mt-5 text-center text-xs font-semibold leading-5 text-muted-foreground">
        Real, anonymous answers from visitors across India. Self-reported and just for comparison—not an official price index.
      </p>
    </section>
  );
}

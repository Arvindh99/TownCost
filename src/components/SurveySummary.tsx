import { BarChart3, Check, CheckCircle2, CircleAlert, LoaderCircle, MapPin, Pencil, RotateCcw } from "lucide-react";

import { formatQuestion, type City, type Question } from "../lib/questions";

export type SaveStatus = "idle" | "saving" | "saved" | "empty" | "error";

type SurveySummaryProps = {
  city: City;
  questions: Question[];
  answers: Record<string, string>;
  saveStatus: SaveStatus;
  saveError?: string | undefined;
  onSave: () => void;
  onShowLeaderboards: () => void;
  onReview: () => void;
  onRestart: () => void;
};

export function SurveySummary({
  city,
  questions,
  answers,
  saveStatus,
  saveError,
  onSave,
  onShowLeaderboards,
  onReview,
  onRestart,
}: SurveySummaryProps) {
  const answeredCount = questions.filter((question) => {
    const answer = answers[question.id];
    return answer && answer !== "Not sure";
  }).length;

  return (
    <section className="animate-enter overflow-hidden rounded-[2rem] border-2 border-foreground bg-card paper-shadow" aria-labelledby="summary-title">
      <div className="border-b-2 border-foreground bg-sunshine px-6 py-10 text-center text-foreground sm:px-10 sm:py-12">
        <span className="mx-auto flex size-16 -rotate-6 items-center justify-center rounded-full border-2 border-foreground bg-leaf-soft comic-shadow-sm">
          <Check className="size-8" aria-hidden="true" />
        </span>
        <p className="mt-5 text-xs font-black uppercase tracking-[0.18em] text-foreground/70">Your city check is complete</p>
        <h1 id="summary-title" className="mt-3 font-display text-4xl sm:text-5xl">Nice one, {city.name}!</h1>
        <p className="mx-auto mt-4 max-w-lg text-sm font-semibold leading-6 text-foreground/75">
          You gave {answeredCount} price {answeredCount === 1 ? "answer" : "answers"} across {questions.length} essentials. That’s some solid local intel.
        </p>
      </div>

      <div className="p-5 sm:p-8">
        <div className="mb-5 flex items-center gap-2 text-sm font-extrabold text-foreground">
          <MapPin className="size-4 text-primary" aria-hidden="true" />
          {city.name}, {city.state}
        </div>
        <ol className="divide-y-2 divide-border overflow-hidden rounded-2xl border-2 border-foreground bg-background px-4 sm:px-5">
          {questions.map((question, index) => (
            <li key={question.id} className="grid gap-2 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:gap-4">
              <span className="hidden size-8 items-center justify-center rounded-lg border-2 border-foreground bg-sky text-xs font-black text-foreground sm:flex">
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-black uppercase tracking-[0.13em] text-primary">{question.category}</p>
                <p className="mt-1 line-clamp-2 text-sm font-medium leading-5 text-foreground">{formatQuestion(question, city.name)}</p>
              </div>
              <p className={`text-sm font-extrabold sm:text-right ${answers[question.id] === "Not sure" ? "text-muted-foreground" : "text-primary"}`}>
                {answers[question.id] ?? "Not sure"}
              </p>
            </li>
          ))}
        </ol>

        <div className={`mt-6 rounded-2xl border-2 border-foreground p-4 ${saveStatus === "error" ? "bg-bubblegum" : "bg-leaf-soft"}`} role="status">
          {saveStatus === "idle" ? (
            <p className="text-sm font-bold leading-6 text-foreground">Ready to join the city price-off? Share these answers anonymously so your city appears in the rankings.</p>
          ) : null}
          {saveStatus === "saving" ? (
            <p className="flex items-center gap-2 text-sm font-bold text-foreground"><LoaderCircle className="size-5 animate-spin" aria-hidden="true" />Adding your answers to the shared leaderboard…</p>
          ) : null}
          {saveStatus === "saved" ? (
            <p className="flex items-center gap-2 text-sm font-bold text-foreground"><CheckCircle2 className="size-5 text-leaf" aria-hidden="true" />Your answers are in! The shared city rankings have been updated.</p>
          ) : null}
          {saveStatus === "empty" ? (
            <p className="text-sm font-bold leading-6 text-foreground">All questions were skipped, so there are no price bands to rank. You can still explore other visitors’ answers.</p>
          ) : null}
          {saveStatus === "error" ? (
            <p className="flex items-center gap-2 text-sm font-bold text-foreground"><CircleAlert className="size-5 shrink-0" aria-hidden="true" />{saveError ?? "The answers didn’t save. Your check is still here—please try again."}</p>
          ) : null}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {saveStatus === "idle" || saveStatus === "error" ? (
            <button
              type="button"
              onClick={onSave}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-foreground bg-primary px-5 text-sm font-black text-primary-foreground comic-shadow-sm transition hover:-translate-y-0.5"
            >
              <BarChart3 className="size-4" aria-hidden="true" />
              {saveStatus === "error" ? "Try sharing again" : "Share answers anonymously"}
            </button>
          ) : null}
          {saveStatus === "saving" ? (
            <button type="button" disabled className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-foreground bg-primary px-5 text-sm font-black text-primary-foreground opacity-70">
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              Sharing answers…
            </button>
          ) : null}
          {saveStatus === "saved" || saveStatus === "empty" ? (
            <button
              type="button"
              onClick={onShowLeaderboards}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-foreground bg-primary px-5 text-sm font-black text-primary-foreground comic-shadow-sm transition hover:-translate-y-0.5"
            >
              <BarChart3 className="size-4" aria-hidden="true" />
              See city rankings
            </button>
          ) : null}
          {saveStatus === "idle" ? (
            <button
              type="button"
              onClick={onReview}
              className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-foreground bg-card px-5 text-sm font-black text-foreground transition hover:bg-sunshine"
            >
              <Pencil className="size-4" aria-hidden="true" />
              Review answers
            </button>
          ) : null}
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-foreground bg-card px-5 text-sm font-black text-foreground transition hover:bg-sunshine"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Start a fresh check
          </button>
        </div>
        <p className="mt-5 text-center text-xs font-semibold leading-5 text-muted-foreground">
          No name, phone number or sign-up. Just self-reported price bands for friendly city comparisons.
        </p>
      </div>
    </section>
  );
}

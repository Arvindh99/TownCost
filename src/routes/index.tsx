import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowDown,
  BusFront,
  Clock3,
  Home,
  IndianRupee,
  ListChecks,
  MapPin,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { z } from "zod";

import { BrandMark } from "../components/BrandMark";
import { CitySelector } from "../components/CitySelector";
import { Leaderboards } from "../components/Leaderboards";
import { QuizQuestion } from "../components/QuizQuestion";
import { SurveySummary } from "../components/SurveySummary";
import { leaderboardQueryKey } from "../lib/leaderboard";
import { getBrowserSurvey, getCityPriceLeaderboard, submitPriceCheck } from "../lib/price-checks.functions";
import { isCategory, type City, type Question } from "../lib/questions";
import { buildQuiz } from "../lib/quiz";
import { getSurveyQuestions } from "../lib/survey-questions.functions";
import { getSiteOrigin } from "../lib/site.functions";

const title = "Town cost — What does your city cost this week?";
const description =
  "Share this week’s essential prices in your Indian city and see which cities visitors rank as cheaper or costlier.";
const ogImagePath = "/og-preview.png";
const ogImageAlt =
  "Town cost — Your city has bills. Let's compare them! Pick your Indian city and share prices for 2BHK rent, 1 kg onions, and a 5 km auto ride.";

const sharedLeaderboardQuery = queryOptions({
  queryKey: leaderboardQueryKey,
  queryFn: () => getCityPriceLeaderboard(),
  staleTime: 30_000,
});

const surveyQuestionsQuery = queryOptions({
  queryKey: ["survey-questions"],
  queryFn: () => getSurveyQuestions(),
  staleTime: 30_000,
});

function IndexError({ error, reset }: ErrorComponentProps) {
  console.error("[Town cost] Index route error:", error);
  const router = useRouter();
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-5 text-center">
      <h1 className="font-display text-4xl text-foreground">The price board got stage fright.</h1>
      <p className="mt-3 text-sm font-medium text-muted-foreground">Your city check can still make a comeback. Please try loading the page again.</p>
      <button
        type="button"
        onClick={() => {
          void router.invalidate();
          reset();
        }}
        className="mt-6 rounded-xl border-2 border-foreground bg-primary px-5 py-3 text-sm font-black text-primary-foreground comic-shadow-sm"
      >
        Try again
      </button>
    </main>
  );
}

function IndexNotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-5 text-center">
      <h1 className="font-display text-4xl text-foreground">This city block doesn’t exist.</h1>
      <Link to="/" search={{ category: "Housing" }} className="mt-6 rounded-xl border-2 border-foreground bg-primary px-5 py-3 text-sm font-black text-primary-foreground comic-shadow-sm">
        Back to Town cost
      </Link>
    </main>
  );
}

export const Route = createFileRoute("/")({
  validateSearch: z.object({ category: z.string().default("Housing").catch("Housing") }),
  loader: async ({ context }) => {
    const [, , origin] = await Promise.all([
      context.queryClient.ensureQueryData(sharedLeaderboardQuery),
      context.queryClient.ensureQueryData(surveyQuestionsQuery).catch((error) => {
        console.error(
          "[Town cost] Survey questions preload failed:",
          error instanceof Error ? error.message : "Unknown error",
        );
      }),
      getSiteOrigin().catch(() => ""),
    ]);

    return { origin };
  },
  head: ({ loaderData }) => {
    const rawOrigin =
      loaderData?.origin ||
      import.meta.env.VITE_SITE_URL?.replace(/\/+$/, "") ||
      (typeof window !== "undefined" ? window.location.origin : "");
    const origin = rawOrigin.replace(/\/+$/, "");
    const ogImageUrl = origin ? `${origin}${ogImagePath}` : ogImagePath;

    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:site_name", content: "Town cost" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        ...(origin ? [{ property: "og:url", content: `${origin}/` }] : []),
        { property: "og:image", content: ogImageUrl },
        ...(ogImageUrl.startsWith("https://towncost.in")
          ? [{ property: "og:image:secure_url", content: ogImageUrl }]
          : []),
        { property: "og:image:type", content: "image/png" },
        { property: "og:image:width", content: "1345" },
        { property: "og:image:height", content: "897" },
        { property: "og:image:alt", content: ogImageAlt },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: ogImageUrl },
        { name: "twitter:image:alt", content: ogImageAlt },
      ],
    };
  },
  errorComponent: IndexError,
  notFoundComponent: IndexNotFound,
  component: Index,
});

type Stage = "city" | "quiz" | "summary";

function Header({ city, onChangeCity }: { city: City | null; onChangeCity: () => void }) {
  return (
    <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8 sm:py-7">
      <button
        type="button"
        onClick={onChangeCity}
        className="flex items-center gap-3 rounded-xl text-left focus-visible:ring-4 focus-visible:ring-primary/25"
        aria-label="Town cost home"
      >
        <BrandMark className="size-11 shrink-0 -rotate-3 text-primary" />
        <span>
          <span className="block font-display text-3xl leading-none text-foreground">Town <span className="text-primary">cost</span></span>
          <span className="mt-1 hidden text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted-foreground sm:block">Bills, but make them fun</span>
        </span>
      </button>
      {city ? (
        <button
          type="button"
          onClick={onChangeCity}
          className="flex items-center gap-2 rounded-full border-2 border-foreground bg-sunshine px-3.5 py-2 text-xs font-extrabold text-foreground comic-shadow-sm transition hover:-translate-y-0.5 sm:px-4 sm:text-sm"
        >
          <MapPin className="size-4 text-primary" aria-hidden="true" />
          <span>{city.name}</span>
          <span className="hidden text-muted-foreground sm:inline">· Change</span>
        </button>
      ) : (
        <div className="flex items-center gap-2 rounded-full border-2 border-foreground bg-card px-3.5 py-2 text-xs font-extrabold text-foreground comic-shadow-sm sm:px-4">
          <Clock3 className="size-4 text-primary" aria-hidden="true" />
          Takes about 2 minutes
        </div>
      )}
    </header>
  );
}

function Index() {
  const search = Route.useSearch();
  const activeCategory = isCategory(search.category) ? search.category : "Housing";
  const { data: leaderboardResult } = useSuspenseQuery(sharedLeaderboardQuery);
  const queryClient = useQueryClient();
  const submitCheck = useServerFn(submitPriceCheck);
  const loadBrowserSurvey = useServerFn(getBrowserSurvey);
  const browserSurvey = useMutation({ mutationFn: loadBrowserSurvey });
  const { mutate: refreshBrowserSurvey } = browserSurvey;
  useEffect(() => { refreshBrowserSurvey({}); }, [refreshBrowserSurvey]);

  const [stage, setStage] = useState<Stage>("city");
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checkId, setCheckId] = useState("");
  const [isClient, setIsClient] = useState(false);

  const saveMutation = useMutation({
    mutationFn: submitCheck,
    onSuccess: (result) => {
      refreshBrowserSurvey({});
      if (result.saved) void queryClient.invalidateQueries({ queryKey: leaderboardQueryKey });
    },
  });

  useEffect(() => setIsClient(true), []);

  const saveStatus = saveMutation.isPending
    ? "saving"
    : saveMutation.isError
      ? "error"
      : saveMutation.data?.saved === true
        ? "saved"
        : saveMutation.data?.saved === false
          ? "empty"
          : "idle";

  const changeCity = () => {
    setStage("city");
    setCurrentIndex(0);
  };

  const startQuiz = () => {
    if (!browserSurvey.data?.questions.length || browserSurvey.isPending || browserSurvey.isError) return;
    saveMutation.reset();
    setCheckId(crypto.randomUUID());
    setQuestions(buildQuiz(browserSurvey.data.questions));
    setAnswers({});
    setCurrentIndex(0);
    setStage("quiz");
  };

  const restart = () => {
    saveMutation.reset();
    setSelectedCity(null);
    setQuestions([]);
    setAnswers({});
    setCheckId("");
    setCurrentIndex(0);
    setStage("city");
    refreshBrowserSurvey({});
  };

  const saveCheck = () => {
    if (!selectedCity || !checkId || saveMutation.isPending) return;
    saveMutation.mutate({ data: { checkId, city: selectedCity, answers } });
  };

  const showLeaderboards = () => {
    setStage("city");
    requestAnimationFrame(() => {
      document.getElementById("leaderboards")?.scrollIntoView({ block: "start" });
    });
  };

  const currentQuestion = questions[currentIndex];

  const moveNext = () => {
    if (currentIndex === questions.length - 1) {
      setStage("summary");
    } else {
      setCurrentIndex((index) => index + 1);
    }
  };

  const moveBack = () => {
    if (currentIndex === 0) {
      changeCity();
    } else {
      setCurrentIndex((index) => index - 1);
    }
  };

  const skipQuestion = () => {
    if (!currentQuestion) return;
    setAnswers((current) => ({ ...current, [currentQuestion.id]: "Not sure" }));
    moveNext();
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20 town-pattern">
      {isClient ? <span data-testid="client-ready" className="hidden" /> : null}
      <Header city={stage === "city" ? null : selectedCity} onChangeCity={changeCity} />

      <main>
        {stage === "city" ? (
          <div className="mx-auto w-full max-w-7xl px-5 pt-8 pb-12 sm:px-8 sm:pt-12 lg:pt-16 lg:pb-20">
            <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(400px,0.85fr)] lg:gap-16">
              <section className="animate-enter max-w-2xl" aria-labelledby="landing-title">
                <div className="inline-flex -rotate-2 items-center gap-2 rounded-full border-2 border-foreground bg-bubblegum px-3.5 py-2 text-xs font-black uppercase tracking-[0.12em] text-foreground comic-shadow-sm">
                  <IndianRupee className="size-3.5" aria-hidden="true" />
                  India’s friendliest price check
                </div>
                <h1 id="landing-title" className="mt-7 font-display text-5xl leading-[1.02] tracking-[-0.02em] text-foreground sm:text-6xl lg:text-[4.75rem]">
                  Your city has <span className="relative inline-block text-primary">bills.<svg className="absolute -bottom-2 left-0 w-full text-primary" viewBox="0 0 180 14" fill="none" aria-hidden="true"><path d="M3 10C48 2 115 3 177 8" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg></span><br />Let’s compare them!
                </h1>
                <p className="mt-7 max-w-xl text-base font-medium leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                  From your 2BHK rent to a litre of milk, share what everyday essentials really cost where you live.
                </p>

                <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-extrabold text-foreground">
                  <span className="flex items-center gap-2"><ListChecks className="size-5 text-leaf" aria-hidden="true" />6 quick questions</span>
                  <span className="flex items-center gap-2"><ShieldCheck className="size-5 text-leaf" aria-hidden="true" />No personal details</span>
                </div>

                <div className="mt-9 grid max-w-xl grid-cols-3 gap-3 sm:gap-4">
                  <div className="-rotate-2 rounded-2xl border-2 border-foreground bg-sunshine p-3 text-center comic-shadow-sm sm:p-4">
                    <Home className="mx-auto size-7 text-foreground" aria-hidden="true" />
                    <p className="mt-2 text-xs font-black text-foreground sm:text-sm">2BHK rent</p>
                  </div>
                  <div className="translate-y-2 rotate-2 rounded-2xl border-2 border-foreground bg-leaf-soft p-3 text-center comic-shadow-sm sm:p-4">
                    <ShoppingBasket className="mx-auto size-7 text-foreground" aria-hidden="true" />
                    <p className="mt-2 text-xs font-black text-foreground sm:text-sm">1 kg onions</p>
                  </div>
                  <div className="-rotate-1 rounded-2xl border-2 border-foreground bg-sky p-3 text-center comic-shadow-sm sm:p-4">
                    <BusFront className="mx-auto size-7 text-foreground" aria-hidden="true" />
                    <p className="mt-2 text-xs font-black text-foreground sm:text-sm">5 km auto ride</p>
                  </div>
                </div>

                <div className="mt-10 hidden items-center gap-3 text-xs font-extrabold text-muted-foreground sm:flex">
                  <Sparkles className="size-4 text-primary" aria-hidden="true" />
                  A fresh mix of essentials every time
                  <ArrowDown className="size-3.5" aria-hidden="true" />
                </div>
              </section>

              <div className="animate-enter lg:[animation-delay:100ms]">
                <CitySelector selectedCity={selectedCity} onSelect={setSelectedCity} onStart={startQuiz}
                  canStart={!!browserSurvey.data?.questions.length && !browserSurvey.isPending && !browserSurvey.isError}
                  questionCount={new Set(browserSurvey.data?.questions.map((q) => q.category)).size} />
                <div className="mt-5 rounded-2xl border-2 border-foreground bg-leaf-soft p-4 text-sm font-bold" role="status">
                  {browserSurvey.isPending || !browserSurvey.data && !browserSurvey.isError
                    ? "Checking this browser’s available questions…"
                    : browserSurvey.isError
                      ? browserSurvey.error instanceof Error && browserSurvey.error.message
                        ? browserSurvey.error.message
                        : "We couldn’t check participation right now. Please try again."
                      : browserSurvey.data?.questions.length
                        ? "One check per browser per period. Only categories you haven’t shared yet are available."
                        : "You’re all caught up! This browser has already shared every available category."}
                  {browserSurvey.data ? <p className="mt-2 text-xs">Next weekly reset: {browserSurvey.data.weeklyReset}. Next monthly reset: {browserSurvey.data.monthlyReset}. Resets at midnight Indian time.</p> : null}
                  {browserSurvey.isError ? <button type="button" onClick={() => refreshBrowserSurvey({})} className="mt-3 underline">Check availability again</button> : null}
                  <p className="mt-2 text-xs">No sign-up. Your browser cookie remembers participation. Clearing cookies or changing browsers resets that identity.</p>
                </div>
              </div>
            </div>

            <div className="mt-16 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Rent & housing", colour: "bg-bubblegum" },
                { label: "Food & groceries", colour: "bg-leaf-soft" },
                { label: "Travel & commute", colour: "bg-sky" },
                { label: "Bills & supplies", colour: "bg-sunshine" },
              ].map((item, index) => (
                <div key={item.label} className={`flex items-center gap-3 rounded-2xl border-2 border-foreground px-4 py-4 comic-shadow-sm sm:px-5 ${item.colour}`}>
                  <span className="font-display text-2xl text-foreground">0{index + 1}</span>
                  <span className="text-xs font-extrabold text-foreground sm:text-sm">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-4xl px-4 pt-5 pb-12 sm:px-8 sm:pt-8 sm:pb-16">
            {stage === "quiz" && selectedCity && currentQuestion ? (
              <QuizQuestion
                key={currentQuestion.id}
                question={currentQuestion}
                cityName={selectedCity.name}
                questionNumber={currentIndex + 1}
                totalQuestions={questions.length}
                selectedAnswer={answers[currentQuestion.id] ?? ""}
                onAnswer={(answer) => setAnswers((current) => ({ ...current, [currentQuestion.id]: answer }))}
                onNext={moveNext}
                onBack={moveBack}
                onSkip={skipQuestion}
              />
            ) : null}
            {stage === "summary" && selectedCity ? (
              <SurveySummary
                city={selectedCity}
                questions={questions}
                answers={answers}
                saveStatus={saveStatus}
                saveError={saveMutation.error instanceof Error ? saveMutation.error.message : undefined}
                onSave={saveCheck}
                onShowLeaderboards={showLeaderboards}
                onReview={() => {
                  setCurrentIndex(0);
                  setStage("quiz");
                }}
                onRestart={restart}
              />
            ) : null}
          </div>
        )}

        {stage !== "quiz" ? (
          <div className="mx-auto w-full max-w-7xl px-5 pb-8 sm:px-8">
            <Leaderboards result={leaderboardResult} activeCategory={activeCategory} />
          </div>
        ) : null}
      </main>

      <footer className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-5 pt-4 pb-8 text-center text-xs font-bold text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:text-left">
        <span>Town cost · Everyday costs, in your own words.</span>
        <span>Prices in Indian rupees (₹)</span>
      </footer>
    </div>
  );
}

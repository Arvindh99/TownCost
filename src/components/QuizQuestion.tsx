import {
  ArrowLeft,
  ArrowRight,
  BusFront,
  Home,
  ShoppingBasket,
  ShoppingBag,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";

import { formatQuestion, type Category, type Question } from "../lib/questions";

const categoryIcons: Record<Category, LucideIcon> = {
  Housing: Home,
  Groceries: ShoppingBasket,
  "Getting around": BusFront,
  "Home utilities": Zap,
  "Phone & internet": Wifi,
  "Household supplies": ShoppingBag,
};

const categoryColours: Record<Category, string> = {
  Housing: "bg-bubblegum",
  Groceries: "bg-leaf-soft",
  "Getting around": "bg-sky",
  "Home utilities": "bg-sunshine",
  "Phone & internet": "bg-tangerine",
  "Household supplies": "bg-accent",
};

type QuizQuestionProps = {
  question: Question;
  cityName: string;
  questionNumber: number;
  totalQuestions: number;
  selectedAnswer: string;
  onAnswer: (answer: string) => void;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
};

export function QuizQuestion({
  question,
  cityName,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onAnswer,
  onNext,
  onBack,
  onSkip,
}: QuizQuestionProps) {
  const Icon = categoryIcons[question.category];
  const isLast = questionNumber === totalQuestions;

  return (
    <div className="animate-enter">
      <div className="mb-3 flex items-center justify-between gap-4 text-sm">
        <span className="font-extrabold text-foreground">Question {questionNumber} of {totalQuestions}</span>
        <span className="rounded-full border-2 border-foreground bg-card px-3 py-1 text-xs font-black text-foreground">{Math.round((questionNumber / totalQuestions) * 100)}% done</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full border-2 border-foreground bg-card" aria-hidden="true">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-300"
          style={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
        />
      </div>

      <section className="mt-7 rounded-[2rem] border-2 border-foreground bg-card p-5 paper-shadow sm:p-8 lg:p-10" aria-labelledby="question-title">
        <div className="flex items-center gap-3">
          <span className={`flex size-13 -rotate-3 items-center justify-center rounded-2xl border-2 border-foreground text-foreground comic-shadow-sm ${categoryColours[question.category]}`}>
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-primary">{question.category}</p>
            <p className="mt-0.5 text-xs font-bold text-muted-foreground">{question.frequency === "monthly" ? "This month" : "This week"} in {cityName}</p>
          </div>
        </div>

        <h1 id="question-title" className="mt-7 max-w-3xl font-display text-3xl leading-[1.16] text-foreground sm:text-4xl">
          {formatQuestion(question, cityName)}
        </h1>
        {question.detail ? <p className="mt-4 max-w-2xl text-sm font-medium leading-6 text-muted-foreground">{question.detail}</p> : null}

        <fieldset className="mt-7">
          <legend className="sr-only">Choose one price range</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {question.options.map((option, index) => {
              const checked = selectedAnswer === option;
              const inputId = `${question.id}-${index}`;
              return (
                <label
                  key={option}
                  data-testid="answer-option"
                  htmlFor={inputId}
                  className={`flex min-h-15 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-extrabold transition-all ${
                    checked
                      ? "border-foreground bg-sunshine text-foreground comic-shadow-sm"
                      : "border-foreground/20 bg-background text-foreground hover:-translate-y-0.5 hover:border-foreground hover:bg-sky/35"
                  }`}
                >
                  <input
                    id={inputId}
                    type="radio"
                    name={question.id}
                    value={option}
                    checked={checked}
                    onChange={() => onAnswer(option)}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-foreground text-[11px] font-black ${
                      checked ? "bg-primary text-primary-foreground" : "bg-card text-foreground"
                    }`}
                  >
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-8 flex flex-col-reverse gap-3 border-t-2 border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-extrabold text-muted-foreground transition hover:bg-sky/40 hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            {questionNumber === 1 ? "Change city" : "Previous question"}
          </button>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onSkip}
              className="h-11 rounded-xl px-4 text-sm font-extrabold text-muted-foreground transition hover:bg-sky/40 hover:text-foreground"
            >
              I’m not sure
            </button>
            <button
              type="button"
              onClick={onNext}
              disabled={!selectedAnswer}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-foreground bg-primary px-6 text-sm font-black text-primary-foreground comic-shadow-sm transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
            >
              {isLast ? "Review my answers" : "Next question"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
      <p className="mt-5 text-center text-xs font-bold leading-5 text-muted-foreground">
        Choose the closest range. Your best estimate is more useful than no answer.
      </p>
    </div>
  );
}

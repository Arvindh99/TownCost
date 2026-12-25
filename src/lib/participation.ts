import type { Question } from "./questions";

export type Frequency = "weekly" | "monthly";
export type Participation = { category: string; frequency: string; period_start: string };

export function periodFor(frequency: Frequency, now = new Date()) {
  const indian = new Date(now.getTime() + 330 * 60_000);
  const start = new Date(Date.UTC(indian.getUTCFullYear(), indian.getUTCMonth(), indian.getUTCDate()));
  if (frequency === "monthly") start.setUTCDate(1);
  else start.setUTCDate(start.getUTCDate() - (start.getUTCDay() + 6) % 7);
  const next = new Date(start);
  if (frequency === "monthly") next.setUTCMonth(next.getUTCMonth() + 1);
  else next.setUTCDate(next.getUTCDate() + 7);
  return { start: start.toISOString().slice(0, 10), next: next.toISOString().slice(0, 10) };
}

export function eligibleQuestions(questions: Question[], participation: Participation[], now = new Date()) {
  return questions.filter((q) => {
    const frequency = q.frequency ?? "weekly";
    return !participation.some((p) => p.category === q.category && p.frequency === frequency && p.period_start === periodFor(frequency, now).start);
  });
}

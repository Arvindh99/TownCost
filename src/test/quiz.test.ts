import { describe, expect, it } from "vitest";

import { buildQuiz } from "../lib/quiz";
import { categories, type Question } from "../lib/questions";

const questionBank: Question[] = categories.flatMap((category) =>
  [0, 1, 2].map((variant) => ({
    id: `${category}-${variant}`,
    category,
    promptTemplate: `${category} question ${variant} in {{city}}?`,
    options: ["₹10 or less", "₹11–₹20", "More than ₹20"],
  })),
);

describe("buildQuiz", () => {
  it("selects six unique database questions with one from each essentials category", () => {
    const quiz = buildQuiz(questionBank, () => 0.25);

    expect(quiz).toHaveLength(6);
    expect(new Set(quiz.map((question) => question.id)).size).toBe(6);
    expect(new Set(quiz.map((question) => question.category))).toEqual(new Set(categories));
  });

  it("changes the selected questions when the random values change", () => {
    const firstQuiz = buildQuiz(questionBank, () => 0);
    const secondQuiz = buildQuiz(questionBank, () => 0.99);

    expect(firstQuiz.map((question) => question.id)).not.toEqual(
      secondQuiz.map((question) => question.id),
    );
  });
});

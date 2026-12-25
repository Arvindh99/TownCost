import { describe, expect, it } from "vitest";

import { buildPriceAnswerRows, validatePriceCheck } from "../lib/price-checks.server";
import { categories, type Question } from "../lib/questions";

const rentQuestion: Question = {
  id: "2bhk-rent",
  category: "Housing",
  promptTemplate: "What is the monthly rent in {{city}}?",
  options: ["₹10,000 or less", "₹10,001–₹20,000", "₹20,001–₹30,000", "₹30,001–₹45,000", "₹45,001–₹60,000", "More than ₹60,000"],
};

const milkQuestion: Question = {
  id: "milk-one-litre",
  category: "Groceries",
  promptTemplate: "What did one litre of milk cost in {{city}}?",
  options: ["₹50 or less", "₹51–₹55", "₹56–₹60", "₹61–₹65", "₹66–₹70", "More than ₹70"],
};

const city = { name: "Pune", state: "Maharashtra" };
const checkId = "11111111-1111-4111-8111-111111111111";

describe("buildPriceAnswerRows", () => {
  it("stores the selected price-band position for a database-provided visitor answer", () => {
    const rows = buildPriceAnswerRows(
      {
        checkId,
        city,
        answers: { [rentQuestion.id]: rentQuestion.options[4] ?? "" },
      },
      [rentQuestion],
    );

    expect(rows).toHaveLength(1);
    expect(rows[0]?.option_index).toBe(4);
    expect(rows[0]?.option_count).toBe(6);
    expect(rows[0]?.category).toBe("Housing");
  });

  it("leaves skipped answers out of the shared rankings", () => {
    const rows = buildPriceAnswerRows(
      {
        checkId,
        city,
        answers: { [rentQuestion.id]: "Not sure" },
      },
      [rentQuestion],
    );

    expect(rows).toEqual([]);
  });

  it("keeps answers from different categories in the same completed check", () => {
    const rows = buildPriceAnswerRows(
      {
        checkId,
        city,
        answers: {
          [rentQuestion.id]: rentQuestion.options[1] ?? "",
          [milkQuestion.id]: milkQuestion.options[2] ?? "",
        },
      },
      [rentQuestion, milkQuestion],
    );

    expect(rows.map((row) => row.category)).toEqual(["Housing", "Groceries"]);
    expect(rows.every((row) => row.check_id === checkId)).toBe(true);
  });
});

describe("validatePriceCheck", () => {
  it("accepts a newly added database question without a code-file entry", () => {
    const questionBank: Question[] = categories.map((category, index) => ({
      id: `new-database-question-${index}`,
      category,
      promptTemplate: `A new ${category} question in {{city}}?`,
      options: ["₹10 or less", "More than ₹10"],
    }));
    const answers = Object.fromEntries(questionBank.map((question) => [question.id, "₹10 or less"]));

    expect(() => validatePriceCheck({ checkId, city, answers }, questionBank)).not.toThrow();
  });

  it("rejects an answer that is not in the question’s database options", () => {
    const questionBank: Question[] = categories.map((category, index) => ({
      id: `new-database-question-${index}`,
      category,
      promptTemplate: `A new ${category} question in {{city}}?`,
      options: ["₹10 or less", "More than ₹10"],
    }));
    const answers = Object.fromEntries(questionBank.map((question) => [question.id, "₹10 or less"]));
    const firstQuestion = questionBank[0];
    if (!firstQuestion) throw new Error("Missing test question");
    answers[firstQuestion.id] = "Invented price";

    expect(() => validatePriceCheck({ checkId, city, answers }, questionBank)).toThrow(
      "The check contains an unknown answer. Please review your choices.",
    );
  });
});

describe("partial eligible checks", () => {
  it("accepts a single available category after other categories are locked", () => {
    expect(() => validatePriceCheck({ checkId, city, answers: { [rentQuestion.id]: rentQuestion.options[0] ?? "" } }, [rentQuestion])).not.toThrow();
  });
  it("rejects multiple questions from the same category", () => {
    const other = { ...rentQuestion, id: "other-rent" };
    expect(() => validatePriceCheck({ checkId, city, answers: { [rentQuestion.id]: "Not sure", [other.id]: "Not sure" } }, [rentQuestion, other])).toThrow("Include only one question from each category.");
  });
});

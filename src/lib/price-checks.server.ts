import type { TablesInsert } from "../integrations/supabase/types";
import type { LeaderboardResult } from "./leaderboard";
import { categories, isCategory, type City, type Question } from "./questions";

export type PriceCheckInput = {
  checkId: string;
  city: City;
  answers: Record<string, string>;
};

export function validatePriceCheck(input: PriceCheckInput, questionBank: Question[]): void {
  const entries = Object.entries(input.answers);
  const answeredCategories = new Set<string>();

  if (entries.length < 1 || entries.length > categories.length) {
    throw new Error("Complete the available questions before saving.");
  }

  for (const [questionId, answer] of entries) {
    const question = questionBank.find((item) => item.id === questionId);
    if (!question) {
      throw new Error("The check contains an unknown or inactive question. Please start a fresh check.");
    }

    answeredCategories.add(question.category);
    if (answer !== "Not sure" && !question.options.includes(answer)) {
      throw new Error("The check contains an unknown answer. Please review your choices.");
    }
  }

  if (answeredCategories.size !== entries.length) {
    throw new Error("Include only one question from each category.");
  }
}

export function buildPriceAnswerRows(
  input: PriceCheckInput,
  questionBank: Question[],
): TablesInsert<"price_answers">[] {
  return Object.entries(input.answers).flatMap(([questionId, answer]) => {
    const question = questionBank.find((item) => item.id === questionId);
    if (!question || answer === "Not sure") return [];

    const optionIndex = question.options.indexOf(answer);
    if (optionIndex < 0) return [];

    return [
      {
        check_id: input.checkId,
        city_name: input.city.name,
        city_state: input.city.state,
        question_id: question.id,
        category: question.category,
        option_index: optionIndex,
        option_count: question.options.length,
      },
    ];
  });
}

function describeDatabaseError(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (error && typeof error === "object") {
    const { message, code, hint } = error as {
      message?: unknown;
      code?: unknown;
      hint?: unknown;
    };
    const parts = [
      typeof message === "string" ? message : undefined,
      typeof code === "string" ? `(code: ${code})` : undefined,
      typeof hint === "string" ? `hint: ${hint}` : undefined,
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(" ");
  }
  return "Unknown database error";
}

export async function fetchCityPriceLeaderboard(): Promise<LeaderboardResult> {
  try {
    const { supabaseAdmin } = await import("../integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("get_city_price_leaderboard");

    if (error) throw error;

    const rankings = (data ?? []).flatMap((row) => {
      if (!isCategory(row.category)) return [];

      return [
        {
          category: row.category,
          city: { name: row.city_name, state: row.city_state },
          score: Number(row.score),
          answerCount: row.answer_count,
          checkCount: row.check_count,
        },
      ];
    });

    return { rankings, error: null };
  } catch (error) {
    console.error("[Town cost] Leaderboard read failed:", describeDatabaseError(error));
    return {
      rankings: [],
      error: "The shared leaderboard is taking a chai break. Please try again shortly.",
    };
  }
}

export async function savePriceCheck(input: PriceCheckInput, questionBank: Question[], browserId: string) {
  validatePriceCheck(input, questionBank);
  const rows = buildPriceAnswerRows(input, questionBank);


  try {
    const { supabaseAdmin } = await import("../integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("save_browser_price_check", {
      p_browser_id: browserId,
      p_check_id: input.checkId,
      p_city_name: input.city.name,
      p_city_state: input.city.state,
      p_answers: Object.entries(input.answers).map(([questionId, answer]) => {
        const question = questionBank.find((q) => q.id === questionId);
        return { question_id: questionId, option_index: answer === "Not sure" ? null : question?.options.indexOf(answer) ?? -1 };
      }),
    });
    if (error?.message.includes("Already submitted")) {
      throw new Error("This browser has already shared these categories for this period. Come back after the next reset.");
    }

    if (error) throw error;
    return { saved: rows.length > 0, answerCount: rows.length };
  } catch (error) {
    console.error("[Town cost] Price check save failed:", describeDatabaseError(error));
    if (error instanceof Error && error.message.startsWith("This browser")) throw error;
    throw new Error("We couldn’t save this price check. Please try again.");
  }
}

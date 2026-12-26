import { createClient } from "@supabase/supabase-js";

import type { Database } from "../integrations/supabase/types";
import { isCategory, type Question } from "./questions";

export async function fetchSurveyQuestions(): Promise<Question[]> {
  const env = typeof process !== "undefined" ? process.env : undefined;
  const url =
    env?.["SUPABASE_URL"] || env?.["VITE_SUPABASE_URL"] || import.meta.env.VITE_SUPABASE_URL;
  const key =
    env?.["SUPABASE_PUBLISHABLE_KEY"] ||
    env?.["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    const missing = [
      ...(!url ? ["SUPABASE_URL / VITE_SUPABASE_URL"] : []),
      ...(!key ? ["SUPABASE_PUBLISHABLE_KEY / VITE_SUPABASE_PUBLISHABLE_KEY"] : []),
    ];
    console.error(
      `[Town cost] Supabase public configuration is unavailable for survey questions. Missing: ${missing.join(", ")}`,
    );
    throw new Error("The survey questions are unavailable right now. Please try again.");
  }

  const supabasePublic = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(
          typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined,
        );
        if (init?.headers) {
          new Headers(init.headers).forEach((value, headerKey) => headers.set(headerKey, value));
        }
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });

  const [questionsResponse, optionsResponse] = await Promise.all([
    supabasePublic
      .from("survey_questions")
      .select("id,category,prompt_template,detail,frequency")
      .eq("is_active", true)
      .order("sort_order")
      .order("id"),
    supabasePublic
      .from("survey_question_options")
      .select("question_id,option_index,option_text")
      .order("question_id")
      .order("option_index"),
  ]);

  if (questionsResponse.error || optionsResponse.error) {
    console.error(
      "[Town cost] Survey question read failed:",
      questionsResponse.error?.message ?? optionsResponse.error?.message ?? "Unknown database error",
    );
    throw new Error("The survey questions are unavailable right now. Please try again.");
  }

  const optionsByQuestion = new Map<string, string[]>();
  for (const option of optionsResponse.data ?? []) {
    const options = optionsByQuestion.get(option.question_id) ?? [];
    optionsByQuestion.set(option.question_id, [...options, option.option_text]);
  }

  return (questionsResponse.data ?? []).flatMap((row) => {
    if (!isCategory(row.category)) return [];
    const options = optionsByQuestion.get(row.id) ?? [];
    if (options.length < 2 || options.length > 20) return [];

    return [
      {
        id: row.id,
        category: row.category,
        frequency: row.frequency === "monthly" ? "monthly" as const : "weekly" as const,
        promptTemplate: row.prompt_template,
        ...(row.detail ? { detail: row.detail } : {}),
        options,
      },
    ];
  });
}

import {
  getCookie,
  getRequestHeader,
  getRequestUrl,
  setCookie,
  setResponseHeader,
} from "@tanstack/react-start/server";
import { z } from "zod";
import { eligibleQuestions, periodFor } from "./participation";
import { fetchSurveyQuestions } from "./survey-questions.server";

function isHttpsRequest(): boolean {
  const forwardedProto = getRequestHeader("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) return forwardedProto === "https";
  return getRequestUrl().protocol === "https:";
}

export function browserIdentity(create = false): string {
  setResponseHeader("Cache-Control", "private, no-store");
  const cookie = getCookie("town-cost-browser");
  if (z.string().uuid().safeParse(cookie).success && cookie) return cookie;
  if (!create) throw new Error("Please enable cookies and reload before sharing answers.");
  const id = crypto.randomUUID();
  setCookie("town-cost-browser", id, {
    httpOnly: true,
    secure: isHttpsRequest(),
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365 * 2,
  });
  return id;
}

export async function fetchBrowserSurvey() {
  const browserId = browserIdentity(true);
  try {
    const { supabaseAdmin } = await import("../integrations/supabase/client.server");
    const earliestPeriod =
      periodFor("monthly").start < periodFor("weekly").start
        ? periodFor("monthly").start
        : periodFor("weekly").start;
    const [questions, result] = await Promise.all([
      fetchSurveyQuestions(),
      supabaseAdmin
        .from("browser_participation")
        .select("category,frequency,period_start")
        .eq("browser_id", browserId)
        .gte("period_start", earliestPeriod),
    ]);
    if (result.error) {
      console.error("[Town cost] Browser participation read failed:", result.error.message);
      throw new Error("We couldn’t reach the database to check participation. Please try again shortly.");
    }
    return {
      questions: eligibleQuestions(questions, result.data ?? []),
      weeklyReset: periodFor("weekly").next,
      monthlyReset: periodFor("monthly").next,
    };
  } catch (error) {
    const detail =
      error instanceof Error
        ? error.message
        : error && typeof error === "object" && "message" in error
          ? String(error.message)
          : "Unknown database error";
    console.error("[Town cost] Browser survey check failed:", detail);
    if (detail.startsWith("We couldn’t reach") || detail.startsWith("The survey questions")) {
      throw error;
    }
    throw new Error("We couldn’t reach the database to check participation. Please try again shortly.");
  }
}

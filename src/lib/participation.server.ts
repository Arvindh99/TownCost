import { getCookie, getRequestUrl, setCookie, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { eligibleQuestions, periodFor } from "./participation";
import { fetchSurveyQuestions } from "./survey-questions.server";

export function browserIdentity(create = false): string {
  setResponseHeader("Cache-Control", "private, no-store");
  const cookie = getCookie("town-cost-browser");
  if (z.string().uuid().safeParse(cookie).success && cookie) return cookie;
  if (!create) throw new Error("Please enable cookies and reload before sharing answers.");
  const id = crypto.randomUUID();
  const secure = getRequestUrl().protocol === "https:";
  setCookie("town-cost-browser", id, { httpOnly: true, secure, sameSite: secure ? "none" : "lax", path: "/", maxAge: 60 * 60 * 24 * 365 * 2 });
  return id;
}

export async function fetchBrowserSurvey() {
  const browserId = browserIdentity(true);
  const { supabaseAdmin } = await import("../integrations/supabase/client.server");
  const [questions, result] = await Promise.all([
    fetchSurveyQuestions(),
    supabaseAdmin.from("browser_participation").select("category,frequency,period_start").eq("browser_id", browserId).gte("period_start", periodFor("monthly").start < periodFor("weekly").start ? periodFor("monthly").start : periodFor("weekly").start),
  ]);
  if (result.error) throw new Error("We couldn’t check your next survey. Please try again.");
  return { questions: eligibleQuestions(questions, result.data ?? []), weeklyReset: periodFor("weekly").next, monthlyReset: periodFor("monthly").next };
}

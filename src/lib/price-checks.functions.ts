import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { categories, cities } from "./questions";
import { fetchCityPriceLeaderboard, savePriceCheck } from "./price-checks.server";
import { browserIdentity, fetchBrowserSurvey } from "./participation.server";
import { fetchSurveyQuestions } from "./survey-questions.server";

const priceCheckSchema = z
  .object({
    checkId: z.string().uuid(),
    city: z.object({ name: z.string(), state: z.string() }),
    answers: z.record(z.string(), z.string()),
  })
  .superRefine((value, context) => {
    const cityExists = cities.some(
      (city) => city.name === value.city.name && city.state === value.city.state,
    );
    if (!cityExists) {
      context.addIssue({ code: "custom", message: "Choose a supported city." });
    }

    if (Object.keys(value.answers).length < 1 || Object.keys(value.answers).length > categories.length) {
      context.addIssue({ code: "custom", message: "Complete the available questions before saving." });
    }
  });

export const getCityPriceLeaderboard = createServerFn({ method: "GET" }).handler(async () => {
  return fetchCityPriceLeaderboard();
});

export const submitPriceCheck = createServerFn({ method: "POST" })
  .inputValidator((input) => priceCheckSchema.parse(input))
  .handler(async ({ data }) => {
    const questions = await fetchSurveyQuestions();
    return savePriceCheck(data, questions, browserIdentity());
  });

export const getBrowserSurvey = createServerFn({ method: "POST" }).handler(async () => fetchBrowserSurvey());

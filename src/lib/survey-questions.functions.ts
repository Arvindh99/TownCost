import { createServerFn } from "@tanstack/react-start";

import { fetchSurveyQuestions } from "./survey-questions.server";

export const getSurveyQuestions = createServerFn({ method: "GET" }).handler(async () => {
  return fetchSurveyQuestions();
});

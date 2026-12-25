import { describe, expect, it } from "vitest";

import { getCategoryRankings, type CityRanking } from "../lib/leaderboard";

function ranking(cityName: string, score: number, category: CityRanking["category"] = "Housing"): CityRanking {
  return {
    category,
    city: { name: cityName, state: "Test state" },
    score,
    answerCount: 2,
    checkCount: 2,
  };
}

describe("getCategoryRankings", () => {
  it("ranks a lower price-band score as cheaper and a higher score as costlier", () => {
    const rankings = getCategoryRankings(
      [ranking("Mumbai", 80), ranking("Indore", 20), ranking("Pune", 50)],
      "Housing",
    );

    expect(rankings.map((item) => item.city.name)).toEqual(["Indore", "Pune", "Mumbai"]);
  });

  it("keeps each essential category on its own leaderboard", () => {
    const rankings = getCategoryRankings(
      [ranking("Mumbai", 80), ranking("Chennai", 25, "Groceries")],
      "Groceries",
    );

    expect(rankings.map((item) => item.city.name)).toEqual(["Chennai"]);
  });

  it("uses alphabetical order when two cities have the same score", () => {
    const rankings = getCategoryRankings([ranking("Pune", 40), ranking("Jaipur", 40)], "Housing");

    expect(rankings.map((item) => item.city.name)).toEqual(["Jaipur", "Pune"]);
  });
});

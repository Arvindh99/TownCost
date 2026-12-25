import type { Category, City } from "./questions";

export const leaderboardQueryKey = ["shared-city-price-leaderboard"] as const;

export type CityRanking = {
  category: Category;
  city: City;
  score: number;
  answerCount: number;
  checkCount: number;
};

export type LeaderboardResult = {
  rankings: CityRanking[];
  error: string | null;
};

export function getCategoryRankings(rankings: CityRanking[], category: Category): CityRanking[] {
  return rankings
    .filter((ranking) => ranking.category === category)
    .sort((a, b) => a.score - b.score || a.city.name.localeCompare(b.city.name));
}

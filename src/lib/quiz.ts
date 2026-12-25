import { categories, type Question } from "./questions";

function shuffled<T>(items: T[], random: () => number): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const item = result[index];
    const swapItem = result[swapIndex];

    if (item !== undefined && swapItem !== undefined) {
      result[index] = swapItem;
      result[swapIndex] = item;
    }
  }

  return result;
}

export function buildQuiz(questionBank: Question[], random: () => number = Math.random): Question[] {
  const oneFromEachCategory = categories.flatMap((category) => {
    const pool = questionBank.filter((question) => question.category === category);
    const selected = pool[Math.floor(random() * pool.length)];
    return selected ? [selected] : [];
  });

  return shuffled(oneFromEachCategory, random);
}

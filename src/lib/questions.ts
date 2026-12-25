export const categories = [
  "Housing",
  "Groceries",
  "Getting around",
  "Home utilities",
  "Phone & internet",
  "Household supplies",
] as const;

export type Category = (typeof categories)[number];

export function isCategory(value: string): value is Category {
  return (categories as readonly string[]).includes(value);
}

export type City = {
  name: string;
  state: string;
};

export type Question = {
  id: string;
  category: Category;
  promptTemplate: string;
  detail?: string;
  options: string[];
  frequency?: "weekly" | "monthly";
};

export function formatQuestion(question: Question, city: string): string {
  return question.promptTemplate.replaceAll("{{city}}", city);
}

export const cities: City[] = [
  { name: "Mumbai", state: "Maharashtra" },
  { name: "Delhi", state: "Delhi NCR" },
  { name: "Bengaluru", state: "Karnataka" },
  { name: "Chennai", state: "Tamil Nadu" },
  { name: "Hyderabad", state: "Telangana" },
  { name: "Pune", state: "Maharashtra" },
  { name: "Kolkata", state: "West Bengal" },
  { name: "Ahmedabad", state: "Gujarat" },
  { name: "Jaipur", state: "Rajasthan" },
  { name: "Kochi", state: "Kerala" },
  { name: "Lucknow", state: "Uttar Pradesh" },
  { name: "Indore", state: "Madhya Pradesh" },
  { name: "Chandigarh", state: "Chandigarh" },
  { name: "Surat", state: "Gujarat" },
  { name: "Coimbatore", state: "Tamil Nadu" },
  { name: "Nagpur", state: "Maharashtra" },
  { name: "Bhubaneswar", state: "Odisha" },
  { name: "Visakhapatnam", state: "Andhra Pradesh" },
  { name: "Guwahati", state: "Assam" },
  { name: "Mysuru", state: "Karnataka" },
  { name: "Thiruvananthapuram", state: "Kerala" },
  { name: "Vadodara", state: "Gujarat" },
  { name: "Ludhiana", state: "Punjab" },
  { name: "Madurai", state: "Tamil Nadu" },
];

export const popularCities = cities.slice(0, 8);

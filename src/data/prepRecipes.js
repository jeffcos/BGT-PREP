export const PREP_RECIPES = {
  "Gribiche": {
    name: "Gribiche",
    shelfLifeDays: 5,
    prepTimeMinutes: 45,
    yield: { amount: 3, unit: "qt" },
    desc: "based on classic gribiche, this version omits caper and cornichons",
    equipment: ["bowl", "whisk", "sieve"],
    kitchenEquip: ["stove"],
    ingredients: [
      { name: "mayo, best foods", unit: "gr", qty: 1800 },
      { name: "whole grain mustard", unit: "gr", qty: 45 },
      { name: "hard boiled eggs", unit: "ea", qty: 4, prep: "sieved finely" },
      { name: "chervil", unit: "gr", qty: 10, prep: "chopped, fine" },
      { name: "chive", unit: "gr", qty: 20, prep: "chopped fine" },
      { name: "parsley", unit: "gr", qty: 25, prep: "chopped fine" },
      { name: "lemon juice", unit: "gr", qty: 72 },
      { name: "red wine vinegar", unit: "gr", qty: 20 },
      { name: "caper brine", unit: "gr", qty: 10 }
    ],
    steps: [
      "if don't have already, hard boil eggs for 12 minutes, chill, and pass through a fine sieve.",
      "combine all ingredients together."
    ]
  }
};

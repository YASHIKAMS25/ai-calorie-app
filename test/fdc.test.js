const test = require("node:test");
const assert = require("node:assert/strict");
const { lookupFood, calculatePortion } = require("../agents/food_agent/usdaService");

const nutrients = [
  [1008, 89, "kcal"], [1003, 1.1, "g"], [1005, 22.8, "g"], [1004, 0.3, "g"], [1079, 2.6, "g"]
];

function makeFetch({ foods, missing = [], missingUnit = [] }) {
  return async (url, options = {}) => {
    if (url.includes("/foods/search")) {
      assert.equal(options.method, "POST");
      return { ok: true, json: async () => ({ foods }) };
    }
    const fdcId = Number(url.match(/\/food\/(\d+)/)?.[1]);
    const food = foods.find((item) => item.fdcId === fdcId);
    return {
      ok: Boolean(food),
      json: async () => ({
        fdcId, description: food?.description, dataType: food?.dataType,
        foodNutrients: nutrients.filter(([id]) => !missing.includes(id)).map(([id, amount, unitName]) => ({ nutrient: { id, unitName: missingUnit.includes(id) ? "" : unitName }, amount }))
      })
    };
  };
}

function food(fdcId, description, dataType = "SR Legacy") { return { fdcId, description, dataType }; }
function input(search_query, preparation, food_type = "single_ingredient", estimated_weight_g = 120) {
  return { food_name: search_query, search_query, preparation, food_type, estimated_weight_g };
}

test("raw banana prefers a raw USDA record and scales nutrients by 120g", async () => {
  const foods = [food(1, "Bananas, raw"), food(2, "Bananas, cooked")];
  const result = await lookupFood(input("Bananas, raw", "raw"), { apiKey: "test", fetchImpl: makeFetch({ foods }) });
  assert.equal(result.matched, true);
  assert.equal(result.matchedFoodName, "Bananas, raw");
  assert.deepEqual(result.nutrients, { calories: 106.8, protein: 1.3, carbs: 27.4, fat: 0.4, fiber: 3.1 });
});

test("baked banana matches the baked preparation", async () => {
  const foods = [food(1, "Bananas, raw"), food(2, "Bananas, baked")];
  const result = await lookupFood(input("Bananas, baked", "baked"), { apiKey: "test", fetchImpl: makeFetch({ foods }) });
  assert.equal(result.matchedFoodName, "Bananas, baked");
});

test("boiled egg matches a hard-boiled egg record", async () => {
  const foods = [food(1, "Egg, whole, cooked, hard-boiled"), food(2, "Egg, whole, raw")];
  const result = await lookupFood(input("Egg whole boiled", "boiled"), { apiKey: "test", fetchImpl: makeFetch({ foods }) });
  assert.equal(result.matched, true);
  assert.equal(result.fdcId, 1);
});

test("apple uses the raw apple record", async () => {
  const foods = [food(1, "Apples, raw, with skin"), food(2, "Apples, dried")];
  const result = await lookupFood(input("Apples raw", "raw"), { apiKey: "test", fetchImpl: makeFetch({ foods }) });
  assert.equal(result.fdcId, 1);
});

test("mixed vegetable biryani can use an exact prepared survey record", async () => {
  const foods = [food(1, "Rice, white, cooked"), food(2, "Vegetable biryani", "Survey (FNDDS)")];
  const result = await lookupFood(input("Vegetable biryani", "cooked", "mixed_dish", 300), { apiKey: "test", fetchImpl: makeFetch({ foods }) });
  assert.equal(result.matched, true);
  assert.equal(result.dataType, "Survey (FNDDS)");
  assert.equal(result.estimatedWeightG, 300);
});

test("unrelated candidates return safely without selecting a match", async () => {
  const foods = [food(1, "Vanilla sandwich cookie, branded", "Branded")];
  const result = await lookupFood(input("Vegetable biryani", "cooked", "mixed_dish"), { apiKey: "test", fetchImpl: makeFetch({ foods }) });
  assert.equal(result.matched, false);
  assert.equal(result.reason, "no_match");
  assert.deepEqual(result.candidates, []);
});

test("missing USDA nutrients are reported instead of changed to zero", async () => {
  const foods = [food(1, "Apples, raw")];
  const result = await lookupFood(input("Apples raw", "raw"), { apiKey: "test", fetchImpl: makeFetch({ foods, missing: [1079] }) });
  assert.equal(result.matched, false);
  assert.equal(result.reason, "missing_nutrients");
  assert.deepEqual(result.missingNutrients, ["fiber"]);
});

test("unknown USDA nutrient units are not assumed", async () => {
  const foods = [food(1, "Apples, raw")];
  const result = await lookupFood(input("Apples raw", "raw"), { apiKey: "test", fetchImpl: makeFetch({ foods, missingUnit: [1008] }) });
  assert.equal(result.matched, false);
  assert.equal(result.reason, "unsupported_nutrient_units");
});

test("portion calculation uses per-100g values", () => {
  assert.deepEqual(calculatePortion({ calories: { amount: 89 }, fiber: { amount: 2.6 } }, 120), { calories: 106.8, fiber: 3.1 });
  assert.throws(() => calculatePortion({}, 0), /portion weight/);
});

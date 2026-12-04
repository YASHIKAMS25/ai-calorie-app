const test = require("node:test");
const assert = require("node:assert/strict");
const { parseFoodIdentification } = require("../agents/food_agent/foodIdentification");
const { analyzeFood } = require("../agents/food_agent/foodAgent");
require("../agents/food_agent/foodAgent.browser");

const validFood = {
  food_name: "Banana", search_query: "Bananas, raw", category: "fruit", preparation: "raw",
  ingredients: ["banana"], estimated_weight_g: 120, food_type: "single_ingredient", confidence: 0.95,
  fallback_nutrition: { calories: 105, protein: 1.3, carbs: 27, fat: 0.4, fiber: 3.1 }
};

test("Food Agent parses and validates the structured identification", () => {
  const parsed = parseFoodIdentification(`\`\`\`json\n${JSON.stringify(validFood)}\n\`\`\``);
  assert.equal(parsed.food_name, "Banana");
  assert.equal(parsed.estimated_weight_g, 120);
  assert.equal(parsed.fallback_nutrition.fiber, 3.1);
  assert.throws(() => parseFoodIdentification("not json"), /Could not read food details/);
});

test("Food Agent keeps the safe AI fallback when USDA has no reliable match", async () => {
  const result = await analyzeFood(validFood, {
    apiKey: "test", fetchImpl: async (url) => ({ ok: true, json: async () => url.includes("/foods/search") ? { foods: [] } : {} })
  });
  assert.equal(result.matched, false);
  assert.equal(result.reason, "no_match");
  assert.equal(result.identification.foodName, "Banana");
  assert.equal(result.identification.estimatedWeightG, 120);
});

test("browser Food Agent preserves AI nutrient estimates when USDA returns no match", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ matched: false, reason: "ambiguous_match", candidates: [{ description: "Bananas, raw" }] }) });
  const puterMock = { ai: { chat: async () => ({ message: { content: JSON.stringify(validFood) } }) } };
  const result = await globalThis.PlateFoodAgent.analyzePhoto(puterMock, {});
  assert.equal(result.source, "AI estimate");
  assert.equal(result.calories, 105);
  assert.equal(result.fiber, 3.1);
  assert.equal(result.candidates[0].description, "Bananas, raw");
});

test("browser Food Agent labels a complete USDA response as USDA and uses its values", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async () => ({ ok: true, json: async () => ({
    matched: true, source: "USDA FoodData Central", fdcId: 123, matchedFoodName: "Bananas, raw",
    nutrients: { calories: 106.8, protein: 1.3, carbs: 27.4, fat: 0.4, fiber: 3.1 }
  }) });
  const puterMock = { ai: { chat: async () => ({ message: { content: JSON.stringify(validFood) } }) } };
  const result = await globalThis.PlateFoodAgent.analyzePhoto(puterMock, {});
  assert.equal(result.source, "USDA FoodData Central");
  assert.equal(result.matchedFoodName, "Bananas, raw");
  assert.equal(result.fdcId, 123);
  assert.equal(result.calories, 106.8);
});

test("browser Food Agent does not label incomplete USDA values as a database result", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async () => ({ ok: true, json: async () => ({
    matched: true, source: "USDA FoodData Central", fdcId: 123, matchedFoodName: "Bananas, raw",
    nutrients: { calories: 106.8, protein: 1.3, carbs: 27.4, fat: 0.4, fiber: null }
  }) });
  const puterMock = { ai: { chat: async () => ({ message: { content: JSON.stringify(validFood) } }) } };
  const result = await globalThis.PlateFoodAgent.analyzePhoto(puterMock, {});
  assert.equal(result.source, "AI estimate");
  assert.equal(result.fiber, 3.1);
  assert.equal(result.fallbackReason, "incomplete_usda_response");
});

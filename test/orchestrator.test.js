const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { run } = require("../agents/orchestrator/plateOrchestrator");

test("Plate orchestrator routes health summaries to the Health Agent", () => {
  const snapshot = run("build_health_snapshot", {
    meals: [{ date: "2026-12-04", calories: 800, protein: 45, carbs: 80, fat: 25, fiber: 10 }],
    goals: { calories: 2000, protein: 100, carbs: 250, fat: 70, fiber: 28 }, today: "2026-12-04"
  });
  assert.equal(snapshot.daily.totals.calories, 800);
  assert.equal(snapshot.progress.protein.percent, 45);
});

test("Plate orchestrator routes structured food data to the Food Agent", async () => {
  const foodData = {
    food_name: "Apple", search_query: "Apples raw", preparation: "raw", food_type: "single_ingredient",
    estimated_weight_g: 150, confidence: 0.9,
    fallback_nutrition: { calories: 80, protein: 0.4, carbs: 21, fat: 0.2, fiber: 3.6 }
  };
  const result = await run("analyze_food_data", {
    foodData, options: { apiKey: "test", fetchImpl: async () => ({ ok: true, json: async () => ({ foods: [] }) }) }
  });
  assert.equal(result.identification.foodName, "Apple");
  assert.equal(result.matched, false);
  assert.equal(result.reason, "no_match");
});

test("Plate orchestrator rejects unknown workflows", () => {
  assert.throws(() => run("unknown"), /Unknown Plate workflow/);
});

test("browser orchestrator can recheck a saved estimate through the USDA API contract", async () => {
  let requestBody;
  const browser = vm.createContext({
    console, AbortSignal,
    fetch: async (url, options) => {
      assert.equal(url, "/api/usda/nutrition");
      requestBody = JSON.parse(options.body);
      return { ok: true, json: async () => ({
        matched: true, source: "USDA FoodData Central", fdcId: 7, matchedFoodName: "Apples, raw",
        identification: { estimatedWeightG: 150 },
        nutrients: { calories: 78, protein: 0.4, carbs: 20.7, fat: 0.3, fiber: 3.6 }
      }) };
    }
  });
  const root = path.join(__dirname, "..");
  for (const file of [
    "agents/food_agent/portionEstimation.js", "agents/food_agent/foodIdentification.js", "agents/food_agent/foodAgent.browser.js",
    "agents/health_agent/nutritionGoals.js", "agents/health_agent/nutritionTracker.js", "agents/health_agent/nutritionInsights.js",
    "agents/health_agent/healthAgent.js", "agents/orchestrator/plateOrchestrator.js"
  ]) vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), browser, { filename: file });

  const result = await browser.PlateOrchestrator.run("recheck_saved_meal", { meal: {
    name: "Apple", estimatedWeightG: 150, calories: 100, protein: 1, carbs: 25, fat: 0.2, fiber: 4
  } });
  assert.equal(requestBody.search_query, "Apple");
  assert.equal(result.matched, true);
  assert.equal(result.source, "USDA FoodData Central");
  assert.equal(result.nutrients.calories, 78);
});

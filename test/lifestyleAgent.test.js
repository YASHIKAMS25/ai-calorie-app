const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const preferences = require("../agents/lifestyle_agent/userPreferences");
const recommendations = require("../agents/lifestyle_agent/mealRecommendations");
const planner = require("../agents/lifestyle_agent/mealPlanner");
const alternatives = require("../agents/lifestyle_agent/foodAlternatives");
const lifestyle = require("../agents/lifestyle_agent/lifestyleAgent");
const insights = require("../agents/lifestyle_agent/lifestyleInsights");
const { run } = require("../agents/orchestrator/plateOrchestrator");

function meal(overrides = {}) {
  return {
    name: "Lentil and rice bowl", mealType: "Dinner", foods: ["lentils", "rice", "spinach"],
    portions: ["1 cup lentils", "1 cup rice", "1 cup spinach"], estimatedWeightG: 420,
    nutrition: { calories: 520, protein: 24, carbs: 78, fat: 8, fiber: 16 },
    explanation: "It provides a filling mix of plant protein and grains.", ...overrides
  };
}

function jsonMeals(meals) { return JSON.stringify({ meals }); }

test("Lifestyle preferences normalize lists and preserve unrelated existing preference data", () => {
  const normalized = preferences.normalizePreferences({ dietType: "vegetarian", allergies: "milk, peanuts, milk", customField: "kept" });
  assert.deepEqual(normalized.allergies, ["milk", "peanuts"]);
  const merged = preferences.mergePreferences({ ...normalized, customField: "kept" }, { dislikes: "olives" });
  assert.equal(merged.customField, "kept");
  assert.deepEqual(merged.dislikes, ["olives"]);
});

test("Puter preference storage reads and updates only the Lifestyle key per account", async () => {
  const createAccount = () => {
    const values = new Map([["other.key", { preserved: true }]]);
    return { values, kv: { get: async (key) => values.get(key) ?? null, set: async (key, value) => values.set(key, value) } };
  };
  const first = createAccount();
  const second = createAccount();
  await preferences.save(first, { allergies: "peanuts", dietType: "vegetarian" });
  assert.deepEqual((await preferences.load(first)).allergies, ["peanuts"]);
  assert.deepEqual((await preferences.load(second)).allergies, []);
  assert.deepEqual(first.values.get("other.key"), { preserved: true });
  assert.equal([...first.values.keys()].includes("plate.meals.v1"), false);
});

test("recommendation validation requires estimated nutrients and rejects unsafe preference matches", () => {
  assert.equal(recommendations.parseAndValidate(jsonMeals([meal()]), { dietType: "vegetarian" }).length, 1);
  assert.throws(() => recommendations.parseAndValidate(jsonMeals([meal({ foods: ["chicken", "rice"] })]), { dietType: "vegetarian" }), /vegetarian preference/);
  assert.equal(recommendations.parseAndValidate(jsonMeals([meal({ foods: ["chicken", "rice"] })]), { dietType: "non_vegetarian" }).length, 1);
  assert.throws(() => recommendations.parseAndValidate(jsonMeals([meal({ foods: ["almond milk", "berries"] })]), { dietType: "vegan" }), /saved allergy/);
  assert.throws(() => recommendations.parseAndValidate(jsonMeals([meal({ foods: ["whey protein", "banana"] })]), { allergies: ["milk allergy"] }), /saved allergy/);
  assert.throws(() => recommendations.parseAndValidate(jsonMeals([meal({ foods: ["peanut sauce", "noodles"] })]), { restrictions: ["avoid peanuts"] }), /saved allergy/);
  assert.throws(() => recommendations.parseAndValidate(jsonMeals([meal({ nutrition: { calories: 500 } })]), {}), /invalid nutrition/);
  assert.throws(() => recommendations.parseAndValidate("not json", {}), /invalid structured response/);
});

test("alternatives are returned as validated, separate suggestions", () => {
  const values = alternatives.parseAlternatives(jsonMeals([meal({ name: "Bean wrap" }), meal({ name: "Tofu bowl" })]), { dietType: "vegetarian" });
  assert.equal(values.length, 2);
  assert.equal(values[0].nutritionSource, "AI estimate");
});

test("daily plans include meal types and weekly plans cover seven requested dates", () => {
  const daily = ["Breakfast", "Lunch", "Dinner", "Snack"].map((mealType) => meal({ mealType }));
  assert.equal(planner.parsePlan(jsonMeals(daily), {}, "daily").length, 4);
  const weekly = Array.from({ length: 21 }, (_, index) => meal({ date: `2026-12-${String(5 + Math.floor(index / 3)).padStart(2, "0")}`, mealType: ["Breakfast", "Lunch", "Dinner"][index % 3] }));
  assert.equal(planner.parsePlan(jsonMeals(weekly), {}, "weekly", "2026-12-05").length, 21);
  assert.throws(() => planner.parsePlan(jsonMeals(weekly.slice(0, 12)), {}, "weekly", "2026-12-05"), /incomplete/);
});

test("Lifestyle insights explain short history and only describe saved records", () => {
  const short = insights.analyze([{ date: "2026-12-04", name: "Lunch" }], { protein: 80 }, "2026-12-04");
  assert.equal(short.available, false);
  assert.match(short.insights[0], /at least three different days/);
  const history = ["01", "02", "03", "04", "05"].map((day) => ({
    date: `2026-12-${day}`, name: "Oat bowl", mealType: "Lunch", protein: 20, fiber: 5
  }));
  const result = insights.analyze(history, { protein: 80, fiber: 25 }, "2026-12-05");
  assert.equal(result.available, true);
  assert.ok(result.insights.some((item) => item.includes("configured target")));
});

test("Lifestyle context uses Health Agent goals and real meal records", () => {
  const context = lifestyle.buildContext({
    meals: [{ date: "2026-12-04", name: "Soup", calories: 350, protein: 15, carbs: 40, fat: 9, fiber: 6, nutritionSource: "USDA FoodData Central" }],
    goals: { calories: 1800, protein: 90, carbs: 210, fat: 65, fiber: 25 }, today: "2026-12-04", preferences: { dietType: "vegetarian" }
  }, { dietType: "vegetarian" });
  assert.equal(context.goals.protein, 90);
  assert.equal(context.remaining.calories, 1450);
  assert.equal(context.mealHistory[0].name, "Soup");
  assert.equal(context.preferences.dietType, "vegetarian");
  assert.equal(lifestyle.shouldRoute("Suggest a dinner based on my goals"), true);
  assert.equal(lifestyle.shouldRoute("How are my eating habits?"), true);
  assert.equal(lifestyle.shouldRoute("Create a meal plan for next week"), true);
  assert.equal(lifestyle.shouldRoute("How much protein have I eaten?"), false);
  const defaults = lifestyle.buildContext({ meals: [], goals: null, today: "2026-12-04" }, {});
  assert.equal(defaults.goals.calories, 2000);
  assert.equal(defaults.goals.protein, 120);
});

test("Orchestrator exposes deterministic Lifestyle insights without duplicating Health calculations", async () => {
  const result = await run("lifestyle_insights", { meals: [], goals: null, today: "2026-12-04" });
  assert.equal(result.available, false);
  assert.match(result.insights[0], /at least three different days/);
});

test("browser orchestrator routes meal recommendations through Puter and checks USDA before display", async () => {
  let promptText = "";
  let usdaRequest;
  const browser = vm.createContext({
    console, AbortSignal,
    fetch: async (url, options) => {
      assert.equal(url, "/api/usda/nutrition");
      usdaRequest = JSON.parse(options.body);
      return { ok: true, json: async () => ({ matched: false, source: "AI estimate", reason: "no_match" }) };
    }
  });
  const root = path.join(__dirname, "..");
  for (const file of [
    "agents/food_agent/portionEstimation.js", "agents/food_agent/foodIdentification.js", "agents/food_agent/foodAgent.browser.js",
    "agents/health_agent/nutritionGoals.js", "agents/health_agent/nutritionTracker.js", "agents/health_agent/nutritionInsights.js", "agents/health_agent/healthAgent.js",
    "agents/lifestyle_agent/userPreferences.js", "agents/lifestyle_agent/mealRecommendations.js", "agents/lifestyle_agent/mealPlanner.js", "agents/lifestyle_agent/foodAlternatives.js", "agents/lifestyle_agent/lifestyleInsights.js", "agents/lifestyle_agent/lifestyleAgent.js",
    "agents/orchestrator/plateOrchestrator.js"
  ]) vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), browser, { filename: file });
  const response = { message: { content: jsonMeals([meal()]) } };
  const puter = { ai: { chat: async (messages) => { promptText = messages[0].content; return response; } } };
  const result = await browser.PlateOrchestrator.run("lifestyle_recommend", {
    puter, meals: [{ date: "2026-12-04", name: "Soup", calories: 350, protein: 15, carbs: 40, fat: 9, fiber: 6 }],
    goals: { calories: 1800, protein: 90, carbs: 210, fat: 65, fiber: 25 }, today: "2026-12-04",
    preferences: { dietType: "vegetarian", allergies: ["peanuts"] }, mealType: "Dinner", request: "Suggest a vegetarian dinner"
  });
  assert.match(promptText, /"protein":90/);
  assert.match(promptText, /peanuts/);
  assert.equal(usdaRequest.food_name, "Lentil and rice bowl");
  assert.equal(usdaRequest.estimated_weight_g, 420);
  assert.equal(result.meals[0].nutritionSource, "AI estimate");
  assert.equal(result.meals[0].date, null);
  const routed = await browser.PlateOrchestrator.run("ask_plate_assistant", {
    puter, meals: [], goals: null, today: "2026-12-04", preferences: { dietType: "vegetarian" }, message: "Suggest a vegetarian dinner"
  });
  assert.match(routed, /^Lifestyle Agent · via Plate Orchestrator/);
});

const test = require("node:test");
const assert = require("node:assert/strict");
const health = require("../agents/health_agent/healthAgent");
const goals = require("../agents/health_agent/nutritionGoals");
const tracker = require("../agents/health_agent/nutritionTracker");

function meal(date, nutrients = {}) {
  return { date, name: "Saved meal", calories: 900, protein: 60, carbs: 100, fat: 25, fiber: 8, ...nutrients };
}

test("defaults appear when no user goals exist and saved goals override them", () => {
  assert.deepEqual(goals.normalizeGoals(null), { calories: 2000, protein: 120, carbs: 250, fat: 70, fiber: 28 });
  assert.deepEqual(goals.normalizeGoals({ calories: 1800, protein: 90, carbs: 200, fat: 60, fiber: 25 }), { calories: 1800, protein: 90, carbs: 200, fat: 60, fiber: 25 });
});

test("goal updates validate ranges and compute remaining progress", () => {
  const configured = goals.validateGoals({ calories: "1800", protein: "90", carbs: "200", fat: "60", fiber: "25" });
  assert.equal(configured.protein, 90);
  assert.throws(() => goals.validateGoals({ ...configured, fiber: 0 }), /fiber target/);
  assert.deepEqual(goals.progressFor({ calories: 500 }, configured).calories, { consumed: 500, target: 1800, remaining: 1300, percent: 28 });
});

test("daily and weekly totals use existing dated meal records", () => {
  const records = [meal("2026-12-02"), meal("2026-12-04", { calories: 600, protein: 30 })];
  const daily = tracker.dailySummary(records, "2026-12-04");
  const weekly = tracker.weeklySummary(records, "2026-12-04");
  assert.equal(daily.totals.calories, 600);
  assert.equal(daily.totals.protein, 30);
  assert.equal(weekly.daysWithMeals, 2);
  assert.equal(weekly.totals.calories, 1500);
  assert.equal(weekly.averagesPerLoggedDay.calories, 750);
});

test("missing historical nutrient values are marked unknown instead of fabricated as zero", () => {
  const daily = tracker.dailySummary([meal("2026-12-04", { fiber: undefined })], "2026-12-04");
  assert.equal(daily.totals.fiber, 0);
  assert.equal(daily.coverage.fiber.complete, false);
});

test("Health Agent reports deterministic goals, history limits, and real meal context", () => {
  const records = [meal("2026-12-02"), meal("2026-12-03"), meal("2026-12-04")];
  const snapshot = health.buildSnapshot(records, { calories: 1800, protein: 100, carbs: 200, fat: 60, fiber: 25 }, "2026-12-04");
  assert.equal(snapshot.daily.mealCount, 1);
  assert.equal(snapshot.progress.protein.percent, 60);
  assert.equal(snapshot.weekly.daysWithMeals, 3);
  assert.ok(snapshot.insights.some((item) => item.includes("last three logged days")));
  const context = JSON.parse(health.buildCoachContext(records, snapshot));
  assert.equal(context.todayTotals.calories, 900);
  assert.equal(context.dailyGoals.protein, 100);
  assert.equal(context.mealRecordsFromLastSevenDays.length, 3);
  assert.match(context.note, /Do not invent/);
});

test("no history is described as unavailable rather than a zero-intake trend", () => {
  const snapshot = health.buildSnapshot([], goals.DEFAULT_GOALS, "2026-12-04");
  assert.equal(snapshot.weekly.daysWithMeals, 0);
  assert.match(snapshot.weeklyDescription, /No meal history is available/);
  assert.deepEqual(snapshot.insights, ["Log a meal to get nutrition insights for today."]);
});

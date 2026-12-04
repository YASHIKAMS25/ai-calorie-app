(function (root) {
  const DEFAULT_GOALS = Object.freeze({ calories: 2000, protein: 120, carbs: 250, fat: 70, fiber: 28 });
  const LIMITS = Object.freeze({ calories: 10000, protein: 1000, carbs: 2000, fat: 1000, fiber: 500 });

  function normalizeGoals(saved) {
    const source = saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
    return Object.fromEntries(Object.keys(DEFAULT_GOALS).map((key) => {
      const amount = Number(source[key]);
      return [key, Number.isFinite(amount) && amount > 0 && amount <= LIMITS[key] ? amount : DEFAULT_GOALS[key]];
    }));
  }

  function validateGoals(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Enter a daily target for each nutrition goal.");
    const goals = {};
    for (const key of Object.keys(DEFAULT_GOALS)) {
      const raw = input[key];
      const amount = raw === "" || raw === null || raw === undefined ? NaN : Number(raw);
      if (!Number.isFinite(amount) || amount <= 0 || amount > LIMITS[key]) throw new Error(`Enter a ${key} target greater than 0 and within the allowed range.`);
      goals[key] = Math.round(amount * 10) / 10;
    }
    return goals;
  }

  function progressFor(totals, goals) {
    return Object.fromEntries(Object.keys(DEFAULT_GOALS).map((key) => {
      const consumed = Number(totals?.[key]) || 0;
      const target = Number(goals?.[key]) || DEFAULT_GOALS[key];
      return [key, { consumed, target, remaining: Math.max(0, target - consumed), percent: Math.round(consumed / target * 100) }];
    }));
  }

  const api = { DEFAULT_GOALS, normalizeGoals, validateGoals, progressFor };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.PlateNutritionGoals = api;
})(globalThis);

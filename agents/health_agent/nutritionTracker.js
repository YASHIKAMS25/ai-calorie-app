(function (root) {
  const NUTRIENTS = ["calories", "protein", "carbs", "fat", "fiber"];

  function dateKey(date = new Date()) {
    const year = date.getFullYear();
    return `${year}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function shiftDateKey(key, offset) {
    const [year, month, day] = key.split("-").map(Number);
    const date = new Date(year, month - 1, day, 12);
    date.setDate(date.getDate() + offset);
    return dateKey(date);
  }

  function summarizeMeals(meals) {
    const totals = Object.fromEntries(NUTRIENTS.map((key) => [key, 0]));
    const knownCounts = Object.fromEntries(NUTRIENTS.map((key) => [key, 0]));
    for (const meal of meals) {
      for (const key of NUTRIENTS) {
        const value = meal?.[key];
        if (value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value))) {
          totals[key] += Number(value);
          knownCounts[key] += 1;
        }
      }
    }
    const coverage = Object.fromEntries(NUTRIENTS.map((key) => [key, { known: knownCounts[key], total: meals.length, complete: knownCounts[key] === meals.length }]));
    return { totals, coverage, mealCount: meals.length };
  }

  function dailySummary(meals, day = dateKey()) {
    return { date: day, ...summarizeMeals(meals.filter((meal) => meal.date === day)) };
  }

  function weeklySummary(meals, today = dateKey()) {
    const start = shiftDateKey(today, -6);
    const windowMeals = meals.filter((meal) => typeof meal.date === "string" && meal.date >= start && meal.date <= today);
    const dates = Array.from(new Set(windowMeals.map((meal) => meal.date))).sort();
    const summary = summarizeMeals(windowMeals);
    return {
      startDate: start, endDate: today, periodDays: 7, daysWithMeals: dates.length, mealCount: summary.mealCount,
      totals: summary.totals, coverage: summary.coverage,
      averagesPerLoggedDay: Object.fromEntries(NUTRIENTS.map((key) => [key, dates.length ? summary.totals[key] / dates.length : null])),
      loggedDays: dates.map((date) => ({ date, ...summarizeMeals(windowMeals.filter((meal) => meal.date === date)) }))
    };
  }

  const api = { NUTRIENTS, dateKey, shiftDateKey, summarizeMeals, dailySummary, weeklySummary };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.PlateNutritionTracker = api;
})(globalThis);

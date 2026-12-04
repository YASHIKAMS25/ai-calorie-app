(function (root) {
  const isNode = typeof module !== "undefined" && module.exports;
  const goalsApi = isNode ? require("./nutritionGoals") : root.PlateNutritionGoals;
  const tracker = isNode ? require("./nutritionTracker") : root.PlateNutritionTracker;
  const insightsApi = isNode ? require("./nutritionInsights") : root.PlateNutritionInsights;

  function buildSnapshot(meals, goals, today = tracker.dateKey()) {
    const safeGoals = goalsApi.normalizeGoals(goals);
    const daily = tracker.dailySummary(meals, today);
    const weekly = tracker.weeklySummary(meals, today);
    return {
      date: today, goals: safeGoals, daily, progress: goalsApi.progressFor(daily.totals, safeGoals), weekly,
      insights: insightsApi.generateInsights(daily, weekly, safeGoals), weeklyDescription: insightsApi.weeklyDescription(weekly)
    };
  }

  function buildCoachContext(meals, snapshot) {
    const rangeMeals = meals.filter((meal) => meal.date >= snapshot.weekly.startDate && meal.date <= snapshot.date);
    const records = rangeMeals.slice().sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0)).slice(-40).map((meal) => ({
      date: meal.date, name: meal.name, calories: meal.calories ?? null, protein: meal.protein ?? null,
      carbs: meal.carbs ?? null, fat: meal.fat ?? null, fiber: meal.fiber ?? null,
      source: meal.nutritionSource || (meal.fdcId && meal.matchedFoodName ? "USDA FoodData Central" : "source not recorded")
    }));
    return JSON.stringify({
      today: snapshot.date,
      todayTotals: snapshot.daily.totals,
      todayNutrientCoverage: snapshot.daily.coverage,
      dailyGoals: snapshot.goals,
      remainingAgainstGoals: Object.fromEntries(Object.entries(snapshot.progress).map(([key, value]) => [key, value.remaining])),
      progressPercent: Object.fromEntries(Object.entries(snapshot.progress).map(([key, value]) => [key, value.percent])),
      lastSevenDays: {
        start: snapshot.weekly.startDate, end: snapshot.weekly.endDate, daysWithMealRecords: snapshot.weekly.daysWithMeals,
        totals: snapshot.weekly.totals, averagesPerLoggedDay: snapshot.weekly.averagesPerLoggedDay,
        nutrientCoverage: snapshot.weekly.coverage
      },
      mealRecordsFromLastSevenDays: records,
      note: "These totals and records come from the signed-in user's saved meals. Null means a saved record does not contain that nutrient. Unlogged days are unknown, not zero. Do not invent records, amounts, goals, or missing history. Nutrition values are estimates, not medical advice."
    });
  }

  const api = { buildSnapshot, buildCoachContext, DEFAULT_GOALS: goalsApi.DEFAULT_GOALS, normalizeGoals: goalsApi.normalizeGoals, validateGoals: goalsApi.validateGoals };
  if (isNode) module.exports = api;
  root.PlateHealthAgent = api;
})(globalThis);

(function (root) {
  const tracker = typeof module !== "undefined" && module.exports ? require("../health_agent/nutritionTracker") : root.PlateNutritionTracker;

  function analyze(meals, goals, today = tracker.dateKey()) {
    const safeMeals = Array.isArray(meals) ? meals : [];
    const start = tracker.shiftDateKey(today, -29);
    const history = safeMeals.filter((meal) => typeof meal?.date === "string" && meal.date >= start && meal.date <= today);
    const loggedDates = [...new Set(history.map((meal) => meal.date))].sort();
    if (loggedDates.length < 3) {
      return { available: false, loggedDays: loggedDates.length, insights: ["Log meals on at least three different days to unlock lifestyle patterns. Logged days are not a complete record of everything you eat."] };
    }

    const insights = [];
    const targetProtein = Number(goals?.protein);
    const targetFiber = Number(goals?.fiber);
    const dailyTotals = loggedDates.map((date) => {
      const dayMeals = history.filter((meal) => meal.date === date);
      const isKnown = (value) => value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));
      const knownProtein = dayMeals.every((meal) => isKnown(meal.protein));
      const knownFiber = dayMeals.every((meal) => isKnown(meal.fiber));
      const protein = dayMeals.reduce((sum, meal) => sum + (Number(meal.protein) || 0), 0);
      const fiber = dayMeals.reduce((sum, meal) => sum + (Number(meal.fiber) || 0), 0);
      return { date, dayMeals, knownProtein, knownFiber, protein, fiber };
    });

    const recentLoggedDays = dailyTotals.slice(-7);
    const breakfastDays = recentLoggedDays.filter((day) => day.dayMeals.some((meal) => String(meal.mealType || "").toLowerCase() === "breakfast")).length;
    if (recentLoggedDays.length >= 5 && breakfastDays <= recentLoggedDays.length / 2) {
      insights.push("Breakfast appears in fewer than half of your recently logged days. If breakfast matters to your routine, try logging it when you have it.");
    }

    if (Number.isFinite(targetProtein)) {
      const below = dailyTotals.filter((day) => day.knownProtein && day.protein < targetProtein).length;
      const observed = dailyTotals.filter((day) => day.knownProtein).length;
      if (below >= 3 && observed >= 3) insights.push(`Protein in your saved meals was below your configured target on ${below} of ${observed} logged days. A protein source at a meal may help you work toward that target.`);
    }
    if (Number.isFinite(targetFiber)) {
      const below = dailyTotals.filter((day) => day.knownFiber && day.fiber < targetFiber).length;
      const observed = dailyTotals.filter((day) => day.knownFiber).length;
      if (below >= 3 && observed >= 3) insights.push(`Fiber in your saved meals was below your configured target on ${below} of ${observed} logged days. You could explore adding a fiber-containing food you enjoy.`);
    }

    const names = history.map((meal) => String(meal.name || "").trim().toLowerCase()).filter(Boolean);
    const uniqueNames = new Set(names);
    if (names.length >= 6 && uniqueNames.size <= Math.ceil(names.length / 3)) {
      insights.push(`Your ${names.length} saved meals include ${uniqueNames.size} distinct meal names. If you'd like more variety, the Lifestyle Agent can suggest alternatives.`);
    }
    if (!insights.length) insights.push("No repeated pattern stands out in the available meal records. Keep logging meals if you want a fuller picture.");
    return { available: true, loggedDays: loggedDates.length, insights };
  }

  const api = { analyze };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.PlateLifestyleInsights = api;
})(globalThis);

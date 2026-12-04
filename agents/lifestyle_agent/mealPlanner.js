(function (root) {
  const isNode = typeof module !== "undefined" && module.exports;
  const recommendations = isNode ? require("./mealRecommendations") : root.PlateMealRecommendations;
  const tracker = isNode ? require("../health_agent/nutritionTracker") : root.PlateNutritionTracker;

  function parsePlan(responseText, preferences, mode = "daily", startDate) {
    if (!recommendations) throw new Error("Lifestyle meal validation is unavailable.");
    const maxMeals = mode === "weekly" ? 28 : 4;
    const meals = recommendations.parseAndValidate(responseText, preferences, maxMeals);
    const dates = new Set(meals.map((meal) => meal.date).filter(Boolean));
    const types = new Set(meals.map((meal) => meal.mealType));
    if (mode === "daily" && types.size < 3) throw new Error("The daily plan was incomplete. Please request another plan.");
    if (mode === "weekly") {
      if (meals.length < 20 || dates.size < 7) throw new Error("The weekly plan was incomplete. Please request another plan.");
      if (startDate) {
        const expected = new Set(Array.from({ length: 7 }, (_, index) => tracker.shiftDateKey(startDate, index)));
        if ([...dates].some((date) => !expected.has(date)) || [...expected].some((date) => !dates.has(date))) {
          throw new Error("The weekly plan returned dates outside the requested week. Please request another plan.");
        }
      }
    }
    return meals;
  }

  const api = { parsePlan };
  if (isNode) module.exports = api;
  root.PlateMealPlanner = api;
})(globalThis);

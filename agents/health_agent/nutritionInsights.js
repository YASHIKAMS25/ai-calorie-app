(function (root) {
  const TRACKED = ["calories", "protein", "carbs", "fat", "fiber"];
  const tracker = typeof module !== "undefined" && module.exports ? require("./nutritionTracker") : root.PlateNutritionTracker;

  function generateInsights(daily, weekly, goals) {
    if (!daily.mealCount) return ["Log a meal to get nutrition insights for today."];
    const insights = [];
    if (TRACKED.some((key) => !daily.coverage[key].complete)) insights.push("Some saved meals are missing nutrition values, so one or more totals may be undercounted.");
    const progress = Object.fromEntries(TRACKED.map((key) => [key, Number(daily.totals[key]) / Number(goals[key])]));
    if (daily.coverage.calories.complete) {
      if (progress.calories >= 0.9 && progress.calories <= 1.1) insights.push("Your calories are close to your daily target.");
      else insights.push(`You've logged ${Math.round(progress.calories * 100)}% of your daily calorie target.`);
    }
    if (daily.coverage.protein.complete) {
      insights.push(progress.protein < 1
        ? `You've consumed ${Math.round(progress.protein * 100)}% of your protein target.`
        : "You've reached your protein target for today.");
    }
    if (daily.coverage.fiber.complete && progress.fiber < 1) insights.push("Your logged fiber is below your daily target so far.");
    if (daily.coverage.carbs.complete && daily.coverage.fat.complete) {
      const higher = progress.carbs > 1.5 && progress.fat < 0.5 ? "Carbohydrate" : progress.fat > 1.5 && progress.carbs < 0.5 ? "Fat" : null;
      if (higher) insights.push(`${higher} progress is well ahead of the other macro relative to your targets.`);
    }

    const lastThree = weekly.loggedDays.filter((day) => day.date >= weekly.startDate).slice(-3);
    const expectedDays = [2, 1, 0].map((offset) => tracker.shiftDateKey(weekly.endDate, -offset));
    const consecutive = lastThree.length === 3 && lastThree.every((day, index) => day.date === expectedDays[index]);
    if (consecutive) {
      for (const key of TRACKED) {
        if (lastThree.every((day) => day.coverage[key].complete && day.totals[key] < goals[key] * 0.8)) {
          const label = key === "calories" ? "calorie" : key === "carbs" ? "carbohydrate" : key;
          insights.push(`${label[0].toUpperCase()}${label.slice(1)} intake was below 80% of target on each of the last three logged days.`);
          break;
        }
      }
    }
    if (weekly.daysWithMeals >= 2 && weekly.coverage.calories.complete) {
      insights.push(`Across the last 7 days, you averaged ${Math.round(weekly.averagesPerLoggedDay.calories)} kcal per day with meals logged (${weekly.daysWithMeals} logged days).`);
    }
    return insights.length ? insights : ["Your logged nutrition is on track with the information available today."];
  }

  function weeklyDescription(weekly) {
    if (!weekly.daysWithMeals) return "No meal history is available for the last 7 days yet.";
    if (!weekly.coverage.calories.complete) return `Meal records are available for ${weekly.daysWithMeals} of the last 7 days; some records are missing calories.`;
    return `Last 7 days: ${Math.round(weekly.totals.calories)} kcal across ${weekly.daysWithMeals} logged ${weekly.daysWithMeals === 1 ? "day" : "days"}. Average: ${Math.round(weekly.averagesPerLoggedDay.calories)} kcal per logged day.`;
  }

  const api = { generateInsights, weeklyDescription };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.PlateNutritionInsights = api;
})(globalThis);

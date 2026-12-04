# Plate Meal Recommendations

Meal Recommendations are a predefined workflow dispatched by `PlateOrchestrator`. The workflow uses Health Tracking's deterministic nutrition snapshot and saved meal records as context for AI-generated meal ideas, daily or weekly plans, substitutions, and lightweight historical observations. It does not autonomously select tools or coordinate other workflows.

## Modules

- `lifestyleAgent.js` builds structured context, calls Puter AI in the signed-in browser session, validates output, applies existing keyword-based assistant routing, and checks each suggested meal against the server-side USDA endpoint when available.
- `mealRecommendations.js` parses structured meal results, validates serving estimates and nutrient fields, and rejects direct conflicts with declared allergies, restrictions, dislikes, or vegetarian preferences.
- `mealPlanner.js` validates daily and seven-day plan coverage.
- `foodAlternatives.js` validates substitution responses.
- `lifestyleInsights.js` derives practical observations from dated saved meals; insufficient history is identified explicitly.
- `userPreferences.js` normalizes and stores diet preference, allergies, dislikes, cuisines, restrictions, and planning notes under the Puter account key `plate.lifestyle.preferences.v1`.

All AI-generated nutrition remains labeled as an estimate. If USDA returns a complete, reliable match, the result shows the USDA source and portion adjustment. Suggestions are never written to the meal log; only the existing explicit meal-photo save flow records consumed food.

Lifestyle AI tasks require a signed-in Puter browser session. Deterministic insight analysis can also run in Node for tests.

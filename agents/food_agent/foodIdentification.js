(function (root) {
const { validatePortionWeight } = typeof module !== "undefined" && module.exports
  ? require("./portionEstimation")
  : root.PlatePortionEstimation;

function validateFoodIdentification(data) {
  const foodName = typeof data?.food_name === "string" ? data.food_name.trim() : "";
  if (!foodName) throw new Error("The AI could not identify this meal. Try a clearer photo.");
  const foodType = ["single_ingredient", "mixed_dish"].includes(data.food_type) ? data.food_type : "";
  if (!foodType) throw new Error("The AI returned an invalid food type. Please try again.");
  const confidence = Number(data.confidence);
  if (!Number.isFinite(confidence) || confidence < 0 || confidence > 1) throw new Error("The AI returned an invalid confidence value. Please try again.");
  const fallback = data.fallback_nutrition || {};
  const fallbackNutrition = {};
  for (const nutrient of ["calories", "protein", "carbs", "fat", "fiber"]) {
    const amount = Number(fallback[nutrient]);
    if (!Number.isFinite(amount) || amount < 0) throw new Error(`The AI returned an invalid fallback ${nutrient} estimate. Please try again.`);
    fallbackNutrition[nutrient] = Math.round(amount * 10) / 10;
  }
  const ingredients = Array.isArray(data.ingredients) ? data.ingredients.filter((item) => typeof item === "string").slice(0, 20) : [];
  return {
    food_name: foodName.slice(0, 120), search_query: String(data.search_query || foodName).trim().slice(0, 120),
    category: String(data.category || "").slice(0, 80), preparation: String(data.preparation || "unknown").slice(0, 80),
    ingredients, estimated_weight_g: validatePortionWeight(data.estimated_weight_g), food_type: foodType,
    confidence, fallback_nutrition: fallbackNutrition
  };
}

function parseFoodIdentification(text) {
  const cleaned = String(text || "").replace(/```(?:json)?/gi, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("Could not read food details from the AI response. Please try again.");
  let data;
  try { data = JSON.parse(cleaned.slice(start, end + 1)); }
  catch { throw new Error("The AI response wasn't valid food data. Please try again."); }
  return validateFoodIdentification(data);
}

const api = { validateFoodIdentification, parseFoodIdentification };
if (typeof module !== "undefined" && module.exports) module.exports = api;
root.PlateFoodIdentification = api;
})(globalThis);

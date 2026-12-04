(function (root) {
  const NUTRIENTS = ["calories", "protein", "carbs", "fat", "fiber"];
  const ALLERGENS = {
    milk: ["milk", "dairy", "cheese", "butter", "cream", "yogurt", "whey", "casein"],
    dairy: ["milk", "dairy", "cheese", "butter", "cream", "yogurt", "whey", "casein"],
    peanut: ["peanut", "peanuts", "groundnut"], peanuts: ["peanut", "peanuts", "groundnut"],
    "tree nuts": ["almond", "cashew", "walnut", "pistachio", "hazelnut", "pecan", "macadamia", "brazil nut"],
    nuts: ["peanut", "peanuts", "almond", "cashew", "walnut", "pistachio", "hazelnut", "pecan", "macadamia", "brazil nut"],
    egg: ["egg", "eggs", "mayonnaise"], eggs: ["egg", "eggs", "mayonnaise"],
    soy: ["soy", "soya", "tofu", "edamame", "tempeh"],
    wheat: ["wheat", "flour", "breadcrumb", "breadcrumbs", "seitan"],
    gluten: ["wheat", "barley", "rye", "seitan", "breadcrumbs"],
    fish: ["fish", "salmon", "tuna", "cod", "anchovy", "sardine"],
    shellfish: ["shellfish", "shrimp", "prawn", "crab", "lobster", "clam", "oyster", "mussel"],
    sesame: ["sesame", "tahini"]
  };
  const ANIMAL_FOODS = /\b(chicken|turkey|beef|pork|lamb|bacon|ham|sausage|fish|salmon|tuna|shrimp|prawn|crab|lobster|anchovy|gelatin)\b/i;

  function parseJson(text) {
    const source = String(text ?? "").trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    try { return JSON.parse(source); } catch { throw new Error("The Lifestyle Agent returned an invalid structured response. Please try again."); }
  }

  function forbiddenTerms(preferences) {
    const prefs = root.PlateLifestylePreferences?.normalizePreferences(preferences) || preferences || {};
    const terms = [...(prefs.allergies || []), ...(prefs.restrictions || []), ...(prefs.dislikes || [])];
    const expanded = new Set();
    for (const raw of terms) {
      const term = String(raw).trim().toLowerCase().replace(/[-_]/g, " ");
      if (!term) continue;
      expanded.add(term);
      for (const [key, aliases] of Object.entries(ALLERGENS)) {
        if (term === key || term.includes(key) || aliases.some((alias) => term.includes(alias))) aliases.forEach((alias) => expanded.add(alias));
      }
    }
    if (prefs.dietType === "vegan") ["milk", "dairy", "cheese", "butter", "cream", "yogurt", "whey", "casein", "egg", "eggs", "honey", "gelatin"].forEach((item) => expanded.add(item));
    return [...expanded];
  }

  function validateMeal(meal, preferences) {
    if (!meal || typeof meal !== "object" || Array.isArray(meal)) throw new Error("A meal suggestion was missing required details.");
    const name = String(meal.name ?? "").trim().slice(0, 120);
    const foods = Array.isArray(meal.foods) ? meal.foods.map((item) => String(item ?? "").trim().slice(0, 100)).filter(Boolean).slice(0, 12) : [];
    const portions = Array.isArray(meal.portions) ? meal.portions.map((item) => String(item ?? "").trim().slice(0, 100)).filter(Boolean).slice(0, 12) : [];
    const explanation = String(meal.explanation ?? "").trim().slice(0, 360);
    if (!name || !foods.length || !portions.length || !explanation) throw new Error("A meal suggestion was incomplete. Please try again.");
    const text = `${name} ${foods.join(" ")} ${portions.join(" ")}`.toLowerCase();
    const term = forbiddenTerms(preferences).find((item) => {
      const escaped = item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`(^|[^a-z])${escaped}([^a-z]|$)`, "i").test(text);
    });
    if (term) throw new Error("The Lifestyle Agent suggested an item that may conflict with a saved allergy, restriction, or dislike. No suggestion was shown; please try again.");
    const prefs = root.PlateLifestylePreferences?.normalizePreferences(preferences) || preferences || {};
    if (["vegetarian", "vegan"].includes(prefs.dietType) && ANIMAL_FOODS.test(`${name} ${foods.join(" ")}`)) {
      throw new Error("The Lifestyle Agent returned a suggestion that may not fit your vegetarian preference. No suggestion was shown; please try again.");
    }
    const source = meal.nutrition && typeof meal.nutrition === "object" ? meal.nutrition : {};
    const nutrition = {};
    for (const key of NUTRIENTS) {
      const value = Number(source[key]);
      const limit = key === "calories" ? 3000 : key === "fiber" ? 150 : 500;
      if (!Number.isFinite(value) || value < 0 || value > limit) throw new Error("The Lifestyle Agent returned invalid nutrition values. No suggestion was shown; please try again.");
      nutrition[key] = Math.round(value * 10) / 10;
    }
    const estimatedWeightG = Number(meal.estimatedWeightG);
    if (!Number.isFinite(estimatedWeightG) || estimatedWeightG < 1 || estimatedWeightG > 5000) throw new Error("The Lifestyle Agent returned an invalid portion weight. Please try again.");
    const mealType = ["Breakfast", "Lunch", "Dinner", "Snack"].find((type) => type.toLowerCase() === String(meal.mealType ?? "").toLowerCase()) || "Meal";
    return {
      name, foods, portions, explanation, mealType, estimatedWeightG: Math.round(estimatedWeightG),
      date: typeof meal.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(meal.date) ? meal.date : null,
      nutrition, nutritionSource: "AI estimate"
    };
  }

  function parseAndValidate(responseText, preferences, maxMeals = 5) {
    const parsed = typeof responseText === "string" ? parseJson(responseText) : responseText;
    if (!parsed || !Array.isArray(parsed.meals)) throw new Error("The Lifestyle Agent response did not include a meal list. Please try again.");
    if (!parsed.meals.length || parsed.meals.length > maxMeals) throw new Error("The Lifestyle Agent returned an unexpected number of suggestions. Please try again.");
    return parsed.meals.map((meal) => validateMeal(meal, preferences));
  }

  const api = { parseJson, forbiddenTerms, validateMeal, parseAndValidate };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.PlateMealRecommendations = api;
})(globalThis);

const FDC_BASE = "https://api.nal.usda.gov/fdc/v1";
const ALLOWED_TYPES = ["Foundation", "SR Legacy", "Survey (FNDDS)"];
const NUTRIENTS = {
  calories: { id: 1008, unit: "kcal" },
  protein: { id: 1003, unit: "g" },
  carbs: { id: 1005, unit: "g" },
  fat: { id: 1004, unit: "g" },
  fiber: { id: 1079, unit: "g" }
};

function words(value) {
  return String(value || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter(Boolean)
    .map((word) => word.length > 4 && word.endsWith("s") ? word.slice(0, -1) : word);
}

function matchScore(query, food, preparation = "") {
  const wanted = words(query);
  const title = words(food.description);
  if (!wanted.length || !title.length) return 0;
  const matches = wanted.filter((word) => title.some((candidate) => candidate === word || candidate.startsWith(word) || word.startsWith(candidate)));
  let score = matches.length / wanted.length;
  const desc = String(food.description || "").toLowerCase();
  const prep = String(preparation || "").toLowerCase();
  const prepWords = words(prep);
  if (prepWords.length) {
    if (prepWords.some((word) => desc.includes(word))) score += 0.16;
    const opposites = [["raw", ["cooked", "boiled", "fried", "baked", "roasted", "grilled"]], ["boiled", ["fried", "baked", "roasted", "grilled", "raw"]], ["baked", ["fried", "boiled", "raw"]], ["fried", ["baked", "boiled", "raw"]], ["grilled", ["fried", "boiled", "raw"]]];
    if (opposites.some(([asked, others]) => prep.includes(asked) && others.some((other) => desc.includes(other)))) score -= 0.24;
  }
  if (String(food.dataType || "").toLowerCase().includes("branded")) score -= 0.3;
  return Math.max(0, Math.min(1, score));
}

function rankFoods(query, preparation, foods = []) {
  return foods.filter((food) => ALLOWED_TYPES.includes(food.dataType))
    .map((food) => ({ food, score: matchScore(query, food, preparation) }))
    .sort((a, b) => b.score - a.score);
}

function extractNutrients(record) {
  const values = {};
  for (const [key, definition] of Object.entries(NUTRIENTS)) {
    const nutrient = (record.foodNutrients || []).find((item) => Number(item.nutrient?.id ?? item.nutrientId) === definition.id);
    const amount = nutrient?.amount ?? nutrient?.value;
    values[key] = Number.isFinite(Number(amount)) && amount !== null && amount !== undefined
      ? { amount: Number(amount), unit: nutrient?.nutrient?.unitName || nutrient?.unitName || "" }
      : null;
  }
  return values;
}

function calculatePortion(nutrientsPer100g, weightG) {
  if (!Number.isFinite(weightG) || weightG <= 0) throw new Error("A valid portion weight is required.");
  const factor = weightG / 100;
  return Object.fromEntries(Object.entries(nutrientsPer100g).map(([key, nutrient]) => [
    key, nutrient ? Math.round(nutrient.amount * factor * 10) / 10 : null
  ]));
}

async function fdcRequest(path, apiKey, fetchImpl) {
  const separator = path.includes("?") ? "&" : "?";
  const response = await fetchImpl(`${FDC_BASE}${path}${separator}api_key=${encodeURIComponent(apiKey)}`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`USDA FoodData Central request failed (${response.status}).`);
  return response.json();
}

async function lookupFood(input, { apiKey = process.env.USDA_API_KEY, fetchImpl = fetch } = {}) {
  if (!apiKey) throw new Error("USDA_API_KEY is not configured on the server.");
  const query = String(input.search_query || input.food_name || "").trim().slice(0, 120);
  if (!query) throw new Error("A food search term is required.");
  const searchResponse = await fetchImpl(`${FDC_BASE}/foods/search?api_key=${encodeURIComponent(apiKey)}`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, dataType: ALLOWED_TYPES, pageSize: 25 }), signal: AbortSignal.timeout(10000)
  });
  if (!searchResponse.ok) throw new Error(`USDA FoodData Central search failed (${searchResponse.status}).`);
  const result = await searchResponse.json();
  const ranked = rankFoods(query, input.preparation, result.foods || []);
  const candidates = ranked.slice(0, 5).map(({ food, score }) => ({ fdcId: food.fdcId, description: food.description, dataType: food.dataType, score: Math.round(score * 100) / 100 }));
  const best = ranked[0];
  const second = ranked[1];
  if (!best || best.score < 0.72 || (second && best.score - second.score < 0.1)) {
    return { matched: false, reason: best ? "ambiguous_match" : "no_match", candidates };
  }
  const record = await fdcRequest(`/food/${encodeURIComponent(best.food.fdcId)}`, apiKey, fetchImpl);
  const basis = String(record.dataType || best.food.dataType || "");
  if (!ALLOWED_TYPES.includes(basis)) return { matched: false, reason: "unsupported_nutrient_basis", candidates };
  const nutrientsPer100g = extractNutrients(record);
  const missingNutrients = Object.entries(nutrientsPer100g).filter(([, item]) => !item).map(([key]) => key);
  if (missingNutrients.length) return { matched: false, reason: "missing_nutrients", missingNutrients, candidates };
  const invalidUnits = Object.entries(nutrientsPer100g).filter(([key, item]) => item && (key === "calories" ? !["kcal", "kcal"].includes(item.unit.toLowerCase()) : item.unit.toLowerCase() !== "g"));
  if (invalidUnits.length) return { matched: false, reason: "unsupported_nutrient_units", candidates };
  const weight = Number(input.estimated_weight_g);
  if (!Number.isFinite(weight) || weight <= 0 || weight > 5000) throw new Error("The AI returned an invalid portion estimate.");
  return {
    matched: true, source: "USDA FoodData Central", fdcId: record.fdcId, matchedFoodName: record.description || best.food.description,
    dataType: basis, basis: "per_100g", estimatedWeightG: weight,
    nutrients: calculatePortion(nutrientsPer100g, weight), candidates
  };
}

module.exports = { ALLOWED_TYPES, NUTRIENTS, matchScore, rankFoods, extractNutrients, calculatePortion, lookupFood };

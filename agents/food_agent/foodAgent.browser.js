(function () {
  const prompt = `Identify the food in this photo and estimate the visible serving weight in grams. Return only valid JSON with this shape: {"food_name":"short identified food name","search_query":"USDA search phrase including preparation when relevant","category":"food category","preparation":"raw, boiled, fried, baked, grilled, roasted, or unknown","ingredients":["visible ingredient"],"estimated_weight_g":250,"food_type":"single_ingredient or mixed_dish","confidence":0.8,"fallback_nutrition":{"calories":0,"protein":0,"carbs":0,"fat":0,"fiber":0}}. Include a plausible AI nutrition fallback for the whole visible portion; calories are kcal and all nutrients are grams. For mixed dishes use a descriptive dish name and classify as mixed_dish. Do not claim certainty or say the fallback values came from USDA.`;

  function responseText(response) {
    const content = response?.message?.content;
    if (typeof content === "string") return content;
    if (Array.isArray(content)) return content.map((part) => part?.text || "").join("\n");
    throw new Error("The AI returned an empty response.");
  }

  async function analyzePhoto(puterClient, file) {
    const response = await puterClient.ai.chat(prompt, file, false, { model: "gpt-5.4-nano" });
    const identification = globalThis.PlateFoodIdentification.parseFoodIdentification(responseText(response));
    const nutrition = { ...identification.fallback_nutrition };
    let source = "AI estimate";
    let matchedFoodName = null;
    let fdcId = null;
    let candidates = [];
    let fallbackReason = "usda_unavailable";
    try {
      const lookupResponse = await fetch("/api/usda/nutrition", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(identification), signal: AbortSignal.timeout(12000)
      });
      const lookup = await lookupResponse.json();
      if (!lookupResponse.ok) throw new Error(lookup.error || "USDA lookup failed.");
      candidates = lookup.candidates || [];
      if (lookup.identification?.estimatedWeightG) identification.estimated_weight_g = lookup.identification.estimatedWeightG;
      const usdaNutrients = lookup.nutrients || {};
      const hasCompleteUsdaValues = ["calories", "protein", "carbs", "fat", "fiber"].every((key) =>
        usdaNutrients[key] !== null && usdaNutrients[key] !== undefined && usdaNutrients[key] !== "" &&
        Number.isFinite(Number(usdaNutrients[key])) && Number(usdaNutrients[key]) >= 0
      );
      if (lookup.matched === true && lookup.source === "USDA FoodData Central" && hasCompleteUsdaValues) {
        Object.assign(nutrition, lookup.nutrients);
        source = "USDA FoodData Central";
        matchedFoodName = lookup.matchedFoodName;
        fdcId = lookup.fdcId;
        fallbackReason = null;
      } else {
        fallbackReason = lookup.reason || (lookup.matched ? "incomplete_usda_response" : fallbackReason);
      }
    } catch (error) {
      console.warn("USDA lookup unavailable; using the labelled AI estimate.", error.message);
    }
    return {
      ...identification, ...nutrition, name: identification.food_name, source, matchedFoodName, fdcId, candidates, fallbackReason
    };
  }

  globalThis.PlateFoodAgent = { analyzePhoto, responseText };
})();

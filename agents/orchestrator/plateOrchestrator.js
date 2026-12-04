(function (root) {
  const isNode = typeof module !== "undefined" && module.exports;
  const foodAgent = isNode ? require("../food_agent/foodAgent") : root.PlateFoodAgent;
  const healthAgent = isNode ? require("../health_agent/healthAgent") : root.PlateHealthAgent;
  const lifestyleAgent = isNode ? require("../lifestyle_agent/lifestyleAgent") : root.PlateLifestyleAgent;

  function run(workflow, input = {}) {
    switch (workflow) {
      case "analyze_food_photo":
        if (isNode || !foodAgent?.analyzePhoto) throw new Error("Photo analysis is only available in Plate's browser session.");
        return foodAgent.analyzePhoto(input.puter, input.file);
      case "recheck_saved_meal":
        if (isNode) throw new Error("Saved meal rechecks require the user's browser session.");
        return (async () => {
          const meal = input.meal || {};
          const foodData = {
            food_name: meal.name,
            search_query: meal.searchQuery || meal.name,
            category: meal.category || "",
            preparation: meal.preparation || "unknown",
            ingredients: Array.isArray(meal.ingredients) ? meal.ingredients : [],
            estimated_weight_g: meal.estimatedWeightG,
            food_type: ["single_ingredient", "mixed_dish"].includes(meal.foodType) ? meal.foodType : "mixed_dish",
            confidence: Number.isFinite(Number(meal.confidence)) ? Number(meal.confidence) : 0.5,
            fallback_nutrition: Object.fromEntries(["calories", "protein", "carbs", "fat", "fiber"].map((key) => [key, Number(meal[key]) || 0]))
          };
          const response = await fetch("/api/usda/nutrition", {
            method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(foodData), signal: AbortSignal.timeout(12000)
          });
          const result = await response.json();
          if (!response.ok) throw new Error(result.error || "USDA recheck failed.");
          const complete = ["calories", "protein", "carbs", "fat", "fiber"].every((key) => result.nutrients?.[key] !== null && result.nutrients?.[key] !== undefined && Number.isFinite(Number(result.nutrients[key])));
          if (result.matched !== true || result.source !== "USDA FoodData Central" || !complete) {
            return { matched: false, reason: result.reason || (result.matched ? "incomplete_usda_response" : "no_match"), candidates: result.candidates || [] };
          }
          return {
            matched: true, source: result.source, fdcId: result.fdcId, matchedFoodName: result.matchedFoodName,
            estimatedWeightG: result.identification.estimatedWeightG, nutrients: result.nutrients
          };
        })();
      case "analyze_food_data":
        if (!isNode || !foodAgent?.analyzeFood) throw new Error("USDA food analysis is only available on the Plate server.");
        return foodAgent.analyzeFood(input.foodData, input.options);
      case "build_health_snapshot":
        return healthAgent.buildSnapshot(input.meals || [], input.goals, input.today);
      case "lifestyle_recommend":
        return lifestyleAgent.run("recommend", input);
      case "lifestyle_plan":
        return lifestyleAgent.run("plan", input);
      case "lifestyle_alternatives":
        return lifestyleAgent.run("alternatives", input);
      case "lifestyle_insights":
        return lifestyleAgent.run("insights", input);
      case "lifestyle_get_preferences":
        return lifestyleAgent.run("get_preferences", input);
      case "lifestyle_save_preferences":
        return lifestyleAgent.run("save_preferences", input);
      case "ask_lifestyle_agent":
        return lifestyleAgent.respond(input);
      case "ask_plate_assistant":
        if (lifestyleAgent.shouldRoute(input.message)) {
          return lifestyleAgent.respond(input).then((answer) => `Lifestyle Agent · via Plate Orchestrator\n${answer}`);
        }
        return Promise.resolve(run("ask_health_agent", input)).then((answer) => `Health Agent · via Plate Orchestrator\n${answer}`);
      case "default_nutrition_goals":
        return { ...healthAgent.DEFAULT_GOALS };
      case "normalize_nutrition_goals":
        return healthAgent.normalizeGoals(input.goals);
      case "validate_nutrition_goals":
        return healthAgent.validateGoals(input.goals);
      case "ask_health_agent": {
        if (isNode) throw new Error("Health Agent chat requires the user's Puter browser session.");
        return (async () => {
          const meals = input.meals || [];
          const snapshot = healthAgent.buildSnapshot(meals, input.goals, input.today);
          const context = healthAgent.buildCoachContext(meals, snapshot);
          const system = `You are Plate's Health Agent: a friendly, concise nutrition companion. Explain the deterministic summary below in supportive, practical language. Answer questions about today, targets, gaps, and the last seven days using only the supplied meal records, totals, goals, and coverage. Do not invent or infer unlogged meals or missing nutrient amounts. If history or a nutrient value is missing, say so. Do not diagnose nutrient deficiencies or medical conditions; encourage professional advice for medical concerns. All nutrition estimates can be uncertain. Health context JSON: ${context}`;
          const messages = [{ role: "system", content: system }, ...(input.history || []).slice(-10)];
          const response = await input.puter.ai.chat(messages, { model: "gpt-5.4-nano", max_tokens: 300 });
          const answer = foodAgent.responseText(response).trim();
          if (!answer) throw new Error("The Health Agent returned an empty response.");
          return answer;
        })();
      }
      default:
        throw new Error(`Unknown Plate workflow: ${workflow}`);
    }
  }

  const api = { run };
  if (isNode) module.exports = api;
  root.PlateOrchestrator = api;
})(globalThis);

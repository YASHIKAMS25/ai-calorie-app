(function (root) {
  const isNode = typeof module !== "undefined" && module.exports;
  const recommendations = isNode ? require("./mealRecommendations") : root.PlateMealRecommendations;
  function parseAlternatives(responseText, preferences) {
    const parsed = typeof responseText === "string" ? recommendations.parseJson(responseText) : responseText;
    if (!parsed || !Array.isArray(parsed.meals) || parsed.meals.length < 2 || parsed.meals.length > 5) {
      throw new Error("The Lifestyle Agent did not return enough alternatives. Please try again.");
    }
    return recommendations.parseAndValidate(parsed, preferences, 5);
  }

  const api = { parseAlternatives };
  if (isNode) module.exports = api;
  root.PlateFoodAlternatives = api;
})(globalThis);

const { analyzeNutrition } = require("./nutritionAnalysis");

async function analyzeFood(input, options) {
  return analyzeNutrition(input, options);
}

module.exports = { analyzeFood };

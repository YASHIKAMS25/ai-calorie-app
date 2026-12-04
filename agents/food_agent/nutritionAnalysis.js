const { validateFoodIdentification } = require("./foodIdentification");
const { lookupFood } = require("./usdaService");

async function analyzeNutrition(input, options) {
  const identification = validateFoodIdentification(input);
  const result = await lookupFood(identification, options);
  return {
    identification: {
      foodName: identification.food_name, category: identification.category, preparation: identification.preparation,
      ingredients: identification.ingredients, foodType: identification.food_type,
      estimatedWeightG: identification.estimated_weight_g, confidence: identification.confidence
    },
    ...result
  };
}

module.exports = { analyzeNutrition };

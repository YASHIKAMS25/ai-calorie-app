# Plate

Plate is an AI-powered, workflow-based nutrition application served by a small Node.js server so the USDA FoodData Central API key stays on the server. Puter.js provides sign-in, photo storage, and photo analysis. The `agents/orchestrator/` module dispatches predefined workflows through the Workflow Router. Food Analysis uses AI to identify food and estimate portions, validates the response in code, searches and matches USDA FoodData Central records, and deterministically scales nutrients; it retains a clearly identified AI-estimated fallback when reliable USDA data is unavailable. Nutrition Processing handles the USDA lookup and nutrient calculations. Health Tracking calculates daily and weekly progress from the user's saved meal records and stores configurable targets in the same user's Puter KV store, with AI-generated explanations of the calculated data. Meal Recommendations use goals, meal history, and preferences to generate suggestions and plans, validate them in code, and enrich nutrition values with USDA data where a reliable match is available. Chat uses the existing keyword-based routing to select a predefined workflow; Plate does not perform autonomous planning or dynamic multi-domain coordination.

## Run locally

1. Install Node.js 20 or newer.
2. Install the project dependency with `npm install`.
3. Put `USDA_API_KEY=your_key_here` in the root `.env` file. Create a key at [USDA FoodData Central](https://fdc.nal.usda.gov/api-key-signup.html). Keep `.env` local; never put the key in `index.html` or browser storage.
4. Run `npm start` and open `http://localhost:3000`.

The host must run `node server.js` (or `npm start`) and provide `USDA_API_KEY` as a server-side environment variable. Static-only hosting cannot safely perform the USDA lookup; deploy the Node server or expose `/api/usda/nutrition` through a serverless function with the same environment variable.

Run the offline checks with `npm test`.
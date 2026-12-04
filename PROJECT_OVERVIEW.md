# Plate

### A calmer way to understand what you eat.

**Plate is an AI-powered, workflow-based nutrition tracker.** It turns a meal photo into a nutrition estimate, checks that estimate against USDA FoodData Central when a reliable match exists, tracks daily and weekly progress, and offers meal ideas grounded in the user's saved meals and preferences.

> **In two minutes:** AI helps recognize food and write useful explanations or suggestions. Application code validates responses, looks up USDA records, calculates nutrients and progress, routes requests through predefined workflows, and saves the user's data to their Puter account.

## What Plate does

- **Food Analysis:** The user uploads a meal photo. AI identifies the food and estimates the visible portion. Code validates the response and sends it to the server for USDA search and matching. If USDA returns a reliable record with complete supported nutrients, Plate scales its per-100 g values to the estimated portion. Otherwise, Plate keeps the clearly labeled AI estimate.
- **Nutrition Processing:** Retrieves calories, protein, carbohydrates, fat, and fiber from USDA FoodData Central and deterministically adjusts values for portion size.
- **Health Tracking:** Calculates daily and seven-day totals, progress against configurable goals, nutrient coverage, and data-based insights from saved meals. AI can explain this calculated context in chat.
- **Meal Recommendations:** AI suggests meals, plans, and alternatives using nutrition goals, recent meal history, and saved preferences. Code validates the suggestions, then Plate checks each suggestion against USDA where possible.
- **Nutrition assistant:** Existing keyword rules route a chat message to Health Tracking or Meal Recommendations. Each message follows its selected workflow; Plate does not autonomously plan or combine several domains.

## How it is put together

```text
Single-page browser app (index.html)
  ├─ Puter sign-in, AI calls, and user experience
  ├─ Workflow Router: predefined workflow dispatch and keyword chat routing
  ├─ Health Tracking: deterministic summaries, goals, and insights
  └─ Node.js server: static app + POST /api/usda/nutrition
       └─ Nutrition Processing → USDA FoodData Central
```

The app has no custom database server. `PlateOrchestrator` is the existing internal module name for the Workflow Router; the source folders still use names such as `food_agent` and `health_agent`. These are implementation identifiers, not a claim that Plate is an autonomous multi-agent system. AI calls use Puter.js in the signed-in browser session; the code currently requests `gpt-5.4-nano`.

The frontend is a no-build-step `index.html` with HTML, CSS, and JavaScript. It also uses Three.js for its interactive point-cloud hero portrait. A small Node.js server serves the app and proxies USDA nutrition work so the USDA credential stays server-side.

## Data and privacy boundaries

| Data | Where Plate stores it |
| --- | --- |
| Meal records | Signed-in user's Puter key-value store, `plate.meals.v1` |
| Nutrition goals | Signed-in user's Puter key-value store, `plate.goals.v1` |
| Meal photos | Signed-in user's Puter filesystem; meal records keep the photo path |
| Meal preferences | Signed-in user's Puter key-value store, `plate.lifestyle.preferences.v1` |
| Theme choice | Browser `localStorage` (`plate.theme`) |
| USDA API key | Server environment (`USDA_API_KEY`), loaded from local `.env` by dotenv |

The browser sends food details to the same-origin USDA endpoint; it does not receive the USDA API key. The key belongs in the local root `.env` and must not be committed or embedded in frontend code. Puter provides the account identity and user-scoped storage; Plate does not maintain a separate nutrition database.

## What is AI and what is calculated

| AI-assisted | Deterministic application code |
| --- | --- |
| Food identification and portion estimate from a photo | Response validation and portion bounds |
| Nutrition fallback when USDA cannot provide a reliable match | USDA candidate ranking, completeness checks, and portion scaling |
| Explanations of health summaries | Daily/weekly totals, goal progress, and rule-based insights |
| Meal suggestions, plans, and alternatives | Recommendation validation, preference checks, and routing |

AI food portions and fallback nutrients are estimates. USDA-backed values are only shown as such when a complete, supported database match is returned. Neither workflow provides medical diagnosis.

## Run locally

Requires Node.js 20 or newer. Install dependencies with `npm install`, add `USDA_API_KEY=your_key_here` to a local root `.env`, then run `npm start` and open [http://localhost:3000](http://localhost:3000). The Node server must be present in deployment for USDA lookup; static-only hosting cannot safely use the server-side key. Run existing checks with `node --test` (or `npm test` where npm is installed).

## Project in one sentence

**Plate combines AI-assisted meal understanding with USDA-backed nutrition, deterministic progress tracking, personalized meal ideas, and user-owned cloud storage—through clear workflows rather than autonomous agents.**

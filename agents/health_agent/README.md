# Plate Health Tracking

Health Tracking uses the signed-in user's existing `plate.meals.v1` records as its nutrition source. It calculates daily and seven-day totals, goal progress, nutrient data coverage, and concise deterministic insights. It does not create or migrate meal records.

Goals are stored separately in the signed-in user's Puter key-value store as `plate.goals.v1`. Defaults are shown only when no saved goal exists; the app does not write defaults over stored data. Users can edit and save all five targets in Plate.

The browser passes the deterministic snapshot and recent actual meal records to the existing Puter AI chat. The AI explains those facts but is instructed not to invent missing records, nutrient amounts, targets, or unlogged days. Health Tracking does not diagnose medical conditions.

The modules are `healthAgent.js` (snapshot and coach context), `nutritionTracker.js` (daily and historical totals), `nutritionGoals.js` (goal validation and progress), and `nutritionInsights.js` (deterministic insights).

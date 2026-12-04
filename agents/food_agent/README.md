# Plate Food Analysis and Nutrition Processing

Food Analysis uses `foodAgent.browser.js` to run Puter photo analysis and call the same-site USDA endpoint. AI identifies the food and estimates its portion; `foodIdentification.js` and `portionEstimation.js` validate the structured response and gram estimate in code. Nutrition Processing uses `usdaService.js` for USDA search, matching, nutrient extraction, and deterministic portion scaling. The server entry point in `foodAgent.js` connects validation and USDA lookup through `nutritionAnalysis.js`.

USDA remains the preferred source only for reliable matches with complete, supported nutrient values. The existing clearly labelled AI-estimated fallback is used when a reliable match is unavailable. Image analysis uses the user's Puter session; the browser does not receive the server-side USDA key.

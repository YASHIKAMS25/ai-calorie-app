const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { isDotfilePath } = require("../server");

test("static path guard rejects local environment files", () => {
  assert.equal(isDotfilePath("/.env"), true);
  assert.equal(isDotfilePath("/.env.local"), true);
  assert.equal(isDotfilePath("/index.html"), false);
});

test("USDA key stays out of frontend source and requests", () => {
  const frontend = fs.readFileSync("index.html", "utf8");
  const browserAgent = fs.readFileSync("agents/food_agent/foodAgent.browser.js", "utf8");
  const orchestrator = fs.readFileSync("agents/orchestrator/plateOrchestrator.js", "utf8");
  const server = fs.readFileSync("server.js", "utf8");
  assert.match(frontend, /food_agent\/foodAgent\.browser\.js/);
  assert.match(frontend, /orchestrator\/plateOrchestrator\.js/);
  assert.match(frontend, /PlateOrchestrator\.run\("analyze_food_photo"/);
  assert.match(frontend, /PlateOrchestrator\.run\("ask_plate_assistant"/);
  assert.match(frontend, /agents\/lifestyle_agent\/lifestyleAgent\.js/);
  assert.match(browserAgent, /fetch\("\/api\/usda\/nutrition"/);
  assert.match(server, /orchestrate\("analyze_food_data"/);
  assert.doesNotMatch(frontend, /USDA_API_KEY|api_key=/i);
  assert.doesNotMatch(browserAgent, /USDA_API_KEY|api_key=/i);
  assert.match(orchestrator, /ask_health_agent/);
});

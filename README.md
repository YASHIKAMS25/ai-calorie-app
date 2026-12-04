# Plate – AI Calorie & Nutrition Tracker

### A calmer way to understand what you eat.

Plate is an AI-powered nutrition tracking application that combines food image analysis, USDA-backed nutritional information, personalized meal recommendations, and health progress tracking.

It transforms meal photos into structured nutrition data, tracks daily and weekly nutritional intake, and provides personalized guidance based on the user's goals, meal history, and preferences.

## Architecture Overview

Plate uses a **workflow-based orchestration architecture with AI-assisted components and deterministic application logic.**

Instead of allowing AI models to control the entire application, Plate uses predefined workflows to coordinate tasks. AI handles tasks that require language understanding, image interpretation, and recommendations, while application code controls execution, validation, calculations, data retrieval, and storage.

### High-Level Architecture

```text
                    PLATE APPLICATION
                           |
                    User Interface
                     (index.html)
                           |
                    Workflow Router
                           |
              +------------+------------+
              |            |            |
          Food Analysis  Health       Meal
              |         Tracking   Recommendations
              |            |            |
              +------------+------------+
                           |
                   Application Logic
                           |
              +------------+------------+
              |            |            |
           AI Calls    Validation    Data Processing
              |            |            |
           Puter AI     Rule-based    Deterministic
                        checks        calculations
              |
        Food Identification
        Portion Estimation
        Nutrition Explanations
        Meal Recommendations

                           |
                   Node.js Backend
                           |
                 POST /api/usda/nutrition
                           |
              Nutrition Processing Layer
                           |
                 USDA FoodData Central

                           |
                    User Data Storage
                           |
                    Puter Cloud Storage
```

## Core Components

### 1. Workflow Router

The central routing layer dispatches user requests to predefined workflows.

- Routes food-related operations to Food Analysis.
- Routes progress and nutrition queries to Health Tracking.
- Routes meal ideas and planning requests to Meal Recommendations.
- Uses predefined keyword-based routing for nutrition assistant conversations.

The router controls which workflow executes rather than allowing an AI model to autonomously decide the entire application flow.

### 2. Food Analysis Workflow

Responsible for understanding meals from images.

- Accepts meal photographs.
- Uses AI to identify food items and estimate portion sizes.
- Validates the structured AI response.
- Sends food information to the backend for USDA lookup.
- Uses USDA-backed nutritional values when a reliable and sufficiently complete match is available.
- Falls back to clearly labeled AI estimates when reliable database information is unavailable.

### 3. Nutrition Processing Layer

Responsible for obtaining and calculating nutritional information.

- Integrates USDA FoodData Central.
- Searches and ranks candidate food records.
- Checks nutrient availability and supported units.
- Scales per-100 g nutrient values according to estimated portion size.
- Returns structured nutritional information to the frontend.

The USDA API key remains on the server and is never exposed to the browser.

### 4. Health Tracking Workflow

Uses deterministic application logic to calculate:

- Daily calorie consumption.
- Protein, carbohydrate, fat, and fiber intake.
- Seven-day nutrition summaries.
- Progress against configurable nutritional goals.
- Nutrient coverage and data-based insights.

AI can explain the calculated results through conversational responses.

### 5. Meal Recommendations Workflow

Uses AI to generate personalized meal ideas and alternatives based on:

- Nutritional goals.
- Recent meal history.
- Saved food preferences.
- Existing nutritional context.

Application logic validates suggestions and checks nutritional information against USDA records where possible.

## Architecture Pattern

Plate currently follows a **bounded workflow orchestration pattern with LLM-assisted task execution.**

Its architectural characteristics include:

- **Centralized orchestration:** A predefined router dispatches operations to specific workflows.
- **Bounded AI autonomy:** AI performs specific tasks but does not independently control application execution.
- **Deterministic execution:** Critical calculations, validation, API calls, and storage operations are controlled by application code.
- **Tool integration:** Puter AI and USDA FoodData Central provide external capabilities.
- **User-controlled persistence:** Meal records, goals, preferences, and photographs are stored in the user's Puter account.

This approach provides predictable execution and clear separation between AI-generated outputs and application-controlled operations.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Interactive visualization | Three.js |
| AI integration | Puter.js |
| AI model | GPT-5.4-nano |
| Backend | Node.js |
| Nutrition database | USDA FoodData Central API |
| Authentication | Puter |
| User data storage | Puter KV and filesystem |
| Configuration | dotenv and environment variables |

## Data & Privacy

Plate uses user-scoped Puter storage rather than maintaining a separate application database.

- Meal records: `plate.meals.v1`
- Nutrition goals: `plate.goals.v1`
- Lifestyle preferences: `plate.lifestyle.preferences.v1`
- Meal photographs: Puter filesystem
- Theme preferences: Browser localStorage
- USDA credentials: Server-side environment variables

## Running Locally

**Requirements:** Node.js 20 or newer.

1. Clone the repository.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a root `.env` file:

   ```env
   USDA_API_KEY=your_api_key_here
   ```

4. Start the application:

   ```bash
   npm start
   ```

5. Open `http://localhost:3000`.

Run tests:

```bash
node --test
```

## Future Architectural Direction

Plate provides a foundation for evolving towards a more autonomous agentic architecture.

Potential improvements include:

- Goal-driven agent execution.
- LLM-based intent understanding and task planning.
- Dynamic tool selection instead of keyword-only routing.
- Shared execution context across workflows.
- Multi-step reasoning and observation loops.
- Inter-workflow delegation and coordination.
- Human approval for sensitive or consequential actions.
- Execution limits, failure recovery, and agent observability.

## Project Philosophy

**AI interprets. Workflows coordinate. Application code validates and executes.**

Plate combines AI-assisted food understanding with reliable nutritional data and deterministic health tracking to make everyday nutrition management more accessible.

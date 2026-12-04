# PLATE — Premium AI Nutrition & Wellness Platform
## Complete UI/UX Design Specification

Plate is an AI-powered, workflow-based nutrition tracking application. This document describes its interface and existing workflows; it is not a specification for autonomous agents or a new architecture.

Plate combines AI-assisted food identification and recommendations with deterministic nutrition processing and health tracking. A Workflow Router dispatches predefined workflows.

The design should communicate intelligence, personalization, simplicity, trust and wellness.

The application should feel like a combination of a premium health-tech startup, an intelligent AI assistant and a beautifully designed personal wellness dashboard.

---

# 1. DESIGN VISION

Create an exceptional interface with:

- Premium health-tech aesthetics.
- Modern editorial-style typography.
- Beautiful food photography.
- Clean, spacious layouts.
- Soft rounded cards.
- Elegant nutrition visualizations.
- Subtle animations and transitions.
- Intuitive navigation.
- A clear, calm AI-assisted nutrition experience.

Avoid:
- Generic SaaS dashboard templates.
- Excessive gradients.
- Overcrowded dashboards.
- Too many unrelated cards.
- Excessive neon colors.
- Childish gamification.
- Unnecessary decorative elements.
- Repetitive layouts.

The UI should look like a polished, production-ready commercial application.

# 2. BRAND IDENTITY

Product name: Plate

Tagline: Your Personal AI Nutrition Companion.

Brand personality:
- Intelligent.
- Calm.
- Premium.
- Friendly.
- Trustworthy.
- Modern.
- Minimal.

## Color palette

Primary background: Warm ivory (#F6F7F2)

Primary green: Forest green (#276B4A)

Secondary green: Sage (#DDEBDD)

Accent: Soft peach (#E9A66C)

Primary text: Deep charcoal-green (#263C31)

Secondary text: Muted grey-green (#7A897F)

Card background: White (#FFFFFF)

Borders: Soft neutral grey-green.

Use consistent colors throughout the application.

Macro colors:
- Protein: Forest green.
- Carbohydrates: Warm amber.
- Fat: Muted purple.
- Fiber: Teal.

Do not use different colors for the same nutrient across screens.

# 3. APPLICATION LAYOUT

Create a responsive desktop-first web application.

Use a professional sidebar navigation on desktop and a compact navigation pattern on mobile.

## Sidebar

Brand logo: plate.

Navigation:

1. Overview
2. Food & Nutrition
3. Health
4. Lifestyle
5. AI Assistant

Bottom section:
- User profile.
- Settings.
- Account preferences.

Highlight the active navigation item using a soft sage background and forest-green icon.

Keep the sidebar elegant and compact.

# 4. MAIN DASHBOARD — OVERVIEW

This is the most important screen.

The dashboard should immediately communicate the user's nutrition status.

## Header

Display:

- Personalized greeting.
- Current date.
- User profile/avatar.
- Notification icon.

Example:

"Good morning, Yashika!"

"Let's make today a healthier day."

Include a compact weekly date selector.

## Daily nutrition summary

Create a visually prominent calorie summary card.

Display:

- Daily calorie target.
- Calories consumed.
- Remaining calories.
- Circular calorie progress visualization.

The calorie visualization should be the primary visual element.

Below it, display macro progress:

- Protein.
- Carbohydrates.
- Fat.
- Fiber.

Each nutrient should show:

- Consumed quantity.
- Daily target.
- Remaining quantity.
- Progress bar.

Make the numbers easy to understand at a glance.

Use real application data. Never insert fabricated nutrition values.

## Today's food diary

Create a clean meal timeline.

Sections:

- Breakfast.
- Lunch.
- Dinner.
- Snacks.

Each meal should show:

- Food photograph or thumbnail.
- Food name.
- Portion size.
- Calories.
- Compact nutrient information.

Include a prominent Add Food action.

Support the existing AI food-photo upload workflow.

After AI analysis, present an editable confirmation view before saving the meal.

Clearly distinguish verified USDA nutrition data from AI fallback estimates.

## Nutrition insights

Create a visually attractive AI insights section.

Examples:

- Protein progress.
- Fiber progress.
- Daily calorie balance.
- Nutrition patterns.

Use concise, useful insights rather than long paragraphs.

Only display insights supported by actual user data.

## Weekly overview

Include a compact chart showing daily calorie and nutrition trends.

Allow users to navigate between days.

Keep advanced analytics secondary to today's nutrition summary.

# 5. WORKFLOW EXPERIENCE

Present the existing workflow capabilities clearly without suggesting that autonomous agents work together.

The application should clearly communicate its food, health tracking, and meal recommendation workflows.

Create a dedicated section titled:

"Nutrition tools for your day"

Subtitle:

"Food Analysis, Health Tracking, and Meal Recommendations support different parts of your nutrition routine."

Create three visually distinctive workflow cards.

Each card should describe its current workflow accurately.

## FOOD ANALYSIS AND NUTRITION PROCESSING

Icon: Food / scan / utensils.

Title: Food Analysis.

Description:

"Understand what you eat and discover the nutritional value of every meal."

This workflow includes AI analysis and code-based nutrition processing:

### Food Analysis

Responsibilities:
- Food identification from images.
- Food item recognition.
- Portion estimation.
- Meal analysis.

### Nutrition Processing

Responsibilities:
- USDA FoodData Central lookup.
- Food matching.
- Nutrient retrieval.
- Portion-adjusted nutrient calculations.
- AI fallback when reliable database values are unavailable.

Visual elements:
- Food image previews.
- AI scanning animation.
- Nutrition breakdown.
- USDA verification indicator.
- Portion information.

Primary action: Analyze Food.

## HEALTH TRACKING

Icon: Heart pulse / health.

Title: Nutrition Tracking.

Description:

"Understand your nutrition progress, monitor your goals and discover patterns in your daily intake."

Responsibilities:
- Daily nutrition tracking.
- Personalized nutrition goals.
- Calorie progress.
- Protein, carbohydrates, fat and fiber monitoring.
- Nutrition insights.
- Historical progress analysis.

Visual elements:
- Daily goal progress.
- Nutrition charts.
- Health insights.
- Goal completion indicators.

Primary action: View Health Insights.

## MEAL RECOMMENDATIONS

Icon: Leaf / sparkles / lifestyle.

Title: Meal Recommendations.

Description:

"Turn nutrition insights into practical everyday habits and personalized meal recommendations."

Responsibilities:
- Personalized meal planning.
- Meal recommendations.
- Healthier food alternatives.
- Dietary preference awareness.
- Eating habit recommendations.
- Lifestyle-oriented nutrition guidance.

Visual elements:
- Meal suggestion previews.
- Weekly meal planning.
- Personalized recommendations.
- Food preference indicators.

Primary action: Explore Recommendations.

IMPORTANT:
Only present functions that are actually implemented. If a feature is still under development, show an honest coming-soon state rather than fake functionality.

## Workflow card design

Use:
- Three coordinated but visually distinct cards.
- Elegant icons.
- Clear descriptions.
- Subtle background illustrations or abstract patterns.
- Small status indicators.
- Smooth hover animations.
- Consistent spacing.

The Food Analysis card should explain its AI identification and USDA-backed nutrition processing steps.

Health and Lifestyle should each have their own clearly identifiable domain.

# 6. WORKFLOW ROUTER EXPERIENCE

Create a visually distinctive AI Assistant experience.

Title:

"Your Plate AI"

Subtitle:

"Ask about your meals, nutrition progress, or meal ideas."

The Workflow Router dispatches requests through predefined workflows. Assistant chat uses existing keyword-based routing to choose the Health Tracking or Meal Recommendations workflow. It does not dynamically coordinate multiple workflows for a single request.

Example user queries:

- "Analyze my lunch."
- "How much protein do I still need today?"
- "What should I eat for dinner?"
- "Analyze my nutrition and suggest improvements."

Show an elegant chat interface.

## Workflow status

If showing status, reflect only actual workflow execution events. Do not imply multi-domain execution for a single request.

Example:

User request:
"Analyze my lunch and suggest dinner."

Example routing:

1. Keyword-based routing selects the Meal Recommendations workflow for the dinner suggestion request.
2. The workflow uses available nutrition goals, saved meals, and preferences as context.
3. The workflow returns recommendations.

Use subtle animated status indicators.

Show completed, processing and failed states accurately.

The interface must reflect actual workflow execution events and results. Do not create fake activity or simulated responses.

## Workflow principles

- The Workflow Router dispatches predefined workflows.
- Food Analysis uses AI identification, code validation, USDA search and matching, deterministic nutrient scaling, and an AI-estimated fallback when reliable USDA data is unavailable.
- Health Tracking calculates daily and weekly values deterministically and can use AI to explain the calculated data.
- Meal Recommendations use goals, meal history, and preferences as context, validate AI-generated output in code, and enrich nutrition with USDA data where available.
- Chat routing is keyword-based. Plate does not claim autonomous planning, dynamic tool selection, independent agent decisions, or multi-domain result aggregation.

Do not imply that multiple workflows execute for every request. Show only the selected workflow and its actual status.

# 7. FOOD & NUTRITION PAGE

Create a dedicated page for meal analysis and nutritional information.

Include:

- AI food image upload.
- Food identification results.
- Portion estimation.
- Nutrient breakdown.
- USDA matched food information.
- Source and confidence indicators.
- AI fallback labels.
- Meal history.

The user should be able to inspect the analysis before saving.

Create an attractive nutritional facts panel with:

Calories, protein, carbohydrates, fat and fiber.

Clearly distinguish estimated and database-supported values.

# 8. HEALTH PAGE

Create a dedicated nutrition health dashboard.

Include:

- Personalized daily targets.
- Calorie progress.
- Macro progress.
- Fiber tracking.
- Historical trends.
- Nutrition insights.
- Daily and weekly summaries.

Allow users to view and update their configured nutrition goals.

Make charts readable and useful.

Avoid medical diagnoses or unsupported health claims.

# 9. LIFESTYLE PAGE

Create a dedicated lifestyle and meal-planning experience.

Include:

- Personalized meal suggestions.
- Meal planning interface.
- Breakfast, lunch, dinner and snack recommendations.
- Food preference awareness.
- Healthier alternatives.
- Practical eating habit suggestions.

Make this page feel inspiring, visual and welcoming.

Use high-quality food photography.

Only display functional features that are actually connected to the Meal Recommendations workflow.

# 10. AI ASSISTANT INTERFACE

The assistant should be accessible throughout the application.

Use a modern chat interface with:

- Clear conversation history.
- User and assistant message styling.
- Suggested prompts.
- Typing indicator.
- Workflow attribution where relevant.
- Structured nutrition response cards.
- Meal recommendation cards.
- Error and retry states.

Avoid a generic chatbot appearance.

The AI should feel like an integrated part of Plate.

# 11. DATA VISUALIZATION

Use beautiful and meaningful visualizations.

Recommended components:

- Circular calorie progress.
- Macro progress bars.
- Weekly calorie trends.
- Daily nutrition comparison.
- Goal completion indicators.
- Meal-level nutrition breakdown.

Keep charts minimal and readable.

Always display units.

Do not display misleading or invented values.

# 12. INTERACTION AND ANIMATION

Use subtle, premium interactions:

- Smooth page transitions.
- Gentle card hover effects.
- Animated progress indicators.
- Smooth chart updates.
- Food image upload feedback.
- AI processing indicators.
- Workflow status transitions.
- Soft button interactions.

Animations should improve usability, not distract from nutrition information.

# 13. RESPONSIVE DESIGN

Desktop:
- Persistent sidebar.
- Multi-column dashboard.
- Large nutrition summary.
- Dedicated workflow cards.

Tablet:
- Collapsible sidebar.
- Adaptive card layouts.
- Readable charts.

Mobile:
- Compact navigation.
- Stacked dashboard.
- Full-width nutrition cards.
- Easy food photo upload.
- Mobile-friendly AI assistant.

Ensure no horizontal overflow.

# 14. ACCESSIBILITY AND USABILITY

- Strong text contrast.
- Readable typography.
- Clear labels and units.
- Keyboard-accessible controls.
- Visible focus states.
- Accessible chart descriptions.
- Clear loading and empty states.

Do not rely on colors alone to communicate nutrition progress.

# 15. TECHNICAL IMPLEMENTATION RULES

IMPORTANT: This is a redesign of the existing Plate application, not a new application.

Before making changes:

1. Inspect the existing codebase.
2. Read the existing design.md.
3. Understand the current frontend architecture.
4. Identify existing Food Analysis, Nutrition Processing, and Health Tracking integrations.
5. Inspect Puter authentication and storage.
6. Inspect backend APIs and USDA integration.
7. Identify existing UI components that can be reused.

Preserve:
- Existing authentication.
- User-specific data storage.
- Food analysis functionality.
- USDA API integration.
- AI fallback functionality.
- Nutrition calculations.
- Health Tracking functionality.
- Existing backend contracts.

Do not:
- Replace working logic with mock data.
- Rewrite existing implementation modules unnecessarily.
- Remove existing features.
- Expose API keys.
- Introduce unnecessary dependencies.
- Break existing data storage.
- Create decorative controls that do nothing.

Reuse existing functionality and connect the new visual components to real application data.

If a requested feature is not yet implemented, create an appropriate honest placeholder rather than pretending it works.

# 16. FINAL DESIGN QUALITY

The final result should feel like a premium AI wellness startup product.

Prioritize:

1. Beautiful visual hierarchy.
2. Immediate nutrition visibility.
3. Clear workflow identity.
4. Simple navigation.
5. Excellent food photography.
6. Consistent design language.
7. Functional interactions.
8. Responsive layouts.
9. Clean and maintainable code.

The three workflow areas — Food Analysis and Nutrition Processing, Health Tracking, and Meal Recommendations — must be visually prominent.

The Workflow Router should be described as the predefined workflow dispatcher, not as an autonomous intelligence coordinating domains.

The application should look cohesive, elegant and production-ready.

Final design objective:

**Plate — Understand your food. Track your nutrition. Find practical meal ideas. Powered by AI.**

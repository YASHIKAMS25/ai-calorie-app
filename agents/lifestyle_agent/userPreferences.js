(function (root) {
  const STORAGE_KEY = "plate.lifestyle.preferences.v1";
  const DEFAULT_PREFERENCES = Object.freeze({
    dietType: "unspecified", allergies: [], dislikes: [], cuisines: [], restrictions: [], planningNotes: ""
  });
  const LIST_FIELDS = ["allergies", "dislikes", "cuisines", "restrictions"];

  function list(value) {
    const values = Array.isArray(value) ? value : typeof value === "string" ? value.split(/[,\n]/) : [];
    const seen = new Set();
    return values.map((item) => String(item ?? "").trim().slice(0, 80))
      .filter((item) => item && !seen.has(item.toLowerCase()) && seen.add(item.toLowerCase())).slice(0, 30);
  }

  function normalizePreferences(input) {
    const source = input && typeof input === "object" && !Array.isArray(input) ? input : {};
    return {
      ...DEFAULT_PREFERENCES,
      dietType: ["unspecified", "vegetarian", "vegan", "non_vegetarian"].includes(source.dietType) ? source.dietType : "unspecified",
      ...Object.fromEntries(LIST_FIELDS.map((key) => [key, list(source[key])])),
      planningNotes: String(source.planningNotes ?? "").trim().slice(0, 500)
    };
  }

  function mergePreferences(current, updates) {
    const existing = current && typeof current === "object" && !Array.isArray(current) ? current : {};
    const incoming = updates && typeof updates === "object" && !Array.isArray(updates) ? updates : {};
    return { ...existing, ...normalizePreferences({ ...normalizePreferences(existing), ...incoming }) };
  }

  async function load(puter) {
    if (!puter?.kv?.get) throw new Error("Lifestyle preferences require a signed-in Puter account.");
    const saved = await puter.kv.get(STORAGE_KEY);
    return normalizePreferences(saved);
  }

  async function save(puter, updates) {
    if (!puter?.kv?.get || !puter?.kv?.set) throw new Error("Lifestyle preferences require a signed-in Puter account.");
    const current = await puter.kv.get(STORAGE_KEY);
    const merged = mergePreferences(current, updates);
    await puter.kv.set(STORAGE_KEY, merged);
    return normalizePreferences(merged);
  }

  const api = { STORAGE_KEY, DEFAULT_PREFERENCES, normalizePreferences, mergePreferences, load, save };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.PlateLifestylePreferences = api;
})(globalThis);

(function (root) {
  function validatePortionWeight(value) {
    const weight = Number(value);
    if (!Number.isFinite(weight) || weight <= 0 || weight > 5000) throw new Error("The AI returned an invalid portion estimate.");
    return weight;
  }

  const api = { validatePortionWeight };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.PlatePortionEstimation = api;
})(globalThis);

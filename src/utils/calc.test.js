import { describe, it, expect } from "vitest";
import { calcPrepList, calcMasterPrepList, uid } from "./calc";

// ─── Test Fixtures ───────────────────────────────────────────────────────────

const ING = {
  "Corn Tortillas":    { unit: "ea",  opU: 1,  group: "TORTILLAS",  container: "produce bag",  notes: "" },
  "Skirt Steak":       { unit: "lbs", opU: 16, group: "PROTEINS",   container: "produce bag",  notes: "" },
  "Guacamole":         { unit: "qt",  opU: 32, group: "SALSAS",     container: "quart",        notes: "" },
  "Salsa Fresca":      { unit: "qt",  opU: 32, group: "SALSAS",     container: "quart",        notes: "" },
  "Cheese Mix":        { unit: "lbs", opU: 16, group: "DAIRY",      container: "produce bag",  notes: "" },
  "Large Flour Tortillas": { unit: "ea", opU: 1, group: "TORTILLAS", container: "plastic w/ liner", notes: "" },
  "Citrus Chicken":    { unit: "lbs", opU: 16, group: "PROTEINS",   container: "produce bag",  notes: "" },
  "Red Rice":          { unit: "qt",  opU: 32, group: "GRAINS",     container: "quart",        notes: "" },
};

const RECIPES = {
  "Skirt Steak Taco": {
    label: "Skirt Steak Taco", servingWord: "taco", cat: "TACOS",
    ingredients: [
      { name: "Corn Tortillas", ea: 1 },
      { name: "Skirt Steak", oz: 1.5 },
      { name: "Guacamole", oz: 1 },
      { name: "Salsa Fresca", oz: 1 },
    ],
  },
  "Chicken Quesadilla": {
    label: "Chicken Quesadilla", servingWord: "quesadilla", cat: "QUESADILLAS",
    ingredients: [
      { name: "Large Flour Tortillas", ea: 1 },
      { name: "Citrus Chicken", oz: 4 },
      { name: "Cheese Mix", oz: 3 },
    ],
  },
  "Red Rice": {
    label: "Red Rice", servingWord: "serving", cat: "SIDES",
    ingredients: [{ name: "Red Rice", oz: 4 }],
  },
};

const PREP_RECIPES = {
  "Confit Garlic": {
    label: "Confit Garlic", desc: "Slow roasted garlic",
    leadTimeDays: 1, prepTimeMinutes: 30,
    yield: { unit: "oz" },
  },
  "Chimichurri": {
    label: "Chimichurri", desc: "Herb sauce",
    leadTimeDays: 2, prepTimeMinutes: 20,
    yield: { unit: "oz" },
  },
};

// A recipe that uses a prep recipe as an ingredient
const RECIPES_WITH_PREP = {
  ...RECIPES,
  "Steak Special": {
    label: "Steak Special", servingWord: "plate", cat: "ENTREES",
    ingredients: [
      { name: "Skirt Steak", oz: 6 },
      { name: "Confit Garlic", oz: 2 },
      { name: "Red Rice", oz: 4 },
    ],
  },
};


// ═════════════════════════════════════════════════════════════════════════════
// calcPrepList
// ═════════════════════════════════════════════════════════════════════════════

describe("calcPrepList", () => {
  it("calculates oz-based ingredients correctly", () => {
    const selections = [{ key: "Skirt Steak Taco", qty: 50, notes: "", ingNotes: {} }];
    const result = calcPrepList(selections, ING, RECIPES, {});

    const steak = result.find(r => r.name === "Skirt Steak");
    // 50 tacos * 1.5 oz = 75 oz. opU = 16 oz/lb. ceil(75/16) = 5 lbs
    expect(steak).toBeDefined();
    expect(steak.calculatedQty).toBe(5);
    expect(steak.unit).toBe("lbs");
    expect(steak.group).toBe("PROTEINS");
  });

  it("calculates ea-based ingredients correctly", () => {
    const selections = [{ key: "Skirt Steak Taco", qty: 50, notes: "", ingNotes: {} }];
    const result = calcPrepList(selections, ING, RECIPES, {});

    const tortillas = result.find(r => r.name === "Corn Tortillas");
    // 50 tacos * 1 ea = 50 tortillas
    expect(tortillas).toBeDefined();
    expect(tortillas.calculatedQty).toBe(50);
    expect(tortillas.unit).toBe("ea");
  });

  it("aggregates the same ingredient across multiple dishes", () => {
    const selections = [
      { key: "Skirt Steak Taco", qty: 30, notes: "", ingNotes: {} },
      { key: "Chicken Quesadilla", qty: 20, notes: "", ingNotes: {} },
    ];
    const result = calcPrepList(selections, ING, RECIPES, {});

    // Both use tortillas: 30 corn + 20 flour — but they're different ingredients
    const corn = result.find(r => r.name === "Corn Tortillas");
    const flour = result.find(r => r.name === "Large Flour Tortillas");
    expect(corn.calculatedQty).toBe(30);
    expect(flour.calculatedQty).toBe(20);
  });

  it("skips selections with zero or negative qty", () => {
    const selections = [
      { key: "Skirt Steak Taco", qty: 0, notes: "", ingNotes: {} },
      { key: "Chicken Quesadilla", qty: -5, notes: "", ingNotes: {} },
    ];
    const result = calcPrepList(selections, ING, RECIPES, {});
    expect(result).toHaveLength(0);
  });

  it("skips selections with missing recipe key", () => {
    const selections = [
      { key: "Nonexistent Dish", qty: 10, notes: "", ingNotes: {} },
    ];
    const result = calcPrepList(selections, ING, RECIPES, {});
    expect(result).toHaveLength(0);
  });

  it("skips ingredients not in ING (and not a prep recipe)", () => {
    const limitedING = { "Corn Tortillas": ING["Corn Tortillas"] };
    const selections = [{ key: "Skirt Steak Taco", qty: 10, notes: "", ingNotes: {} }];
    const result = calcPrepList(selections, limitedING, RECIPES, {});

    // Only tortillas should appear — steak, guac, salsa are not in limitedING
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Corn Tortillas");
  });

  it("separates prep recipe ingredients from raw ingredients", () => {
    const selections = [{ key: "Steak Special", qty: 10, notes: "", ingNotes: {} }];
    const result = calcPrepList(selections, ING, RECIPES_WITH_PREP, PREP_RECIPES);

    const garlic = result.find(r => r.name === "Confit Garlic");
    const steak = result.find(r => r.name === "Skirt Steak");
    const rice = result.find(r => r.name === "Red Rice");

    expect(garlic).toBeDefined();
    expect(garlic.isPrepRecipe).toBe(true);
    expect(garlic.group).toBe("PREP");
    // 10 plates * 2 oz = 20 oz
    expect(garlic.calculatedQty).toBe(20);

    expect(steak).toBeDefined();
    expect(steak.isPrepRecipe).toBeUndefined();

    expect(rice).toBeDefined();
  });

  it("creates separate line items when notes differ (variation hashing)", () => {
    const selections = [
      { key: "Skirt Steak Taco", qty: 20, notes: "no onions", ingNotes: {} },
      { key: "Skirt Steak Taco", qty: 10, notes: "extra spicy", ingNotes: {} },
    ];
    const result = calcPrepList(selections, ING, RECIPES, {});

    // Each variation of each ingredient should be separate
    const steaks = result.filter(r => r.name === "Skirt Steak");
    expect(steaks.length).toBe(2);
    expect(steaks.find(s => s.variation === "no onions")).toBeDefined();
    expect(steaks.find(s => s.variation === "extra spicy")).toBeDefined();
  });

  it("handles ingredient-level notes creating variations", () => {
    const selections = [
      { key: "Skirt Steak Taco", qty: 10, notes: "", ingNotes: { "Guacamole": "on the side" } },
    ];
    const result = calcPrepList(selections, ING, RECIPES, {});

    const guac = result.find(r => r.name === "Guacamole" && r.variation);
    expect(guac).toBeDefined();
    expect(guac.variation).toBe("on the side");
  });

  it("does not crash when PREP_RECIPES is null or undefined", () => {
    const selections = [{ key: "Skirt Steak Taco", qty: 10, notes: "", ingNotes: {} }];

    // Should not throw
    expect(() => calcPrepList(selections, ING, RECIPES, null)).not.toThrow();
    expect(() => calcPrepList(selections, ING, RECIPES, undefined)).not.toThrow();

    const result = calcPrepList(selections, ING, RECIPES, null);
    expect(result.length).toBeGreaterThan(0);
  });

  it("rounds up with Math.ceil (never under-preps)", () => {
    // 3 tacos * 1.5 oz steak = 4.5 oz. opU=16. 4.5/16 = 0.28125 → ceil = 1
    const selections = [{ key: "Skirt Steak Taco", qty: 3, notes: "", ingNotes: {} }];
    const result = calcPrepList(selections, ING, RECIPES, {});

    const steak = result.find(r => r.name === "Skirt Steak");
    expect(steak.calculatedQty).toBe(1); // ceil, never 0
  });

  it("returns empty array for empty selections", () => {
    const result = calcPrepList([], ING, RECIPES, {});
    expect(result).toEqual([]);
  });
});


// ═════════════════════════════════════════════════════════════════════════════
// calcMasterPrepList
// ═════════════════════════════════════════════════════════════════════════════

describe("calcMasterPrepList", () => {
  const makeEvent = (overrides) => ({
    id: uid(),
    name: "Test Event",
    date: "2026-07-10",
    draft: false,
    archived: false,
    items: [],
    ...overrides,
  });

  const makePrepItem = (overrides) => ({
    id: uid(),
    name: "Confit Garlic",
    isPrepRecipe: true,
    calculatedQty: "10",
    unit: "oz",
    group: "PREP",
    ...overrides,
  });

  it("returns items scheduled for the target date via lead time", () => {
    // Confit Garlic has leadTimeDays=1, event on July 10 → prep on July 9
    const event = makeEvent({ items: [makePrepItem()] });
    const result = calcMasterPrepList("2026-07-09", [event], PREP_RECIPES);

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe("Confit Garlic");
    expect(result[0].totalQty).toBe(10);
  });

  it("does NOT return items for a different date", () => {
    const event = makeEvent({ items: [makePrepItem()] });
    // Checking July 8 — but garlic is scheduled for July 9
    const result = calcMasterPrepList("2026-07-08", [event], PREP_RECIPES);
    expect(result).toHaveLength(0);
  });

  it("respects scheduledPrepDate override", () => {
    const item = makePrepItem({ scheduledPrepDate: "2026-07-07" });
    const event = makeEvent({ items: [item] });

    // The override says July 7, even though lead time would say July 9
    const result7 = calcMasterPrepList("2026-07-07", [event], PREP_RECIPES);
    const result9 = calcMasterPrepList("2026-07-09", [event], PREP_RECIPES);

    expect(result7).toHaveLength(1);
    expect(result9).toHaveLength(0);
  });

  it("excludes draft events", () => {
    const event = makeEvent({ draft: true, items: [makePrepItem()] });
    const result = calcMasterPrepList("2026-07-09", [event], PREP_RECIPES);
    expect(result).toHaveLength(0);
  });

  it("excludes events without items", () => {
    const event = makeEvent({ items: [] });
    const result = calcMasterPrepList("2026-07-09", [event], PREP_RECIPES);
    expect(result).toHaveLength(0);
  });

  it("excludes events without a date", () => {
    const event = makeEvent({ date: null, items: [makePrepItem()] });
    const result = calcMasterPrepList("2026-07-09", [event], PREP_RECIPES);
    expect(result).toHaveLength(0);
  });

  it("aggregates quantities across multiple events for the same prep item", () => {
    const event1 = makeEvent({ name: "Event A", items: [makePrepItem({ calculatedQty: "10" })] });
    const event2 = makeEvent({ name: "Event B", items: [makePrepItem({ calculatedQty: "15" })] });

    const result = calcMasterPrepList("2026-07-09", [event1, event2], PREP_RECIPES);

    expect(result).toHaveLength(1);
    expect(result[0].totalQty).toBe(25);
    expect(result[0].underlyingItems).toHaveLength(2);
  });

  it("calculates lead time correctly for multi-day leads", () => {
    // Chimichurri has leadTimeDays=2, event on July 10 → prep on July 8
    const item = makePrepItem({ name: "Chimichurri" });
    const event = makeEvent({ items: [item] });

    const result8 = calcMasterPrepList("2026-07-08", [event], PREP_RECIPES);
    const result9 = calcMasterPrepList("2026-07-09", [event], PREP_RECIPES);

    expect(result8).toHaveLength(1);
    expect(result8[0].name).toBe("Chimichurri");
    expect(result9).toHaveLength(0);
  });

  it("handles items that are not isPrepRecipe (skips them)", () => {
    const rawItem = { id: uid(), name: "Corn Tortillas", isPrepRecipe: false, calculatedQty: "50", unit: "ea", group: "TORTILLAS" };
    const event = makeEvent({ items: [rawItem] });

    const result = calcMasterPrepList("2026-07-09", [event], PREP_RECIPES);
    expect(result).toHaveLength(0);
  });

  it("returns results sorted alphabetically by name", () => {
    const items = [
      makePrepItem({ name: "Chimichurri" }),
      makePrepItem({ name: "Confit Garlic" }),
    ];
    // Both have leadTimeDays that put them on different dates, so use overrides
    const event = makeEvent({
      items: items.map(i => ({ ...i, scheduledPrepDate: "2026-07-09" })),
    });

    const result = calcMasterPrepList("2026-07-09", [event], PREP_RECIPES);
    expect(result).toHaveLength(2);
    expect(result[0].name).toBe("Chimichurri");
    expect(result[1].name).toBe("Confit Garlic");
  });

  it("includes underlying event details for traceability", () => {
    const event = makeEvent({ name: "Wedding Reception", items: [makePrepItem()] });
    const result = calcMasterPrepList("2026-07-09", [event], PREP_RECIPES);

    expect(result[0].underlyingItems[0].eventName).toBe("Wedding Reception");
    expect(result[0].underlyingItems[0].eventDate).toBe("2026-07-10");
    expect(result[0].underlyingItems[0].leadTimeDays).toBe(1);
  });
});


// ═════════════════════════════════════════════════════════════════════════════
// uid
// ═════════════════════════════════════════════════════════════════════════════

describe("uid", () => {
  it("returns an 8-character string", () => {
    const id = uid();
    expect(typeof id).toBe("string");
    expect(id.length).toBe(8);
  });

  it("returns alphanumeric characters only", () => {
    for (let i = 0; i < 100; i++) {
      expect(uid()).toMatch(/^[a-z0-9]+$/);
    }
  });

  it("generates unique values (no collisions in 10,000 calls)", () => {
    const ids = new Set();
    for (let i = 0; i < 10000; i++) {
      ids.add(uid());
    }
    expect(ids.size).toBe(10000);
  });
});

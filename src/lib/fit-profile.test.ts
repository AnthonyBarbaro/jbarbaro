import assert from "node:assert/strict";
import test from "node:test";

import {
  buildFitProfile,
  getProductFitMatchesForProfile,
  getProductFitRecommendation,
  parseFitProfile,
  type FitProduct,
} from "@/lib/fit-profile";
import { applyProductFitRecommendation } from "@/lib/shopify/product-option-selection";
import type { ShopifyProductVariant } from "@/lib/shopify/types";

const startingMeasurements = {
  heightFeet: 6,
  heightInches: 1,
  weightLbs: 185,
  build: "athletic",
} as const;

function variant(
  id: string,
  options: Record<string, string>,
  availableForSale = true,
): ShopifyProductVariant {
  return {
    id,
    title: id,
    availableForSale,
    price: { amount: "100.00", currencyCode: "USD" },
    compareAtPrice: null,
    selectedOptions: Object.entries(options).map(([name, value]) => ({ name, value })),
  };
}

function product(productType: string, variants: ShopifyProductVariant[], vendor = ""): FitProduct {
  return { title: productType, productType, vendor, tags: [], collections: [], variants };
}

test("entered sizes override starting estimates and survive a reload", () => {
  const starting = buildFitProfile(startingMeasurements).estimate;
  assert.equal(starting.dressShirt, "16 x 34/35");
  assert.equal(starting.waist, "31/32");
  assert.equal(starting.suit, "40L");

  const profile = parseFitProfile(
    JSON.stringify(
      buildFitProfile({
        ...startingMeasurements,
        knownDressShirtSize: "16×36-37",
        knownWaistSize: "32/33",
        knownSuitSize: "40L/42L",
        knownTopSize: "L/XL",
      }),
    ),
  );
  assert.ok(profile);
  assert.equal(profile.estimate.dressShirt, "16 x 36/37");
  assert.equal(profile.estimate.waist, "32/33");
  assert.equal(profile.estimate.suit, "40L / 42L");
  assert.equal(profile.estimate.alpha, "L/XL");
});

test("a saved shirt sleeve resolves legacy sleeve options and applies only fit options", () => {
  const shirt = product("Dress Shirt", [
    variant("short", { Size: "16", Color: "4/5" }),
    variant("long", { Size: "16", Color: "6/7" }),
  ]);
  const profile = buildFitProfile({ knownDressShirtSize: "16 x 36/37" });
  const recommendation = getProductFitRecommendation(shirt, profile);

  assert.deepEqual(getProductFitMatchesForProfile(shirt, profile), ["16 x 36/37"]);
  assert.equal(recommendation?.variantId, "long");
  assert.ok(recommendation);
  assert.deepEqual(applyProductFitRecommendation(shirt, { Color: "4/5" }, recommendation), {
    selectedOptions: { Size: "16", Color: "6/7" },
    clearedOptionNames: [],
  });
});

test("a saved shirt sleeve does not fall back to a different sleeve or collar", () => {
  const shirt = product("Dress Shirt", [
    variant("short", { Size: "16 x 34/35" }),
    variant("wrong-neck", { Size: "17 x 36/37" }),
    variant("long-sold-out", { Size: "16 x 36/37" }, false),
  ]);
  const profile = buildFitProfile({ knownDressShirtSize: "16 x 36/37" });

  assert.deepEqual(getProductFitMatchesForProfile(shirt, profile), []);
  assert.deepEqual(getProductFitRecommendation(shirt, profile), {
    label: "16 x 36/37",
    variantId: null,
  });
});

test("a combined neck and sleeve label is preferred over a single overlapping sleeve length", () => {
  const shirt = product("Dress Shirt", [
    variant("single", { Size: "16 x 36" }),
    variant("range", { Size: "16/36-37" }),
  ]);
  const profile = buildFitProfile({ knownDressShirtSize: "16 x 36/37" });

  assert.equal(getProductFitRecommendation(shirt, profile)?.variantId, "range");
});

test("using a shirt size with a separate sleeve option preserves the chosen color", () => {
  const shirt = product("Dress Shirt", [
    variant("navy", { Collar: "16", "Sleeve Length": "36/37", Color: "Navy" }),
    variant("black", { Collar: "16", "Sleeve Length": "36/37", Color: "Black" }),
  ]);
  const profile = buildFitProfile({ knownDressShirtSize: "16 x 36" });
  const recommendation = getProductFitRecommendation(shirt, profile);

  assert.ok(recommendation);
  assert.equal(recommendation.variantId, "navy");
  assert.deepEqual(applyProductFitRecommendation(shirt, { Color: "Black" }, recommendation), {
    selectedOptions: { Collar: "16", "Sleeve Length": "36/37", Color: "Black" },
    clearedOptionNames: [],
  });
});

test("both jacket sizes match in preference order with European conversion", () => {
  const profile = buildFitProfile({ knownSuitSize: "40L / 42L" });
  const both = product(
    "Sport Coat",
    [variant("second", { Size: "52", Length: "L" }), variant("first", { Size: "50", Length: "L" })],
    "Canali",
  );
  const secondOnly = product(
    "Sport Coat",
    [
      variant("wrong-length", { Size: "50", Length: "R" }),
      variant("second", { Size: "52", Length: "L" }),
    ],
    "Canali",
  );

  assert.deepEqual(getProductFitMatchesForProfile(both, profile), ["EU 50L", "EU 52L"]);
  assert.equal(getProductFitRecommendation(both, profile)?.variantId, "first");
  assert.equal(getProductFitRecommendation(secondOnly, profile)?.variantId, "second");
});

test("waist and letter-size alternatives match without suggesting nearby saved waist sizes", () => {
  const profile = buildFitProfile({ knownWaistSize: "32/33", knownTopSize: "L/XL" });
  const pants = product("Pants", [variant("31", { Size: "31" }), variant("33", { Size: "33" })]);
  const jeans = product("Jeans", [variant("31", { Size: "31" })]);
  const shirt = product("Casual Shirt", [variant("xl", { Size: "Extra Large" })]);

  assert.equal(getProductFitRecommendation(pants, profile)?.variantId, "33");
  assert.equal(getProductFitRecommendation(jeans, profile)?.variantId, null);
  assert.equal(getProductFitRecommendation(shirt, profile)?.variantId, "xl");
});

import assert from "node:assert/strict";
import test from "node:test";

import {
  FIT_PROFILE_STORAGE_KEY,
  SMART_FIT_ENABLED_STORAGE_KEY,
  buildFitProfile,
  getProductFitMatchesForProfile,
  normalizeFitProfileInput,
} from "@/lib/fit-profile";
import {
  getStoredSmartFit,
  saveSmartFitPreference,
  saveStoredFitProfile,
  subscribeToSmartFit,
} from "@/lib/fit-profile-storage";

test("manual sizes survive storage and notify active Smart Fit views", (context) => {
  const values = new Map<string, string>();
  const target = Object.assign(new EventTarget(), {
    localStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    },
  });
  const previousWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", { configurable: true, value: target });
  const changes: (string | null)[] = [];
  const unsubscribe = subscribeToSmartFit((key) => changes.push(key));
  context.after(() => {
    unsubscribe();
    if (previousWindow) Object.defineProperty(globalThis, "window", previousWindow);
    else Reflect.deleteProperty(globalThis, "window");
  });

  const input = normalizeFitProfileInput({
    heightFeet: "",
    heightInches: "",
    weightLbs: "",
    build: "",
    knownDressShirtSize: "15.5",
    knownSuitSize: "42L",
    knownWaistSize: "34",
  });
  assert.ok(input);
  saveStoredFitProfile(buildFitProfile(input));

  const { profile } = getStoredSmartFit();
  assert.equal(profile?.estimate.dressShirt, "15.5");
  assert.equal(profile?.estimate.suit, "42L");
  assert.equal(profile?.estimate.waist, "34");
  assert.equal(profile?.heightFeet, undefined);

  saveSmartFitPreference(false);
  assert.equal(getStoredSmartFit().enabled, false);
  values.set(SMART_FIT_ENABLED_STORAGE_KEY, "true");
  target.dispatchEvent(Object.assign(new Event("storage"), { key: SMART_FIT_ENABLED_STORAGE_KEY }));
  assert.equal(getStoredSmartFit().enabled, true);
  assert.deepEqual(changes, [
    FIT_PROFILE_STORAGE_KEY,
    SMART_FIT_ENABLED_STORAGE_KEY,
    SMART_FIT_ENABLED_STORAGE_KEY,
  ]);

  saveStoredFitProfile(null);
  assert.equal(getStoredSmartFit().profile, null);
});

test("a partial measurement can accompany a manual size without creating an estimate", () => {
  assert.equal(normalizeFitProfileInput({ heightFeet: "6" }), null);
  const input = normalizeFitProfileInput({ heightFeet: "6", shoeSize: "10.5" });
  assert.ok(input);
  const profile = buildFitProfile(input);
  assert.equal(profile.heightFeet, undefined);
  assert.equal(profile.estimate.suit, "");
  assert.equal(profile.estimate.shoe, "10.5");
});

test("a saved casual shirt size matches shirts sold in letter sizes", () => {
  const money = { amount: "100.00", currencyCode: "USD" };
  const profile = buildFitProfile({ knownTopSize: "M", knownDressShirtSize: "15.5" });
  const matches = getProductFitMatchesForProfile(
    {
      title: "Casual Shirt",
      vendor: "Eton",
      productType: "Shirt",
      tags: [],
      collections: [],
      variants: [
        {
          id: "medium",
          title: "Medium",
          availableForSale: true,
          price: money,
          compareAtPrice: null,
          selectedOptions: [{ name: "Size", value: "Medium" }],
        },
      ],
    },
    profile,
  );

  assert.deepEqual(matches, ["Medium"]);
});

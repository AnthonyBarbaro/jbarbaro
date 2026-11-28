import { getProductOptionPresentation } from "@/lib/shopify/product-option-presentation";
import type { ShopifyProduct, ShopifyProductVariant } from "@/lib/shopify/types";

export const FIT_PROFILE_STORAGE_KEY = "jbarbaro_fit_profile_v1";
export const SMART_FIT_ENABLED_STORAGE_KEY = "jbarbaro_smart_fit_enabled_v1";

export function isSmartFitPreferenceEnabled(value: string | null) {
  return value !== "false";
}

export type FitBuild = "slim" | "average" | "athletic" | "broad" | "full";

export type FitProfileInput = {
  heightFeet?: number;
  heightInches?: number;
  weightLbs?: number;
  build?: FitBuild;
  knownSuitSize?: string;
  knownTopSize?: string;
  knownDressShirtSize?: string;
  knownWaistSize?: string;
  shoeSize?: string;
};

export type FitEstimate = {
  suit: string;
  jacketChest: number;
  jacketLength: "S" | "R" | "L" | "XL";
  alpha: string;
  dressShirt: string;
  waist: string;
  shoe?: string;
  notes: string[];
};

export type FitProfile = FitProfileInput & {
  updatedAt: string;
  estimate: FitEstimate;
  recommendedSizes: string[];
};

export type ProductSizeKind = "waist" | "suit" | "shirt" | "shoe" | "top";
export type SuitSizeSystem = "US" | "EU";
export type FitProduct = Pick<
  ShopifyProduct,
  "title" | "vendor" | "productType" | "tags" | "collections" | "variants"
>;

export type ProductFitRecommendation = {
  label: string;
  variantId: string | null;
  shirtOptionNames?: string[];
  suit?: {
    savedLabel: string;
    productSizeSystem: SuitSizeSystem;
    converted: boolean;
    lengthOffered: boolean;
  };
};

const buildLabels: Record<FitBuild, string> = {
  slim: "Slim",
  average: "Average",
  athletic: "Athletic",
  broad: "Broad",
  full: "Full",
};

const jacketLengthLabels: Record<FitEstimate["jacketLength"], string[]> = {
  S: ["S", "Short"],
  R: ["R", "Regular"],
  L: ["L", "Long"],
  XL: ["XL", "Extra Long"],
};
const fitBuildValues: FitBuild[] = ["slim", "average", "athletic", "broad", "full"];
const alphaSizeAliases = new Map(
  [
    ["XS", "X-Small", "Extra Small"],
    ["S", "Small"],
    ["M", "Medium"],
    ["L", "Large"],
    ["XL", "X-Large", "Extra Large"],
    ["XXL", "2XL", "XX-Large", "Double Extra Large"],
  ].flatMap((names) => names.map((name) => [normalizeSizeToken(name), names] as const)),
);
// These makers use the EU jacket scale in the verified Shopify sport-coat inventory.
// New products should prefer an explicit "Sizing: EU" tag instead of relying on this fallback.
const verifiedEuropeanJacketVendors = new Set(["canali", "latorre", "sand triluxe apparel group"]);

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function roundToEven(value: number) {
  return Math.round(value / 2) * 2;
}

function roundToHalf(value: number) {
  return Math.round(value * 2) / 2;
}

function cleanKnownSize(value?: string) {
  const trimmed = value?.trim();

  if (!trimmed || /nan|undefined|null/i.test(trimmed)) {
    return undefined;
  }

  return trimmed;
}

function cleanStoredSize(value: unknown) {
  return typeof value === "string" ? cleanKnownSize(value) : undefined;
}

function splitSizeOptions(value: string) {
  return value
    .split("/")
    .map((size) => size.trim())
    .filter(Boolean);
}

function parseDressShirtSize(value: string) {
  const match = value
    .trim()
    .match(
      /^(\d+(?:\.\d+)?)\s*(?:[x×]|\/(?=\s*\d+(?:\.\d+)?\s*[-–]))\s*(\d+(?:\.\d+)?(?:\s*[/–-]\s*\d+(?:\.\d+)?)?)$/i,
    );
  return match ? { neck: match[1], sleeve: match[2].replace(/\s*[/–-]\s*/g, "/") } : null;
}

function isFitBuild(value: unknown): value is FitBuild {
  return typeof value === "string" && fitBuildValues.includes(value as FitBuild);
}

function toFiniteNumber(value: unknown) {
  if (value === "" || value === null || typeof value === "undefined") {
    return null;
  }

  const numberValue = Number(value);

  return Number.isFinite(numberValue) ? numberValue : null;
}

export function normalizeFitProfileInput(value: unknown): FitProfileInput | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const profile = value as Record<string, unknown>;
  const heightFeet = toFiniteNumber(profile.heightFeet);
  const heightInches = toFiniteNumber(profile.heightInches);
  const weightLbs = toFiniteNumber(profile.weightLbs);
  const knownSuitSize = cleanStoredSize(profile.knownSuitSize);
  const knownTopSize = cleanStoredSize(profile.knownTopSize);
  const knownDressShirtSize = cleanStoredSize(profile.knownDressShirtSize);
  const knownWaistSize = cleanStoredSize(profile.knownWaistSize);
  const shoeSize = cleanStoredSize(profile.shoeSize);
  const storedBuild = isFitBuild(profile.build) ? profile.build : undefined;
  const hasKnownSize = Boolean(
    knownSuitSize || knownTopSize || knownDressShirtSize || knownWaistSize || shoeSize,
  );
  const hasCompleteMeasurements =
    heightFeet !== null &&
    heightInches !== null &&
    weightLbs !== null &&
    Number.isInteger(heightFeet) &&
    Number.isInteger(heightInches) &&
    heightFeet >= 4 &&
    heightFeet <= 7 &&
    heightInches >= 0 &&
    heightInches <= 11 &&
    weightLbs >= 95 &&
    weightLbs <= 340 &&
    Boolean(storedBuild);

  if (!hasCompleteMeasurements && !hasKnownSize) {
    return null;
  }

  return {
    ...(hasCompleteMeasurements
      ? {
          heightFeet,
          heightInches,
          weightLbs,
          build: storedBuild,
        }
      : {}),
    knownSuitSize,
    knownTopSize,
    knownDressShirtSize,
    knownWaistSize,
    shoeSize,
  };
}

export function getHeightInches(input: { heightFeet: number; heightInches: number }) {
  return input.heightFeet * 12 + input.heightInches;
}

export function normalizeSizeToken(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9.]+/g, "");
}

export function isSuitSizingProduct(product: FitProduct) {
  const productText = [
    product.title,
    product.productType,
    ...product.collections.map((collection) => collection.title),
  ]
    .join(" ")
    .toLowerCase();

  return (
    !/\b(?:dress|tux|tuxedo)?\s*shirts?\b/.test(productText) &&
    /suit|tuxedo|jacket|blazer|sport coat|overcoat/.test(productText)
  );
}

export function getProductSizeKind(product: FitProduct): ProductSizeKind {
  const productText = [
    product.title,
    product.productType,
    ...product.collections.map((collection) => collection.title),
  ]
    .join(" ")
    .toLowerCase();

  if (/\b(?:pants?|trousers?|denim|jeans?|shorts)\b/.test(productText)) {
    return "waist";
  }

  if (isSuitSizingProduct(product)) {
    return "suit";
  }

  if (/dress shirt|shirt/.test(productText)) {
    return "shirt";
  }

  if (/shoe|loafer|sneaker|boot|footwear/.test(productText)) {
    return "shoe";
  }

  return "top";
}

export function normalizeJacketLength(value: string) {
  const normalizedValue = value
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

  if (normalizedValue === "s" || normalizedValue === "short") return "S";
  if (normalizedValue === "r" || normalizedValue === "regular") return "R";
  if (
    normalizedValue === "l" ||
    normalizedValue === "long" ||
    normalizedValue === "t" ||
    normalizedValue === "tall"
  ) {
    return "L";
  }
  if (
    normalizedValue === "xl" ||
    normalizedValue === "extralong" ||
    normalizedValue === "xt" ||
    normalizedValue === "extratall"
  ) {
    return "XL";
  }

  return null;
}

export function parseSuitSize(value: string) {
  const trimmedValue = value.trim();
  const sizeSystem = /^(?:EU|EUR|European)(?=\s|\d)/i.test(trimmedValue)
    ? "EU"
    : /^(?:US|USA|American)(?=\s|\d)/i.test(trimmedValue)
      ? "US"
      : null;
  const normalizedValue = value
    .trim()
    .replace(/^(?:US|USA|American|EU|EUR|European)(?=\s|\d)\s*/i, "")
    .replace(/extra[\s_-]*long/i, "XL")
    .replace(/extra[\s_-]*tall/i, "XL")
    .replace(/short/i, "S")
    .replace(/regular/i, "R")
    .replace(/tall/i, "L")
    .replace(/long/i, "L")
    .replace(/\s+/g, "");
  const match = normalizedValue.match(/^(\d+(?:\.\d+)?)(XL|S|R|L)$/i);

  if (!match?.[1] || !match[2]) {
    return null;
  }

  return {
    chest: match[1],
    length: match[2].toUpperCase() as FitEstimate["jacketLength"],
    label: `${match[1]}${match[2].toUpperCase()}`,
    sizeSystem,
  };
}

function getProductJacketLengthOptionNames(product: FitProduct) {
  const optionValues = new Map<string, Set<string>>();

  for (const variant of product.variants) {
    for (const option of variant.selectedOptions) {
      if (option.name.toLowerCase().includes("size")) {
        continue;
      }

      const values = optionValues.get(option.name) ?? new Set<string>();
      values.add(option.value);
      optionValues.set(option.name, values);
    }
  }

  return new Set(
    Array.from(optionValues.entries())
      .filter(
        ([name, values]) =>
          name.toLowerCase().includes("length") ||
          (values.size > 1 && Array.from(values).every((value) => normalizeJacketLength(value))),
      )
      .map(([name]) => name),
  );
}

export function isProductJacketLengthOption(product: FitProduct, optionName: string) {
  return getProductJacketLengthOptionNames(product).has(optionName);
}

export function getVariantJacketLengthValue(
  variant: ShopifyProductVariant,
  lengthOptionNames = new Set<string>(),
) {
  for (const option of variant.selectedOptions) {
    if (!option.name.toLowerCase().includes("length") && !lengthOptionNames.has(option.name)) {
      continue;
    }

    const length = normalizeJacketLength(option.value);

    if (length) {
      return length;
    }
  }

  return null;
}

function parsePlainNumericJacketSize(value: string) {
  const normalizedValue = value
    .trim()
    .replace(/^(?:US|USA|American|EU|EUR|European)(?=\s|\d)\s*/i, "")
    .trim();

  return /^\d+(?:\.\d+)?$/.test(normalizedValue) ? normalizedValue : null;
}

function getVariantSuitSize(variant: ShopifyProductVariant, lengthOptionNames = new Set<string>()) {
  const sizeValue = getVariantSizeValue(variant);

  if (!sizeValue) {
    return null;
  }

  const combinedSize = parseSuitSize(sizeValue);
  const chest = combinedSize?.chest ?? parsePlainNumericJacketSize(sizeValue);

  if (!chest) {
    return null;
  }

  return {
    chest,
    length: combinedSize?.length ?? getVariantJacketLengthValue(variant, lengthOptionNames),
  };
}

function hasSizingMarker(product: FitProduct, system: SuitSizeSystem) {
  const markerText = [
    ...product.tags,
    ...product.variants.flatMap((variant) => variant.selectedOptions.map((option) => option.name)),
  ].join(" ");
  const marker =
    system === "EU"
      ? /(?:size|sizing)(?:\s*system)?\s*[:=_-]?\s*(?:eu|eur|european)\b|\b(?:eu|eur|european)\s*(?:size|sizing)\b/i
      : /(?:size|sizing)(?:\s*system)?\s*[:=_-]?\s*(?:us|usa|american)\b|\b(?:us|usa|american)\s*(?:size|sizing)\b/i;

  return marker.test(markerText);
}

function hasEuropeanSportCoatScale(product: FitProduct) {
  const isSportCoat =
    product.productType.trim().toLowerCase() === "sport coat" ||
    product.collections.some((collection) => collection.handle.toLowerCase() === "sport-jacket") ||
    product.tags.some((tag) => tag.replace(/\s+/g, "").toLowerCase() === "producttype:sportcoat");

  if (!isSportCoat || !verifiedEuropeanJacketVendors.has(product.vendor.trim().toLowerCase())) {
    return false;
  }

  const sizeValues = Array.from(
    new Set(
      product.variants.map(getVariantSizeValue).filter((value): value is string => Boolean(value)),
    ),
  );
  const numericSizes = sizeValues.map((value) =>
    /^\d+$/.test(value.trim()) ? Number(value) : Number.NaN,
  );

  return (
    numericSizes.length > 0 &&
    numericSizes.every(
      (size) => Number.isInteger(size) && size >= 46 && size <= 66 && size % 2 === 0,
    )
  );
}

export function getProductSuitSizeSystem(product: FitProduct): SuitSizeSystem | null {
  if (!isSuitSizingProduct(product)) {
    return null;
  }

  if (hasSizingMarker(product, "US")) {
    return "US";
  }

  if (hasSizingMarker(product, "EU") || hasEuropeanSportCoatScale(product)) {
    return "EU";
  }

  return "US";
}

export function productOffersJacketLength(product: FitProduct) {
  const lengthOptionNames = getProductJacketLengthOptionNames(product);

  return product.variants.some((variant) =>
    Boolean(getVariantSuitSize(variant, lengthOptionNames)?.length),
  );
}

export function convertUsJacketChestToEu(value: string) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return null;
  }

  return String(numericValue + 10);
}

function convertEuJacketChestToUs(value: string) {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return null;
  }

  return String(numericValue - 10);
}

export function getUsJacketEquivalentLabel(value: string) {
  const combinedSize = parseSuitSize(value);
  const chest = combinedSize?.chest ?? parsePlainNumericJacketSize(value);
  const usChest = chest ? convertEuJacketChestToUs(chest) : null;

  if (!usChest) {
    return null;
  }

  return `US ${usChest}${combinedSize?.length ?? ""}`;
}

function resolveProductSuitFit(product: FitProduct, suitSize: string, availableOnly = true) {
  if (getProductSizeKind(product) !== "suit") {
    return null;
  }

  const savedSize = parseSuitSize(suitSize);
  const productSizeSystem = getProductSuitSizeSystem(product);

  if (!savedSize || !productSizeSystem) {
    return null;
  }

  const savedUsChest =
    savedSize.sizeSystem === "EU" ? convertEuJacketChestToUs(savedSize.chest) : savedSize.chest;

  if (!savedUsChest) {
    return null;
  }

  const normalizedSavedSize = {
    ...savedSize,
    chest: savedUsChest,
    label: `${savedUsChest}${savedSize.length}`,
    sizeSystem: "US" as const,
  };
  const productChest =
    productSizeSystem === "EU" ? convertUsJacketChestToEu(savedUsChest) : savedUsChest;

  if (!productChest) {
    return null;
  }

  const lengthOptionNames = getProductJacketLengthOptionNames(product);
  const lengthOffered = product.variants.some((variant) =>
    Boolean(getVariantSuitSize(variant, lengthOptionNames)?.length),
  );
  const variant =
    product.variants.find((candidate) => {
      const candidateSize = getVariantSuitSize(candidate, lengthOptionNames);

      return (
        (!availableOnly || candidate.availableForSale) &&
        candidateSize?.chest === productChest &&
        (!lengthOffered || candidateSize.length === normalizedSavedSize.length)
      );
    }) ?? null;
  const productLabel = `${productSizeSystem === "EU" ? "EU " : ""}${productChest}${
    lengthOffered ? normalizedSavedSize.length : ""
  }`;

  return {
    savedSize: normalizedSavedSize,
    productLabel,
    productSizeSystem,
    lengthOffered,
    variant,
  };
}

function resolveProductSuitSizes(product: FitProduct, suitSize: string, availableOnly = true) {
  return splitSizeOptions(suitSize)
    .map((size) => resolveProductSuitFit(product, size, availableOnly))
    .filter((fit) => fit !== null);
}

export function findProductSuitVariant(
  product: FitProduct,
  suitSize: string,
  availableOnly = true,
) {
  return (
    resolveProductSuitSizes(product, suitSize, availableOnly).find((fit) => fit.variant)?.variant ??
    null
  );
}

function getJacketLength(heightInches: number): FitEstimate["jacketLength"] {
  if (heightInches <= 67) {
    return "S";
  }

  if (heightInches <= 71) {
    return "R";
  }

  if (heightInches <= 75) {
    return "L";
  }

  return "XL";
}

function getAlphaSize(chest: number) {
  if (chest <= 36) {
    return "S";
  }

  if (chest <= 39) {
    return "M";
  }

  if (chest <= 41) {
    return "M/L";
  }

  if (chest <= 44) {
    return "L";
  }

  if (chest <= 46) {
    return "L/XL";
  }

  if (chest <= 50) {
    return "XL";
  }

  return "XXL";
}

function getRecommendedSizes(estimate: FitEstimate) {
  const sizes = new Set<string>();
  for (const suitSize of splitSizeOptions(estimate.suit)) {
    sizes.add(suitSize);
    const parsed = parseSuitSize(suitSize);
    if (parsed) {
      sizes.add(parsed.chest);
      for (const label of jacketLengthLabels[parsed.length]) {
        sizes.add(`${parsed.chest}${label}`);
        sizes.add(`${parsed.chest} ${label}`);
      }
    }
  }

  for (const size of getAlphaSizeAliases(estimate.alpha)) sizes.add(size);

  for (const neck of splitSizeOptions(
    parseDressShirtSize(estimate.dressShirt)?.neck ?? estimate.dressShirt,
  )) {
    if (neck.trim()) {
      sizes.add(neck.trim());
    }
  }

  for (const waist of estimate.waist.split("/")) {
    if (waist.trim()) {
      sizes.add(waist.trim());
    }
  }

  if (estimate.shoe) {
    sizes.add(estimate.shoe);
    sizes.add(`US ${estimate.shoe}`);
  }

  return Array.from(sizes);
}

export function buildFitProfile(input: FitProfileInput): FitProfile {
  const hasCompleteMeasurements =
    typeof input.heightFeet === "number" &&
    typeof input.heightInches === "number" &&
    typeof input.weightLbs === "number" &&
    Boolean(input.build);
  const resolvedBuild = input.build ?? "average";
  const heightInches = hasCompleteMeasurements
    ? getHeightInches({
        heightFeet: input.heightFeet!,
        heightInches: input.heightInches!,
      })
    : 0;
  const normalizedWeight = hasCompleteMeasurements ? clamp(input.weightLbs!, 95, 340) : 0;
  const buildChestAdjustments: Record<FitBuild, number> = {
    slim: 0,
    average: 1,
    athletic: 1.5,
    broad: 2.5,
    full: 3.5,
  };
  const buildWaistAdjustments: Record<FitBuild, number> = {
    slim: 0.5,
    average: 1.5,
    athletic: 1,
    broad: 2,
    full: 3,
  };
  const buildNeckAdjustments: Record<FitBuild, number> = {
    slim: 0,
    average: 0.25,
    athletic: 0.25,
    broad: 0.5,
    full: 0.75,
  };
  const chest = hasCompleteMeasurements
    ? clamp(
        roundToEven(
          heightInches * 0.28 + normalizedWeight * 0.095 + buildChestAdjustments[resolvedBuild],
        ),
        34,
        58,
      )
    : 0;
  const jacketLength = hasCompleteMeasurements ? getJacketLength(heightInches) : "R";
  const neck = hasCompleteMeasurements
    ? clamp(roundToHalf(14 + (chest - 34) * 0.25 + buildNeckAdjustments[resolvedBuild]), 14, 22)
    : 0;
  const sleeve = hasCompleteMeasurements
    ? heightInches >= 75
      ? "35/36"
      : heightInches >= 72
        ? "34/35"
        : heightInches >= 69
          ? "33/34"
          : "32/33"
    : "";
  const waistPrimary = hasCompleteMeasurements
    ? clamp(
        Math.round(
          normalizedWeight * 0.15 + heightInches * 0.035 + buildWaistAdjustments[resolvedBuild],
        ),
        28,
        54,
      )
    : 0;
  const waist = hasCompleteMeasurements ? `${waistPrimary}/${Math.min(56, waistPrimary + 1)}` : "";
  const knownSuitSizes = splitSizeOptions(cleanKnownSize(input.knownSuitSize) ?? "").map((size) => {
    const parsed = parseSuitSize(size);
    if (!parsed) return size;
    const usChest =
      parsed.sizeSystem === "EU" ? convertEuJacketChestToUs(parsed.chest) : parsed.chest;
    return usChest ? `${usChest}${parsed.length}` : size;
  });
  const knownSuitSize = knownSuitSizes.join(" / ") || undefined;
  const knownTopSize = cleanKnownSize(input.knownTopSize);
  const enteredDressShirtSize = cleanKnownSize(input.knownDressShirtSize);
  const shirtMeasurements = parseDressShirtSize(enteredDressShirtSize ?? "");
  const knownDressShirtSize = shirtMeasurements
    ? `${shirtMeasurements.neck} x ${shirtMeasurements.sleeve}`
    : enteredDressShirtSize;
  const knownWaistSize = cleanKnownSize(input.knownWaistSize);
  const shoeSize = cleanKnownSize(input.shoeSize);
  const suitSizes = knownSuitSizes.map((size) =>
    /^\d+(?:\.\d+)?$/.test(size) ? `${size}${jacketLength}` : size,
  );
  const primarySuit = parseSuitSize(suitSizes[0] ?? "");
  const estimate: FitEstimate = {
    suit: suitSizes.join(" / ") || (chest > 0 ? `${chest}${jacketLength}` : ""),
    jacketChest: primarySuit ? Number(primarySuit.chest) : chest,
    jacketLength: primarySuit?.length ?? jacketLength,
    alpha: knownTopSize || (chest > 0 ? getAlphaSize(chest) : ""),
    dressShirt:
      knownDressShirtSize ||
      (neck > 0 ? `${neck % 1 === 0 ? neck.toFixed(0) : neck.toFixed(1)} x ${sleeve}` : ""),
    waist: knownWaistSize || waist,
    shoe: shoeSize,
    notes: [
      "This is a starting point, not a final tailoring measurement.",
      ...(input.build ? [`Build selected: ${buildLabels[input.build]}.`] : []),
      ...(knownSuitSize || knownTopSize || knownDressShirtSize || knownWaistSize
        ? ["Known sizes override estimated sizes when provided."]
        : []),
    ],
  };

  return {
    ...input,
    knownSuitSize,
    knownTopSize,
    knownDressShirtSize,
    knownWaistSize,
    shoeSize,
    updatedAt: new Date().toISOString(),
    estimate,
    recommendedSizes: getRecommendedSizes(estimate),
  };
}

export function parseFitProfile(value: string | null): FitProfile | null {
  if (!value) {
    return null;
  }

  try {
    const normalizedInput = normalizeFitProfileInput(JSON.parse(value));

    return normalizedInput ? buildFitProfile(normalizedInput) : null;
  } catch {
    return null;
  }
}

export function getMatchingProfileSizes(availableSizes: string[], profile: FitProfile | null) {
  if (!profile) {
    return [];
  }

  const targetTokens = new Set(profile.recommendedSizes.map(normalizeSizeToken));

  return availableSizes.filter((size) => targetTokens.has(normalizeSizeToken(size)));
}

export function getVariantSizeValue(variant: Pick<ShopifyProductVariant, "selectedOptions">) {
  return (
    variant.selectedOptions.find((option) => option.name.toLowerCase().includes("size"))?.value ??
    null
  );
}

export function getProductFitMatches(product: FitProduct, fitSizes: string[]) {
  if (fitSizes.length === 0) {
    return [];
  }

  const fitTokens = new Set(fitSizes.map(normalizeSizeToken));
  const matches = product.variants
    .filter((variant) => variant.availableForSale)
    .map(getVariantSizeValue)
    .filter((value): value is string => Boolean(value))
    .filter((value) => fitTokens.has(normalizeSizeToken(value)));

  return Array.from(new Set(matches));
}

function getAlphaSizeAliases(value: string) {
  const sizes = new Set<string>();

  for (const size of splitSizeOptions(value)) {
    sizes.add(size);
    for (const alias of alphaSizeAliases.get(normalizeSizeToken(size)) ?? []) sizes.add(alias);
  }

  return Array.from(sizes);
}

export function getProfileSizesForProduct(product: FitProduct, profile: FitProfile) {
  const kind = getProductSizeKind(product);

  if (kind === "waist") {
    return profile.estimate.waist
      .split("/")
      .map((size) => size.trim())
      .filter(Boolean);
  }

  if (kind === "suit") {
    const chestSizes = splitSizeOptions(profile.estimate.suit).flatMap((size) => {
      const suitSize = parseSuitSize(size);
      return suitSize ? [suitSize.chest] : [];
    });
    return chestSizes.length > 0
      ? chestSizes
      : profile.estimate.jacketChest > 0
        ? [String(profile.estimate.jacketChest)]
        : [];
  }

  if (kind === "shirt") {
    const neckSizes = splitSizeOptions(
      parseDressShirtSize(profile.estimate.dressShirt)?.neck ?? profile.estimate.dressShirt,
    );
    return [...neckSizes, ...getAlphaSizeAliases(profile.estimate.alpha)];
  }

  if (kind === "shoe") {
    return profile.estimate.shoe ? [profile.estimate.shoe, `US ${profile.estimate.shoe}`] : [];
  }

  return getAlphaSizeAliases(profile.estimate.alpha);
}

function getKnownDressShirtMatches(product: FitProduct, profile: FitProfile) {
  const requested = parseDressShirtSize(profile.knownDressShirtSize ?? "");
  if (!requested) return null;

  const requestedSleeves = splitSizeOptions(requested.sleeve).map(Number);
  const presentation = getProductOptionPresentation(product);
  const variantsWithSleeves = product.variants.flatMap((variant) => {
    const neckOption =
      variant.selectedOptions.find((option) =>
        /\b(?:neck|collar)\b/i.test(presentation.getLabel(option.name)),
      ) ??
      variant.selectedOptions.find(
        (option) =>
          /size/i.test(option.name) && !/\bsleeve\b/i.test(presentation.getLabel(option.name)),
      );
    if (!neckOption) return [];

    const sleeveOption = variant.selectedOptions.find((option) =>
      /\bsleeve\b/i.test(presentation.getLabel(option.name)),
    );
    const combined = parseDressShirtSize(neckOption.value);
    const sleeve =
      combined?.sleeve ??
      (sleeveOption
        ? presentation
            .getValue(sleeveOption.name, sleeveOption.value)
            .replace(/\s*[/–-]\s*/g, "/")
            .trim()
        : "");
    if (!sleeve) return [];

    return [
      {
        variant,
        neck: combined?.neck ?? neckOption.value,
        sleeve,
        optionNames: [neckOption.name, ...(sleeveOption ? [sleeveOption.name] : [])],
      },
    ];
  });
  if (variantsWithSleeves.length === 0) return null;

  return variantsWithSleeves.filter(({ variant, neck, sleeve }) => {
    if (!variant.availableForSale || Number(neck) !== Number(requested.neck)) return false;
    const sleeves = splitSizeOptions(sleeve).map(Number);
    return sleeves.length === 1
      ? requestedSleeves.includes(sleeves[0])
      : requestedSleeves.length === 1
        ? sleeves.includes(requestedSleeves[0])
        : sleeves.length === requestedSleeves.length &&
          sleeves.every((size) => requestedSleeves.includes(size));
  });
}

export function getProductFitMatchesForProfile(product: FitProduct, profile: FitProfile) {
  const kind = getProductSizeKind(product);
  if (kind === "suit") {
    const fits = resolveProductSuitSizes(product, profile.estimate.suit);
    return Array.from(new Set(fits.flatMap((fit) => (fit.variant ? [fit.productLabel] : []))));
  }

  if (kind === "shirt") {
    const matches = getKnownDressShirtMatches(product, profile);
    if (matches) {
      return Array.from(new Set(matches.map(({ neck, sleeve }) => `${neck} x ${sleeve}`)));
    }
  }

  return getProductFitMatches(product, getProfileSizesForProduct(product, profile));
}

function getNumericTarget(profile: FitProfile, kind: ProductSizeKind) {
  if (kind === "waist") {
    return Number.parseFloat(profile.estimate.waist.split("/")[0] ?? "");
  }

  if (kind === "suit") {
    return profile.estimate.jacketChest;
  }

  if (kind === "shirt") {
    return Number.parseFloat(profile.estimate.dressShirt);
  }

  if (kind === "shoe") {
    return Number.parseFloat(profile.estimate.shoe ?? "");
  }

  return Number.NaN;
}

export function getProductFitRecommendation(
  product: FitProduct,
  profile: FitProfile,
): ProductFitRecommendation | null {
  const sizeKind = getProductSizeKind(product);

  if (sizeKind === "suit") {
    const fits = resolveProductSuitSizes(product, profile.estimate.suit);
    const resolution = fits.find((fit) => fit.variant) ?? fits[0];

    if (!resolution) {
      return null;
    }

    return {
      label: resolution.productLabel,
      variantId: resolution.variant?.id ?? null,
      suit: {
        savedLabel: `US ${resolution.savedSize.label}`,
        productSizeSystem: resolution.productSizeSystem,
        converted: resolution.productSizeSystem === "EU",
        lengthOffered: resolution.lengthOffered,
      },
    };
  }

  if (sizeKind === "shirt") {
    const matches = getKnownDressShirtMatches(product, profile);
    if (matches) {
      const match =
        matches.find(({ neck, sleeve }) => `${neck} x ${sleeve}` === profile.knownDressShirtSize) ??
        matches[0];
      return match
        ? {
            label: `${match.neck} x ${match.sleeve}`,
            variantId: match.variant.id,
            shirtOptionNames: match.optionNames,
          }
        : { label: profile.estimate.dressShirt, variantId: null };
    }
  }

  const exactMatches = getProductFitMatches(product, getProfileSizesForProduct(product, profile));
  const exactSize = exactMatches[0];

  if (exactSize) {
    const exactVariant = product.variants.find(
      (variant) => variant.availableForSale && getVariantSizeValue(variant) === exactSize,
    );

    if (exactVariant) {
      return {
        label: exactSize,
        variantId: exactVariant.id,
      };
    }
  }

  const knownSize = {
    waist: profile.knownWaistSize,
    shirt: profile.knownDressShirtSize,
    shoe: profile.shoeSize,
    top: profile.knownTopSize,
  }[sizeKind];
  if (knownSize) return { label: knownSize, variantId: null };

  const target = getNumericTarget(profile, sizeKind);

  if (!Number.isFinite(target)) {
    return null;
  }

  const numericSizes = Array.from(
    new Map(
      product.variants
        .filter((variant) => variant.availableForSale)
        .map(getVariantSizeValue)
        .filter((value): value is string => Boolean(value))
        .map((value) => [value, Number.parseFloat(value)] as const)
        .filter(([, numericValue]) => Number.isFinite(numericValue)),
    ).entries(),
  ).map(([value, numericValue]) => ({ value, number: numericValue }));

  const closestSize = numericSizes.sort(
    (left, right) => Math.abs(left.number - target) - Math.abs(right.number - target),
  )[0]?.value;
  const closestVariant = closestSize
    ? product.variants.find(
        (variant) => variant.availableForSale && getVariantSizeValue(variant) === closestSize,
      )
    : null;

  return closestSize && closestVariant
    ? {
        label: closestSize,
        variantId: closestVariant.id,
      }
    : null;
}

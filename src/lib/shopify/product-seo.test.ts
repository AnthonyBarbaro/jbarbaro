import assert from "node:assert/strict";
import test from "node:test";

import { getProductOffer, getProductSearchDescription } from "@/lib/shopify/product-seo";
import type { ShopifyProduct, ShopifyProductVariant } from "@/lib/shopify/types";

const url = "https://jbarbaro.com/shop/test-shirt";
const price = { amount: "200.00", currencyCode: "USD" };
const higherPrice = { amount: "245.00", currencyCode: "USD" };

const shirt: ShopifyProduct = {
  id: "test-shirt",
  handle: "test-shirt",
  title: "Eton Test Shirt",
  createdAt: "2026-01-15T00:00:00Z",
  description: "A dress shirt with a cutaway collar.",
  descriptionHtml: "",
  vendor: "Eton",
  productType: "Dress Shirt",
  tags: [],
  reviewSummary: null,
  featuredImage: null,
  images: [],
  collections: [],
  priceRange: { minVariantPrice: price, maxVariantPrice: price },
  variants: [],
};

function variant(
  size: string,
  overrides: Partial<ShopifyProductVariant> = {},
): ShopifyProductVariant {
  return {
    id: size,
    title: size,
    price,
    availableForSale: true,
    compareAtPrice: null,
    selectedOptions: [{ name: "Size", value: size }],
    ...overrides,
  };
}

test("an equal-price product uses one offer and preserves backorder availability", () => {
  const product = {
    ...shirt,
    variants: [
      variant("M", { availableForSale: false }),
      variant("L", { currentlyNotInStock: true }),
    ],
  };
  assert.deepEqual(getProductOffer(product, url), {
    "@type": "Offer",
    priceCurrency: "USD",
    price: "200.00",
    availability: "https://schema.org/BackOrder",
    url,
  });
});

test("a product with unselected sizes and different variant prices uses a price range", () => {
  const product = {
    ...shirt,
    priceRange: { minVariantPrice: price, maxVariantPrice: higherPrice },
    variants: [variant("M"), variant("L", { price: higherPrice })],
  };
  assert.deepEqual(getProductOffer(product, url), {
    "@type": "AggregateOffer",
    priceCurrency: "USD",
    lowPrice: "200.00",
    highPrice: "245.00",
    url,
  });
});

test("search descriptions prefer merchant copy and fall back to the storefront product name", () => {
  assert.equal(
    getProductSearchDescription({
      ...shirt,
      description: " A dress shirt\nwith a cutaway collar. ",
    }),
    shirt.description,
  );
  assert.match(getProductSearchDescription({ ...shirt, description: "" }), /Eton Test Shirt/);
});

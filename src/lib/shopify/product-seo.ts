import {
  findProductSelectedVariant,
  getInitialProductOptions,
} from "@/lib/shopify/product-option-selection";
import type { ShopifyProduct } from "@/lib/shopify/types";

export function getProductSearchDescription(
  product: Pick<ShopifyProduct, "title" | "description">,
) {
  const description = product.description.replace(/\s+/g, " ").trim();
  if (!description) {
    return `Explore ${product.title} at J. Barbaro Clothiers. View photos, pricing, and available options in the online shop.`;
  }

  if (description.length <= 160) return description;
  const cut = description.lastIndexOf(" ", 159);
  return `${description.slice(0, cut > 0 ? cut : 159).trimEnd()}…`;
}

export function getProductOffer(product: ShopifyProduct, url: string) {
  const selected = findProductSelectedVariant(product, getInitialProductOptions(product));
  const { minVariantPrice, maxVariantPrice } = product.priceRange;
  if (!selected && Number(minVariantPrice.amount) !== Number(maxVariantPrice.amount)) {
    return {
      "@type": "AggregateOffer",
      priceCurrency: minVariantPrice.currencyCode,
      lowPrice: minVariantPrice.amount,
      highPrice: maxVariantPrice.amount,
      url,
    };
  }

  const variants = selected ? [selected] : product.variants;
  if (!variants.length) return undefined;
  const price = selected?.price ?? minVariantPrice;
  const inStock = variants.some(
    (variant) => variant.availableForSale && !variant.currentlyNotInStock,
  );
  const canBackorder = variants.some((variant) => variant.availableForSale);
  return {
    "@type": "Offer",
    priceCurrency: price.currencyCode,
    price: price.amount,
    availability: `https://schema.org/${inStock ? "InStock" : canBackorder ? "BackOrder" : "OutOfStock"}`,
    url,
  };
}

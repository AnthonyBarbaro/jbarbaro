import type { ShopifyCatalogProduct, ShopifyProduct } from "@/lib/shopify/types";

export function toCatalogProduct(product: ShopifyProduct): ShopifyCatalogProduct {
  const {
    id,
    handle,
    title,
    createdAt,
    vendor,
    productType,
    tags,
    featuredImage,
    collections,
    priceRange,
    variants,
  } = product;
  const secondaryImage =
    product.images.find((image) => image.url !== featuredImage?.url) ?? product.images[1];

  return {
    id,
    handle,
    title,
    createdAt,
    vendor,
    productType,
    tags,
    featuredImage,
    images: secondaryImage ? [secondaryImage] : [],
    collections,
    priceRange,
    variants,
  };
}

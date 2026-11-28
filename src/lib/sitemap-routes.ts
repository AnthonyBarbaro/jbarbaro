import type { MetadataRoute } from "next";

import { brands } from "@/data/brands";
import { locations } from "@/data/locations";
import { getCollection } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";
import { getShopBrands } from "@/lib/shopify/brands";
import { getMenCategoryRoutes } from "@/lib/shopify/men-categories";
import { getAllShopProductPreviews } from "@/lib/shopify/products";

export async function getSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "/",
    "/about",
    "/about/our-history",
    "/services",
    "/reviews",
    "/categories",
    "/shop",
    "/shop/brands",
    "/designers",
    "/designers/featured-designers",
    "/tailored-clothing",
    "/suit-tuxedo-rentals",
    "/register-your-wedding",
    "/locations",
    "/schedule-appointment",
    "/contact-us",
    "/blog",
    "/style-guide",
    "/privacy-policy",
    "/accessibility",
    "/terms-of-use",
    "/mobile-terms-of-service",
    "/shipping-returns",
    "/sitemap",
  ];

  let menCategoryRoutes: string[] = [];

  try {
    menCategoryRoutes = await getMenCategoryRoutes(40);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown men category sitemap error.";
    console.error(`Unable to build dynamic /categories sitemap routes: ${message}`);
  }

  let shopProductRoutes: string[] = [];

  try {
    shopProductRoutes = (await getAllShopProductPreviews()).map(
      (product) => `/shop/${product.handle}`,
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown Shopify product sitemap error.";
    console.error(`Unable to build dynamic /shop sitemap routes: ${message}`);
  }

  let shopBrandRoutes: string[] = [];

  try {
    shopBrandRoutes = (await getShopBrands()).map((brand) => `/shop/brands/${brand.slug}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown Shopify brand sitemap error.";
    console.error(`Unable to build dynamic /shop/brands sitemap routes: ${message}`);
  }

  const dynamicRoutes = [
    ...menCategoryRoutes,
    ...shopProductRoutes,
    ...shopBrandRoutes,
    ...locations.map((location) => `/location/${location.slug}`),
    ...brands.map((brand) => `/collection-brand/${brand.slug}`),
  ];

  const posts = [...getCollection("blog"), ...getCollection("style-guide")];
  return [
    ...Array.from(new Set([...staticRoutes, ...dynamicRoutes]), (path) => ({
      url: absoluteUrl(path),
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/${post.type}/${post.slug}`),
      lastModified: post.updatedAt || post.publishedAt,
    })),
  ];
}

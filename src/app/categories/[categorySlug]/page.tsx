import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";

import { ShopCatalogClient } from "@/components/shop/ShopCatalogClient";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { menCategoryMap } from "@/data/men-categories";
import { absoluteUrl, buildMetadata, noIndex } from "@/lib/seo";
import {
  catalogPageCount,
  catalogPageHref,
  hasCatalogFilters,
  readCatalogPage,
  type CatalogSearchParams,
} from "@/lib/shopify/catalog-pagination";
import { toCatalogProduct } from "@/lib/shopify/catalog-product";
import { resolveMenCategories, resolveMenCategory } from "@/lib/shopify/men-categories";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

const categoryRedirects: Record<string, string> = {
  all: "/shop",
  "casual-shirts": "/categories/shirts",
  "dress-pants": "/categories/pants",
  "dress-shirts": "/categories/shirts",
  footwear: "/categories/shoes",
  "sport-jacket": "/categories/sport-coats",
  "suits-sports-coats": "/categories/suits",
  trousers: "/categories/pants",
  tuxedo: "/categories/formalwear",
};

const categoryGuides: Record<string, { title: string; href: string }> = {
  suits: { title: "How a suit should fit", href: "/blog/luxury-suit-fit-guide-detroit" },
  "sport-coats": { title: "How to wear sport coats with denim", href: "/style-guide/how-to-style-sports-coats-with-denim" },
  shirts: { title: "Compare Eton dress shirt fits", href: "/style-guide/eton-dress-shirt-fit-guide" },
  denim: { title: "How to wear jeans with a sport coat", href: "/style-guide/how-to-style-sports-coats-with-denim" },
  formalwear: { title: "Wedding tuxedo and suit rentals", href: "/suit-tuxedo-rentals" },
};

function getCategoryDisplayName(slug: string, fallbackName: string) {
  return menCategoryMap[slug]?.name ?? fallbackName;
}

type CategoryPageProps = {
  params: Promise<{ categorySlug: string }>;
  searchParams: Promise<CatalogSearchParams>;
};

export async function generateStaticParams() {
  const categories = await resolveMenCategories(40, 1);
  return categories.map((category) => ({ categorySlug: category.slug }));
}

export async function generateMetadata({ params, searchParams }: CategoryPageProps) {
  const { categorySlug } = await params;
  const query = await searchParams;
  const page = readCatalogPage(query.page);
  const filtered = hasCatalogFilters(query);
  const redirectPath = categoryRedirects[categorySlug];
  const canonicalSlug = redirectPath?.startsWith("/categories/")
    ? redirectPath.replace("/categories/", "")
    : categorySlug;
  const category = await resolveMenCategory(canonicalSlug, 1);

  if (!category) {
    return {};
  }

  const editorial = menCategoryMap[category.slug];
  const categoryName = getCategoryDisplayName(category.slug, category.name);
  const categoryImage =
    category.shopifyCollection?.image?.url ??
    category.shopifyCollection?.products[0]?.featuredImage?.url;

  return buildMetadata({
    title: editorial?.seoTitle ?? `Shop Men's ${categoryName} Online`,
    description: editorial?.longDescription ?? category.longDescription,
    path: catalogPageHref(category.href, filtered ? 1 : (page ?? 1)),
    image: categoryImage,
    robots: filtered || page === null ? noIndex : undefined,
  });
}

export default async function MenCategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { categorySlug } = await params;
  const redirectPath = categoryRedirects[categorySlug];

  if (redirectPath) {
    permanentRedirect(redirectPath);
  }
  const query = await searchParams;
  const page = readCatalogPage(query.page);
  if (page === null) notFound();

  const category = await resolveMenCategory(categorySlug, 250, true);

  if (!category) {
    notFound();
  }

  const products = category.shopifyCollection?.products ?? [];
  const filtered = hasCatalogFilters(query);
  if (!filtered && page > catalogPageCount(products.length)) notFound();

  const categoryName = getCategoryDisplayName(category.slug, category.name);
  const heroDescription =
    menCategoryMap[category.slug]?.longDescription ?? category.longDescription;
  const guide = categoryGuides[category.slug];
  const productListId = absoluteUrl(`${category.href}#products`);
  const breadcrumbId = absoluteUrl(`${category.href}#breadcrumb`);
  const categoryBreadcrumbJsonLd = {
    ...breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Categories", path: "/categories" },
      { name: categoryName, path: category.href },
    ]),
    "@id": breadcrumbId,
  };
  const productItemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": productListId,
    name: `${categoryName} products`,
    numberOfItems: products.length,
    itemListOrder: "https://schema.org/ItemListUnordered",
    itemListElement: products.slice(0, 36).map((product, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@id": absoluteUrl(`/shop/${product.handle}#product`),
        name: product.title,
        url: absoluteUrl(`/shop/${product.handle}`),
      },
    })),
  };
  const categoryPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": absoluteUrl(`${category.href}#collection`),
    url: absoluteUrl(category.href),
    name: `Shop Men's ${categoryName} Online`,
    description: heroDescription,
    inLanguage: "en-US",
    isPartOf: {
      "@id": absoluteUrl("/#website"),
    },
    publisher: {
      "@id": absoluteUrl("/#organization"),
    },
    breadcrumb: {
      "@id": breadcrumbId,
    },
    mainEntity: {
      "@id": productListId,
    },
  };

  return (
    <>
      <SeoJsonLd
        data={page === 1 && !filtered && products.length > 0
          ? [categoryBreadcrumbJsonLd, categoryPageJsonLd, productItemListJsonLd]
          : categoryBreadcrumbJsonLd}
      />
      <section className="border-b border-ink/10 bg-ivory">
        <Container className="py-6 sm:py-8">
          <h1 className="font-heading text-4xl text-ink sm:text-5xl">{categoryName}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-smoke">{heroDescription}</p>
          {guide ? (
            <Link href={guide.href} className="mt-2 inline-block text-sm font-semibold text-deep-teal underline">
              {guide.title}
            </Link>
          ) : null}
          <p className="mt-2 text-sm text-smoke">
            {products.length} {products.length === 1 ? "item" : "items"}
          </p>
        </Container>
      </section>

      <section
        className="bg-stone/45 py-6 sm:py-8 lg:py-10"
        aria-labelledby="category-products-heading"
      >
        <h2 id="category-products-heading" className="sr-only">
          Shop {categoryName} products
        </h2>
        {products.length > 0 ? (
          <Suspense fallback={null}>
            <ShopCatalogClient
              catalogPath={category.href}
              products={products.map(toCatalogProduct)}
              productHeadingLevel="h3"
              topPicksPriceLimit={category.slug === "pants" ? 300 : undefined}
            />
          </Suspense>
        ) : (
          <Container>
            <Card>
              <CardContent>
                <h2 className="font-heading text-3xl text-ink">More pieces are arriving soon.</h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-smoke">
                  This category is still being connected to live products. Browse all products or
                  book an appointment for a prepared pull list.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <ButtonLink href="/shop" className="w-full sm:w-auto">
                    Browse Shop
                  </ButtonLink>
                  <ButtonLink
                    href="/schedule-appointment"
                    variant="secondary"
                    className="w-full sm:w-auto"
                  >
                    Book Appointment
                  </ButtonLink>
                </div>
              </CardContent>
            </Card>
          </Container>
        )}
      </section>
    </>
  );
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { SeoJsonLd } from "@/components/SeoJsonLd";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";
import { ProductRecommendationsClient } from "@/components/shop/ProductRecommendationsClient";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { WaveSection } from "@/components/ui/WaveSection";
import { absoluteUrl, buildMetadata, noIndex } from "@/lib/seo";
import { GIFT_WRAP_PRODUCT_HANDLE } from "@/lib/shopify/gift-wrap";
import { getGiftWrapOffer, isGiftWrapEnabled } from "@/lib/shopify/gift-wrap-product.server";
import {
  getAllShopProductPreviews,
  getProductsByVendor,
  getShopProduct,
} from "@/lib/shopify/products";
import {
  getFeaturedRecommendationStrategy,
  isFeaturedRecommendationCandidate,
  rotateRecommendationsForSource,
} from "@/lib/shopify/product-recommendations";
import { getProductOffer, getProductSearchDescription } from "@/lib/shopify/product-seo";
import {
  getProductDisplayBrand,
  getProductDisplayCategory,
} from "@/lib/shopify/product-title-presentation";
import type { ShopifyProduct } from "@/lib/shopify/types";
import { breadcrumbJsonLd } from "@/lib/structured-data";

type ShopProductPageProps = {
  params: Promise<{
    handle: string;
  }>;
};

export const revalidate = 300;

function isAvailableProduct(product: ShopifyProduct) {
  return product.variants.some((variant) => variant.availableForSale);
}

function getUniqueProducts(
  products: ShopifyProduct[],
  excludedProduct: ShopifyProduct,
  excludedIds = new Set<string>(),
  excludedHandles = new Set<string>(),
) {
  const seenIds = new Set(excludedIds);
  const seenHandles = new Set([excludedProduct.handle, ...excludedHandles]);

  return products.filter((product) => {
    if (
      product.id === excludedProduct.id ||
      seenIds.has(product.id) ||
      seenHandles.has(product.handle) ||
      !isAvailableProduct(product)
    ) {
      return false;
    }

    seenIds.add(product.id);
    seenHandles.add(product.handle);
    return true;
  });
}

async function loadShopProduct(handle: string) {
  if (handle.toLowerCase() === GIFT_WRAP_PRODUCT_HANDLE && !isGiftWrapEnabled()) {
    return { product: null, unavailable: false };
  }

  try {
    return {
      product: await getShopProduct(handle),
      unavailable: false,
    };
  } catch (error) {
    console.error(`Unable to load Shopify product "${handle}".`, error);
    return {
      product: null,
      unavailable: true,
    };
  }
}

export async function generateStaticParams() {
  try {
    const products = await getAllShopProductPreviews();
    return products.map((product) => ({ handle: product.handle }));
  } catch (error) {
    console.error("Unable to build static params for Shopify product pages.", error);
    return [];
  }
}

export async function generateMetadata({ params }: ShopProductPageProps): Promise<Metadata> {
  const { handle } = await params;
  const { product } = await loadShopProduct(handle);

  if (!product) {
    return buildMetadata({
      title: "Shop Product",
      description: "Product detail from the J. Barbaro online shop.",
      path: `/shop/${handle}`,
    });
  }

  const image = product.featuredImage ?? product.images[0];
  return buildMetadata({
    title: product.title,
    description: getProductSearchDescription(product),
    path: `/shop/${product.handle}`,
    image: image?.url,
    imageAlt: image?.altText || product.title,
    imageDimensions: image?.width && image.height
      ? { width: image.width, height: image.height }
      : undefined,
    robots: product.handle === GIFT_WRAP_PRODUCT_HANDLE ? noIndex : undefined,
  });
}

export default async function ShopProductPage({
  params,
}: ShopProductPageProps): Promise<ReactElement> {
  const { handle } = await params;
  const { product, unavailable } = await loadShopProduct(handle);

  if (unavailable) {
    return (
      <WaveSection topWave="A" background="ivory" contentClassName="py-8 sm:py-12 lg:py-16">
        <Container>
          <div className="rounded-[2rem] border border-ink/10 bg-white/88 p-6 sm:p-8">
            <p className="text-xs font-semibold tracking-[0.18em] text-deep-teal uppercase">
              Product temporarily unavailable
            </p>
            <h1 className="mt-3 font-heading text-3xl text-ink sm:text-4xl">
              This product page is temporarily unavailable.
            </h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-smoke sm:text-base sm:leading-8">
              Please check back shortly, or continue shopping and book an appointment if you&apos;d
              like us to prepare options for you in person.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/shop">Back to Shop</ButtonLink>
              <ButtonLink href="/schedule-appointment" variant="secondary">
                Book Appointment
              </ButtonLink>
            </div>
          </div>
        </Container>
      </WaveSection>
    );
  }

  if (!product) {
    notFound();
  }

  if (product.handle === GIFT_WRAP_PRODUCT_HANDLE) {
    return (
      <>
        <Breadcrumbs
          items={[
            { name: "Home", href: "/" },
            { name: "Shop", href: "/shop" },
            { name: product.title, href: `/shop/${product.handle}` },
          ]}
        />
        <WaveSection topWave="A" background="ivory" contentClassName="py-8 sm:py-12 lg:py-16">
          <Container>
            <div className="max-w-2xl">
              <h1 className="font-heading text-4xl text-ink sm:text-5xl">
                Gift wrap, just for them.
              </h1>
              <p className="mt-4 text-base leading-8 text-smoke">
                Choose the gift-wrap checkbox on each item&apos;s product page before selecting Add
                to Bag. Your bag will show exactly which item the gift wrap belongs to.
              </p>
              <div className="mt-6">
                <ButtonLink href="/shop">Shop Gifts</ButtonLink>
              </div>
            </div>
          </Container>
        </WaveSection>
      </>
    );
  }

  const featuredStrategy = getFeaturedRecommendationStrategy(product.vendor);
  const [sameBrandResult, featuredResult, giftWrapResult] = await Promise.allSettled([
    product.vendor.trim()
      ? getProductsByVendor(product.vendor.trim(), 24, true)
      : Promise.resolve<ShopifyProduct[]>([]),
    getProductsByVendor(featuredStrategy.vendor, 24, true),
    getGiftWrapOffer(),
  ]);

  if (giftWrapResult.status === "rejected") {
    console.error("Unable to load the Shopify gift-wrap offer.");
  }

  const giftWrapOffer = giftWrapResult.status === "fulfilled" ? giftWrapResult.value : null;

  if (sameBrandResult.status === "rejected") {
    console.error(
      `Unable to load more products from "${product.vendor}" for "${product.handle}".`,
      sameBrandResult.reason,
    );
  }

  if (featuredResult.status === "rejected") {
    console.error(
      `Unable to load ${featuredStrategy.vendor} recommendations for "${product.handle}".`,
      featuredResult.reason,
    );
  }

  const normalizedVendor = product.vendor.trim().toLocaleLowerCase();
  const sameBrandCandidates = getUniqueProducts(
    sameBrandResult.status === "fulfilled"
      ? sameBrandResult.value.filter(
          (item) => item.vendor.trim().toLocaleLowerCase() === normalizedVendor,
        )
      : [],
    product,
  );
  const featuredCandidates = rotateRecommendationsForSource(
    getUniqueProducts(
      featuredResult.status === "fulfilled"
        ? featuredResult.value.filter((item) =>
            isFeaturedRecommendationCandidate(item, featuredStrategy),
          )
        : [],
      product,
    ),
    product.handle,
  );
  const hasRecommendationCandidates =
    sameBrandCandidates.length > 0 || featuredCandidates.length > 0;

  const productPath = `/shop/${product.handle}`;
  const productUrl = absoluteUrl(productPath);
  const brand = getProductDisplayBrand(product);
  const images = [...new Set([product.featuredImage?.url, ...product.images.map((image) => image.url)])]
    .filter((url): url is string => Boolean(url));
  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    url: productUrl,
    name: product.title,
    image: images.length ? images : undefined,
    description: product.description.trim() || undefined,
    brand: brand ? { "@type": "Brand", name: brand } : undefined,
    category: getProductDisplayCategory(product) || undefined,
    aggregateRating: product.reviewSummary
      ? {
          "@type": "AggregateRating",
          ratingValue: product.reviewSummary.ratingValue,
          reviewCount: product.reviewSummary.reviewCount,
        }
      : undefined,
    offers: getProductOffer(product, productUrl),
  };
  const breadcrumbItems = [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    { name: product.title, href: productPath },
  ];

  return (
    <div className="overflow-x-clip">
      <SeoJsonLd data={[
        productJsonLd,
        breadcrumbJsonLd(breadcrumbItems.map(({ name, href }) => ({ name, path: href }))),
      ]} />
      <Breadcrumbs items={breadcrumbItems} />
      <WaveSection
        topWave="A"
        background="ivory"
        className="overflow-x-clip"
        contentClassName="py-4 sm:py-7 lg:py-10"
      >
        <Container>
          <ProductDetailClient key={product.id} product={product} giftWrapOffer={giftWrapOffer} />
        </Container>
      </WaveSection>

      {hasRecommendationCandidates ? (
        <ProductRecommendationsClient
          key={product.id}
          product={product}
          sameBrandCandidates={sameBrandCandidates}
          featuredCandidates={featuredCandidates}
          featuredTitle={featuredStrategy.title}
          featuredDescription={featuredStrategy.description}
        />
      ) : null}
    </div>
  );
}

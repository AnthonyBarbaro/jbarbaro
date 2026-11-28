export const catalogPageSize = 36;

export const catalogFilterParams = [
  "q",
  "sort",
  "availability",
  "price",
  "category",
  "brand",
  "size-shirt",
  "size-suit",
  "size-waist",
  "size-shoe",
  "size-top",
  "length",
  "color",
  "fit",
  "top",
] as const;

export type CatalogSearchParams = Record<string, string | string[] | undefined>;

export function hasCatalogFilters(params: CatalogSearchParams) {
  return catalogFilterParams.some((key) => {
    const value = params[key];
    return Array.isArray(value) ? value.some((item) => item.trim()) : Boolean(value?.trim());
  });
}

export function readCatalogPage(value: string | string[] | null | undefined) {
  if (value == null) return 1;
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;

  const page = Number(value);
  return Number.isSafeInteger(page) ? page : null;
}

export function catalogPageCount(productCount: number) {
  return Math.max(1, Math.ceil(productCount / catalogPageSize));
}

export function catalogPageHref(path: string, page: number) {
  return page === 1 ? path : `${path}?page=${page}`;
}

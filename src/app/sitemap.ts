import type { MetadataRoute } from "next";

import { getSitemapEntries } from "@/lib/sitemap-routes";

export const revalidate = 300;

export default function sitemap(): Promise<MetadataRoute.Sitemap> {
  return getSitemapEntries();
}

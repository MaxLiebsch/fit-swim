import { pageMetadataPaths } from "@/lib/routes";
import { resolveSiteUrl } from "@/lib/seo";
import { getMetadata } from "@/payload/getMetadata";
import { getTopicPages } from "@/payload/getTopicPages";
import type { MetadataRoute } from "next";

// Topic pages can be published at any time.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [metadata, topicPages] = await Promise.all([
    getMetadata(),
    getTopicPages(),
  ]);
  const siteUrl = resolveSiteUrl(metadata.docs[0]?.siteUrl);

  return [
    ...pageMetadataPaths.map((path) => ({
      url: new URL(path, siteUrl).toString(),
    })),
    ...topicPages.docs.map((page) => ({
      url: new URL(`/${page.slug}`, siteUrl).toString(),
      lastModified: page.updatedAt,
    })),
  ];
}

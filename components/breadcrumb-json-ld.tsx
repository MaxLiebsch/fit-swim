import { breadcrumbJsonLd, serializeJsonLd } from "@/lib/localBusiness";
import { resolveSiteUrl } from "@/lib/seo";
import { getMetadata } from "@/payload/getMetadata";

export default async function BreadcrumbJsonLd({
  name,
  path,
}: {
  name: string;
  path: string;
}) {
  const metadata = await getMetadata();
  const siteUrl = resolveSiteUrl(metadata.docs[0]?.siteUrl);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: serializeJsonLd(breadcrumbJsonLd(siteUrl, name, path)),
      }}
    />
  );
}

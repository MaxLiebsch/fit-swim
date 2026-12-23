import BreadcrumbJsonLd from "@/components/breadcrumb-json-ld";
import { Button } from "@/components/ui/button";
import { serializeJsonLd, topicPageJsonLd } from "@/lib/localBusiness";
import { pageMetadata, resolveSiteUrl } from "@/lib/seo";
import { perUnit } from "@/lib/utils";
import { getMetadata } from "@/payload/getMetadata";
import { getPricing } from "@/payload/getPricing";
import { getTopicPage, getTopicPages } from "@/payload/getTopicPages";
import { Check } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

export const revalidate = 3600;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const topicPages = await getTopicPages();
  return topicPages.docs.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = await getTopicPage(slug);
  if (!page) return {};
  return pageMetadata({
    path: `/${page.slug}`,
    heading: page.heading,
    subheading: page.shortAnswer,
    metaTitle: page.seo?.metaTitle,
    metaDescription: page.seo?.metaDescription,
  });
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params;
  const page = await getTopicPage(slug);
  if (!page) notFound();

  const [pricing, metadata] = await Promise.all([getPricing(), getMetadata()]);
  const siteUrl = resolveSiteUrl(metadata.docs[0]?.siteUrl);
  const { steps, benefits, example, cta } = page;
  const faqs = page.faq?.faqs ?? [];
  const packages = page.pricing?.showPackages
    ? (pricing.docs[0]?.trainingPackages?.packages ?? [])
    : [];
  const buttonLink = cta?.buttonLink || "/calendar";
  const buttonText = cta?.buttonText || "Termin buchen";

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(topicPageJsonLd(siteUrl, page)),
        }}
      />
      <BreadcrumbJsonLd name={page.title} path={`/${page.slug}`} />

      {/* Hero Section */}
      <section className="bg-sky-50 py-20">
        <div className="container mx-auto px-4 md:px-6">
          <div
            className={
              page.image
                ? "grid items-center gap-10 md:grid-cols-2"
                : "mx-auto max-w-3xl text-center"
            }
          >
            <div>
              <h1 className="mb-6 hyphens-auto text-4xl font-bold tracking-tight sm:text-5xl">
                {page.heading}
              </h1>
              <p className="mb-8 whitespace-pre-line text-xl text-muted-foreground">
                {page.shortAnswer}
              </p>
              <div
                className={`flex flex-col gap-4 sm:flex-row ${
                  page.image ? "" : "justify-center"
                }`}
              >
                <Button asChild className="bg-sky-600 hover:bg-sky-700">
                  <Link href={buttonLink}>{buttonText}</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/pricing">Preise anzeigen</Link>
                </Button>
              </div>
            </div>
            {page.image && (
              <div className="relative h-[400px] overflow-hidden rounded-lg">
                <Image
                  src={page.image.url}
                  alt={page.image.alt}
                  fill
                  priority
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Steps */}
      {!!steps?.items?.length && (
        <section className="bg-white py-20">
          <div className="container mx-auto px-4 md:px-6">
            <div className="mx-auto max-w-3xl">
              <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
                {steps.heading}
              </h2>
              <ol className="space-y-8">
                {steps.items.map((step, index) => (
                  <li key={step.id} className="flex gap-4">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-600">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="mb-2 text-xl font-bold">{step.title}</h3>
                      <p className="text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
              {steps.note && (
                <p className="mt-10 whitespace-pre-line">{steps.note}</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Prices and Location */}
      {(packages.length > 0 || page.pricing?.text) && (
        <section className="bg-sky-50 py-20">
          <div className="container mx-auto px-4 md:px-6">
            <div className="mx-auto max-w-3xl">
              <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
                {page.pricing?.heading}
              </h2>
              {packages.length > 0 && (
                <ul className="mb-8 divide-y rounded-lg border bg-white shadow-sm">
                  {packages.map((pack) => (
                    <li
                      key={pack.id}
                      className="flex items-center justify-between gap-4 p-4"
                    >
                      <span className="font-medium">{pack.name}</span>
                      <span className="whitespace-nowrap">
                        <span className="text-xl font-bold">
                          {pack.price} €
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {" "}
                          {perUnit(pack.unit)}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {page.pricing?.text && (
                <p className="whitespace-pre-line">{page.pricing.text}</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Benefits */}
      {!!benefits?.items?.length && (
        <section className="bg-white py-20">
          <div className="container mx-auto px-4 md:px-6">
            <div className="mx-auto max-w-3xl">
              <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
                {benefits.heading}
              </h2>
              <ul className="grid gap-6 sm:grid-cols-2">
                {benefits.items.map((benefit) => (
                  <li key={benefit.id} className="flex items-start">
                    <Check className="mr-2 mt-0.5 size-5 shrink-0 text-sky-600" />
                    <div>
                      <h3 className="font-bold">{benefit.title}</h3>
                      <p className="text-muted-foreground">
                        {benefit.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              {benefits.note && (
                <p className="mt-10 whitespace-pre-line">{benefits.note}</p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Customer Example */}
      {example?.text && (
        <section className="bg-sky-50 py-20">
          <div className="container mx-auto px-4 md:px-6">
            <div className="mx-auto max-w-3xl rounded-lg border bg-white p-8 shadow-sm">
              <h2 className="mb-4 text-2xl font-bold tracking-tight">
                {example.heading}
              </h2>
              <p className="whitespace-pre-line text-muted-foreground">
                {example.text}
              </p>
              {example.quote && (
                <figure className="mt-6 border-l-4 border-sky-600 pl-4">
                  <blockquote className="italic">„{example.quote}“</blockquote>
                  {example.quoteAuthor && (
                    <figcaption className="mt-2 text-sm font-bold">
                      {example.quoteAuthor}
                    </figcaption>
                  )}
                </figure>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {faqs.length > 0 && (
        <section className="bg-white py-20">
          <div className="container mx-auto px-4 md:px-6">
            <h2 className="mb-12 text-center text-3xl font-bold tracking-tight">
              {page.faq?.heading}
            </h2>
            <div className="mx-auto max-w-3xl space-y-6">
              {faqs.map((faq) => (
                <div key={faq.id} className="rounded-lg border p-6">
                  <h3 className="mb-2 text-xl font-bold">{faq.question}</h3>
                  <p className="whitespace-pre-line text-muted-foreground">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="bg-sky-600 py-20 text-white">
        <div className="container mx-auto px-4 text-center md:px-6">
          <h2 className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
            {cta?.heading || "Bereit für deine erste Stunde?"}
          </h2>
          {cta?.text && (
            <p className="mx-auto mb-8 max-w-2xl text-sky-100 md:text-xl">
              {cta.text}
            </p>
          )}
          <Button asChild className="bg-white text-sky-600 hover:bg-sky-50">
            <Link href={buttonLink}>{buttonText}</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

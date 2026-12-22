import { Image } from "./IHome";
import { Seo } from "./Seo";

export interface TopicPage {
  id: string;
  createdAt: string;
  updatedAt: string;
  title: string;
  slug: string;
  order?: number | null;
  seo?: Seo | null;
  heading: string;
  shortAnswer: string;
  image?: Image | null;
  steps?: TopicSection | null;
  pricing?: {
    heading?: string | null;
    showPackages?: boolean | null;
    text?: string | null;
  } | null;
  benefits?: TopicSection | null;
  example?: {
    heading?: string | null;
    text?: string | null;
    quote?: string | null;
    quoteAuthor?: string | null;
  } | null;
  faq?: {
    heading?: string | null;
    faqs?: { id: string; question: string; answer: string }[] | null;
  } | null;
  cta?: {
    heading?: string | null;
    text?: string | null;
    buttonText?: string | null;
    buttonLink?: string | null;
  } | null;
}

export interface TopicSection {
  heading?: string | null;
  items?: { id: string; title: string; description?: string | null }[] | null;
  note?: string | null;
}

export interface TopicLink {
  title: string;
  href: string;
}

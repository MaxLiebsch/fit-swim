import config from "@/app/payload.config";
import { PayloadWrapper } from "@/types/PayloadWrapper";
import { TopicLink, TopicPage } from "@/types/TopicPage";
import { getPayload } from "payload";
import { cache } from "react";

export const getTopicPages = cache(async () => {
  const payload = await getPayload({ config });
  const topicPages = (await payload.find({
    collection: "topic-pages",
    where: { _status: { equals: "published" } },
    sort: "order",
    pagination: false,
    depth: 1,
  })) as unknown as PayloadWrapper<TopicPage>;
  return topicPages;
});

export const getTopicPage = async (slug: string) => {
  const topicPages = await getTopicPages();
  return topicPages.docs.find((page) => page.slug === slug);
};

export const getTopicLinks = async (): Promise<TopicLink[]> => {
  const topicPages = await getTopicPages();
  return topicPages.docs.map((page) => ({
    title: page.title,
    href: `/${page.slug}`,
  }));
};

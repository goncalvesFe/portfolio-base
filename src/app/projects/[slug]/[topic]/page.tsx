import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TopicPage } from "@/components/EntryPage/EntryPage";
import { getEntries, getEntry } from "@/lib/content";

export async function generateStaticParams() {
  return (await getEntries("projects")).flatMap(({ slug, topics = [] }) =>
    topics.map((topic) => ({ slug, topic: topic.slug })),
  );
}

async function findTopic(params: PageProps<"/projects/[slug]/[topic]">["params"]) {
  const { slug, topic } = await params;
  const entry = await getEntry("projects", slug);
  const found = entry?.topics?.find(({ slug }) => slug === topic);
  return entry && found ? { entry, topic: found } : undefined;
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]/[topic]">): Promise<Metadata> {
  const match = await findTopic(params);
  return match
    ? { title: `${match.topic.title} · ${match.entry.title}`, description: match.topic.description }
    : {};
}

export default async function ProjectTopicPage({ params }: PageProps<"/projects/[slug]/[topic]">) {
  const match = await findTopic(params);
  if (!match) notFound();

  return <TopicPage entry={match.entry} topic={match.topic} />;
}

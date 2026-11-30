import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntryPage } from "@/components/EntryPage/EntryPage";
import { getEntries, getEntry } from "@/lib/content";

export async function generateStaticParams() {
  return (await getEntries("knowledge")).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/knowledge/[slug]">): Promise<Metadata> {
  const entry = await getEntry("knowledge", (await params).slug);
  return entry ? { title: entry.title, description: entry.description } : {};
}

export default async function KnowledgeEntryPage({ params }: PageProps<"/knowledge/[slug]">) {
  const entry = await getEntry("knowledge", (await params).slug);
  if (!entry) notFound();

  return <EntryPage entry={entry} />;
}

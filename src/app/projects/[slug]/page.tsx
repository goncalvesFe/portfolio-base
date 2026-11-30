import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EntryPage } from "@/components/EntryPage/EntryPage";
import { getEntries, getEntry } from "@/lib/content";

export async function generateStaticParams() {
  return (await getEntries("projects")).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const entry = await getEntry("projects", (await params).slug);
  return entry ? { title: entry.title, description: entry.description } : {};
}

export default async function ProjectsEntryPage({ params }: PageProps<"/projects/[slug]">) {
  const entry = await getEntry("projects", (await params).slug);
  if (!entry) notFound();

  return <EntryPage entry={entry} />;
}

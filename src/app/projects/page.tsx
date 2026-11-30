import type { Metadata } from "next";
import { EntryIndex } from "@/components/EntryIndex/EntryIndex";
import { getEntries } from "@/lib/content";

export const metadata: Metadata = {
  title: "Projects",
  description: "Projetos de engenharia, desenvolvimento de software e machine learning.",
};

export default async function ProjectsPage() {
  return (
    <EntryIndex
      title="Projects"
      entries={await getEntries("projects")}
    />
  );
}

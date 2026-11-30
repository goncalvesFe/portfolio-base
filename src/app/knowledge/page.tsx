import type { Metadata } from "next";
import { EntryIndex } from "@/components/EntryIndex/EntryIndex";
import { getEntries } from "@/lib/content";

export const metadata: Metadata = {
  title: "Knowledge Base",
  description: "Notas de estudo e conceitos usados nos projetos.",
};

export default async function KnowledgePage() {
  return (
    <EntryIndex
      title="Knowledge Base"
      entries={await getEntries("knowledge")}
    />
  );
}

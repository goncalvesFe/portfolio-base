import { EntryList } from "@/components/EntryList/EntryList";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { entryHref, type Entry } from "@/lib/content";

type EntryIndexProps = {
  title: string;
  entries: Entry[];
};

/** Página de listagem (Projects / Knowledge Base). */
export function EntryIndex({ title, entries }: EntryIndexProps) {
  return (
    <section style={{ width: "min(860px, 100%)", margin: "0 auto 64px" }}>
      {/* Listagem minimalista: só o botão FG de navegação e a lista. */}
      <PageHeader crumbs={[]} title={title} hideTitle />
      <EntryList
        items={entries.map((entry) => ({
          href: entryHref(entry),
          title: entry.title,
          description: entry.subtitle ?? entry.description,
        }))}
      />
    </section>
  );
}

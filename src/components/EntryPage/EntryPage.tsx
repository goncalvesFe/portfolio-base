import { EntryList } from "@/components/EntryList/EntryList";
import { Markdown } from "@/components/Markdown/Markdown";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { entryHref, topicHref, type Entry, type Topic } from "@/lib/content";
import styles from "./EntryPage.module.css";

const sectionLabel = { projects: "Projects", knowledge: "Knowledge Base" };

const formatDate = (value: string) => {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
};

/**
 * Página de um projeto ou nota de conhecimento. Se a entrada for dividida em
 * tópicos, mostra a lista de tópicos no lugar do texto.
 */
export function EntryPage({ entry }: { entry: Entry }) {
  const updated = entry.updatedAt ?? entry.createdAt;

  return (
    <article className={styles.article}>
      <PageHeader
        crumbs={[
          { label: sectionLabel[entry.collection], href: `/${entry.collection}` },
          { label: entry.title },
        ]}
        title={entry.title}
        description={entry.subtitle ?? entry.description}
      >
        <div className={styles.meta}>
          {updated && (
            <span>
              Atualizado em <time dateTime={updated}>{formatDate(updated)}</time>
            </span>
          )}
          {entry.tags.length > 0 && (
            <ul className={styles.tags} aria-label="Tags">
              {entry.tags.map((tag) => (
                <li key={tag}>{tag.replace(/_/g, " ")}</li>
              ))}
            </ul>
          )}
          {entry.repository && (
            <a
              className={styles.repo}
              href={entry.repository}
              target="_blank"
              rel="noopener noreferrer"
            >
              Repositório no GitHub ↗
            </a>
          )}
        </div>
      </PageHeader>

      {entry.body.trim() && <Markdown>{entry.body}</Markdown>}
      {entry.topics && (
        <EntryList
          items={entry.topics.map((topic) => ({
            href: topicHref(entry, topic),
            title: topic.title,
            description: topic.description,
          }))}
        />
      )}
    </article>
  );
}

/** Página de um tópico dentro de uma entrada (ex.: Projects / CWRU / Apresentação). */
export function TopicPage({ entry, topic }: { entry: Entry; topic: Topic }) {
  return (
    <article className={styles.article}>
      <PageHeader
        crumbs={[
          { label: sectionLabel[entry.collection], href: `/${entry.collection}` },
          { label: entry.title, href: entryHref(entry) },
          { label: topic.title },
        ]}
        title={topic.title}
        description={topic.description}
      />

      <Markdown>{topic.body}</Markdown>
    </article>
  );
}

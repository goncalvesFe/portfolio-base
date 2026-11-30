import { Markdown } from "@/components/Markdown/Markdown";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import type { Entry } from "@/lib/content";
import styles from "./EntryPage.module.css";

const sectionLabel = { projects: "Projects", knowledge: "Knowledge Base" };

const formatDate = (value: string) => {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
};

/** Página de um projeto ou nota de conhecimento. */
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

      <Markdown>{entry.body}</Markdown>
    </article>
  );
}

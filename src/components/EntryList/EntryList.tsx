import Link from "next/link";
import { entryHref, type Entry } from "@/lib/content";
import styles from "./EntryList.module.css";

/** Lista de projetos ou notas como botões, no mesmo estilo do menu inicial. */
export function EntryList({ entries }: { entries: Entry[] }) {
  if (entries.length === 0) {
    return <p className={styles.empty}>Nada publicado por aqui ainda.</p>;
  }

  return (
    <ul className={styles.list}>
      {entries.map((entry) => (
        <li key={entry.slug}>
          <Link className={styles.item} href={entryHref(entry)}>
            <span className={styles.text}>
              <span className={styles.title}>{entry.title}</span>
              {(entry.subtitle ?? entry.description) && (
                <span className={styles.description}>
                  {entry.subtitle ?? entry.description}
                </span>
              )}
            </span>
            <span className={styles.arrow} aria-hidden="true">
              ↗
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

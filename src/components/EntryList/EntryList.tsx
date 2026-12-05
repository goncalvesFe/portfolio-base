import Link from "next/link";
import styles from "./EntryList.module.css";

export type EntryListItem = {
  href: string;
  title: string;
  description?: string;
};

/** Lista de projetos, notas ou tópicos como botões, no mesmo estilo do menu inicial. */
export function EntryList({ items }: { items: EntryListItem[] }) {
  if (items.length === 0) {
    return <p className={styles.empty}>Nada publicado por aqui ainda.</p>;
  }

  return (
    <ul className={styles.list}>
      {items.map((item) => (
        <li key={item.href}>
          <Link className={styles.item} href={item.href}>
            <span className={styles.text}>
              <span className={styles.title}>{item.title}</span>
              {item.description && (
                <span className={styles.description}>{item.description}</span>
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

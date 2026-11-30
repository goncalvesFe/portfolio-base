import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./PageHeader.module.css";

type Crumb = { label: string; href?: string };

type PageHeaderProps = {
  /** Trilha a partir da home; o último item é a página atual. */
  crumbs: Crumb[];
  title: string;
  /** Mantém o <h1> só para leitores de tela (páginas de listagem). */
  hideTitle?: boolean;
  description?: string;
  children?: ReactNode;
};

export function PageHeader({ crumbs, title, hideTitle, description, children }: PageHeaderProps) {
  return (
    <header className={styles.header}>
      <nav aria-label="Trilha de navegação">
        <ol className={styles.crumbs}>
          <li>
            <Link href="/" className={styles.home} aria-label="Página inicial">
              FG
            </Link>
          </li>
          {crumbs.map(({ label, href }) => (
            <li key={label}>
              {href ? (
                <Link href={href}>{label}</Link>
              ) : (
                <span aria-current="page">{label}</span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <h1 className={hideTitle ? styles.srOnly : styles.title}>{title}</h1>
      {description && <p className={styles.description}>{description}</p>}
      {children}
    </header>
  );
}

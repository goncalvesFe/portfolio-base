import Link from "next/link";
import ReactMarkdown, { type Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import "katex/dist/katex.min.css";
import styles from "./Markdown.module.css";

// O react-markdown passa o nó da AST em `node`; ele não deve ir para o DOM.
function omitNode<T extends { node?: unknown }>(props: T): Omit<T, "node"> {
  const rest = { ...props };
  delete rest.node;
  return rest;
}

/*
 * O título da página já é o <h1>, então os níveis do Markdown descem um degrau
 * (# vira <h2>, ## vira <h3>...).
 */
const components: Components = {
  h1: (props) => <h2 {...omitNode(props)} />,
  h2: (props) => <h3 {...omitNode(props)} />,
  h3: (props) => <h4 {...omitNode(props)} />,
  h4: (props) => <h5 {...omitNode(props)} />,
  h5: (props) => <h6 {...omitNode(props)} />,
  a: ({ href = "", children, ...rest }) => {
    const props = omitNode(rest);
    return href.startsWith("/") ? (
      <Link href={href} className={styles.internalLink} {...props}>
        {children}
      </Link>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  },
  // Tabelas largas rolam na horizontal sem estourar a página.
  table: (props) => (
    <div className={styles.tableWrap}>
      <table {...omitNode(props)} />
    </div>
  ),
  img: ({ alt, ...props }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt ?? ""} loading="lazy" {...omitNode(props)} />
  ),
};

export function Markdown({ children }: { children: string }) {
  return (
    <div className={styles.markdown}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

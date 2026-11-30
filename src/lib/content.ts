import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/*
 * Conteúdo do portfólio escrito em Markdown no formato do Obsidian.
 *
 * - content/projects/<slug>.md  → /projects/<slug>
 * - content/knowledge/<slug>.md → /knowledge/<slug>
 *
 * Wikilinks ([[Nota]], [[Nota|texto]]) viram links para a página de
 * conhecimento (ou projeto) cujo `title` ou slug corresponde à nota.
 * Embeds (![[imagem.png]]) apontam para public/images/.
 */

export type Collection = "projects" | "knowledge";

export type Entry = {
  collection: Collection;
  slug: string;
  title: string;
  subtitle?: string;
  description?: string;
  repository?: string;
  tags: string[];
  createdAt?: string;
  updatedAt?: string;
  /** Markdown já com wikilinks e embeds convertidos para Markdown padrão. */
  body: string;
};

const CONTENT_DIR = path.join(process.cwd(), "content");
const IMAGE_BASE = "/images/";

const routeOf = (collection: Collection, slug: string) =>
  `/${collection}/${slug}`;

export const entryHref = (entry: Pick<Entry, "collection" | "slug">) =>
  routeOf(entry.collection, entry.slug);

/** Parser mínimo de frontmatter: aceita `chave: valor` e listas `- item`. */
function parseFrontmatter(raw: string) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {} as Record<string, string | string[]>, body: raw };

  const data: Record<string, string | string[]> = {};
  let currentKey: string | null = null;

  for (const line of match[1].split(/\r?\n/)) {
    const item = line.match(/^\s+-\s+(.*)$/);
    if (item && currentKey) {
      const list = Array.isArray(data[currentKey]) ? data[currentKey] : [];
      data[currentKey] = [...(list as string[]), item[1].trim()];
      continue;
    }

    const pair = line.match(/^([\w-]+):\s*(.*)$/);
    if (pair) {
      currentKey = pair[1];
      data[currentKey] = pair[2].trim();
    }
  }

  return { data, body: raw.slice(match[0].length) };
}

async function readCollection(collection: Collection) {
  const dir = path.join(CONTENT_DIR, collection);
  const files = (await readdir(dir)).filter((file) => file.endsWith(".md"));

  return Promise.all(
    files.map(async (file) => {
      const slug = file.replace(/\.md$/, "");
      const { data, body } = parseFrontmatter(
        await readFile(path.join(dir, file), "utf8"),
      );
      const text = (key: string) =>
        typeof data[key] === "string" && data[key] ? (data[key] as string) : undefined;

      return {
        collection,
        slug,
        title: text("title") ?? slug,
        subtitle: text("subtitle"),
        description: text("description"),
        repository: text("repository"),
        tags: Array.isArray(data.tags) ? data.tags : [],
        createdAt: text("createdat"),
        updatedAt: text("updatedat"),
        body,
      } satisfies Entry;
    }),
  );
}

const normalize = (value: string) =>
  value.normalize("NFC").trim().toLowerCase();

/** Converte a sintaxe do Obsidian para Markdown padrão. */
function resolveObsidianSyntax(body: string, index: Map<string, string>) {
  return (
    body
      // Embeds: ![[arquivo.png]] ou ![[arquivo.png|300]]
      .replace(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, (_, file: string) => {
        const name = file.trim();
        const alt = name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ");
        return `![${alt}](${IMAGE_BASE}${encodeURI(name)})`;
      })
      // Wikilinks: [[Nota]], [[Nota|texto]], [[Nota#seção]]
      .replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|([^\]]+))?\]\]/g, (_, target: string, alias?: string) => {
        const label = (alias ?? target).trim();
        const href = index.get(normalize(target));
        // Nota ainda não publicada no site: mostra só o texto.
        return href ? `[${label}](${href})` : label;
      })
  );
}

async function loadAll(): Promise<Entry[]> {
  "use cache";

  const entries = [
    ...(await readCollection("projects")),
    ...(await readCollection("knowledge")),
  ];

  // Projetos têm prioridade sobre conhecimento quando o nome coincide.
  const index = new Map<string, string>();
  for (const entry of [...entries].reverse()) {
    index.set(normalize(entry.title), entryHref(entry));
    index.set(normalize(entry.slug), entryHref(entry));
  }

  return entries.map((entry) => ({
    ...entry,
    body: resolveObsidianSyntax(entry.body, index),
  }));
}

export async function getEntries(collection: Collection) {
  return (await loadAll())
    .filter((entry) => entry.collection === collection)
    .sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
}

export async function getEntry(collection: Collection, slug: string) {
  return (await loadAll()).find(
    (entry) => entry.collection === collection && entry.slug === slug,
  );
}

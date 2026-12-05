import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/*
 * Conteúdo do portfólio escrito em Markdown no formato do Obsidian.
 *
 * - content/projects/<slug>.md  → /projects/<slug>
 * - content/knowledge/<slug>.md → /knowledge/<slug>
 *
 * Uma entrada também pode ser uma pasta dividida em tópicos:
 * - content/<coleção>/<slug>/index.md   → metadados da entrada (frontmatter)
 * - content/<coleção>/<slug>/<tópico>.md → /<coleção>/<slug>/<tópico>
 * Os tópicos são ordenados pelo campo `order` do frontmatter.
 *
 * Wikilinks ([[Nota]], [[Nota|texto]]) viram links para a página de
 * conhecimento (ou projeto) cujo `title` ou slug corresponde à nota.
 * Embeds (![[imagem.png]]) apontam para public/images/.
 */

export type Collection = "projects" | "knowledge";

export type Topic = {
  slug: string;
  title: string;
  description?: string;
  order: number;
  /** Markdown já com wikilinks e embeds convertidos para Markdown padrão. */
  body: string;
};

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
  /** Presente quando a entrada é uma pasta dividida em tópicos. */
  topics?: Topic[];
};

const CONTENT_DIR = path.join(process.cwd(), "content");
const IMAGE_BASE = "/images/";

const routeOf = (collection: Collection, slug: string) =>
  `/${collection}/${slug}`;

export const entryHref = (entry: Pick<Entry, "collection" | "slug">) =>
  routeOf(entry.collection, entry.slug);

export const topicHref = (entry: Pick<Entry, "collection" | "slug">, topic: Pick<Topic, "slug">) =>
  `${entryHref(entry)}/${topic.slug}`;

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

async function readMarkdown(file: string) {
  const { data, body } = parseFrontmatter(await readFile(file, "utf8"));
  const text = (key: string) =>
    typeof data[key] === "string" && data[key] ? (data[key] as string) : undefined;
  return { data, body, text };
}

async function readTopics(dir: string): Promise<Topic[]> {
  const files = (await readdir(dir)).filter(
    (file) => file.endsWith(".md") && file !== "index.md",
  );

  const topics = await Promise.all(
    files.map(async (file) => {
      const slug = file.replace(/\.md$/, "");
      const { body, text } = await readMarkdown(path.join(dir, file));
      return {
        slug,
        title: text("title") ?? slug,
        description: text("description"),
        order: Number(text("order")) || Number.MAX_SAFE_INTEGER,
        body,
      } satisfies Topic;
    }),
  );

  return topics.sort(
    (a, b) => a.order - b.order || a.title.localeCompare(b.title, "pt-BR"),
  );
}

async function readCollection(collection: Collection) {
  const dir = path.join(CONTENT_DIR, collection);
  const items = await readdir(dir, { withFileTypes: true });

  type Source = { slug: string; file: string; folder?: string };
  const sources = items.flatMap((item): Source[] => {
    if (item.isFile() && item.name.endsWith(".md")) {
      return [{ slug: item.name.replace(/\.md$/, ""), file: path.join(dir, item.name) }];
    }
    if (item.isDirectory()) {
      const folder = path.join(dir, item.name);
      return [{ slug: item.name, file: path.join(folder, "index.md"), folder }];
    }
    return [];
  });

  return Promise.all(
    sources.map(async ({ slug, file, folder }) => {
      const { data, body, text } = await readMarkdown(file);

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
        topics: folder ? await readTopics(folder) : undefined,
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
    topics: entry.topics?.map((topic) => ({
      ...topic,
      body: resolveObsidianSyntax(topic.body, index),
    })),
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

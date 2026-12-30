import fs from "node:fs";
import path from "node:path";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

/**
 * Parse a markdown file with JSON frontmatter delimited by `---json` and `---`.
 * Using JSON frontmatter avoids YAML parser dependencies and keeps parsing deterministic.
 */
function parsePostFile(fileName) {
  const slug = fileName.replace(/\.md$/, "");
  const raw = fs.readFileSync(path.join(BLOG_DIR, fileName), "utf8").replace(/\r\n/g, "\n");
  const match = raw.match(/^---json\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) {
    throw new Error(`Invalid frontmatter in blog post: ${fileName}`);
  }
  const meta = JSON.parse(match[1]);
  const body = match[2].trim();
  return {
    slug,
    title: meta.title,
    description: meta.description,
    date: meta.date,
    toolHref: meta.toolHref || "/editor",
    toolLabel: meta.toolLabel || "Open Photo Editor",
    faqs: Array.isArray(meta.faqs) ? meta.faqs : [],
    blocks: parseMarkdownBlocks(body),
  };
}

function parseMarkdownBlocks(md) {
  const lines = md.split("\n");
  const blocks = [];
  let listItems = [];

  const flushList = () => {
    if (listItems.length) {
      blocks.push({ type: "ul", items: listItems });
      listItems = [];
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      continue;
    }
    if (trimmed.startsWith("## ")) {
      flushList();
      blocks.push({ type: "h2", text: trimmed.slice(3).trim() });
    } else if (trimmed.startsWith("### ")) {
      flushList();
      blocks.push({ type: "h3", text: trimmed.slice(4).trim() });
    } else if (trimmed.startsWith("- ")) {
      listItems.push(trimmed.slice(2).trim());
    } else {
      flushList();
      blocks.push({ type: "p", text: trimmed });
    }
  }
  flushList();
  return blocks;
}

export function getAllPosts() {
  if (!fs.existsSync(BLOG_DIR)) return [];
  return fs
    .readdirSync(BLOG_DIR)
    .filter((f) => f.endsWith(".md"))
    .map(parsePostFile)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPostBySlug(slug) {
  const safeSlug = String(slug || "").replace(/[^a-z0-9-]/gi, "");
  const filePath = path.join(BLOG_DIR, `${safeSlug}.md`);
  if (!fs.existsSync(filePath)) return null;
  return parsePostFile(`${safeSlug}.md`);
}

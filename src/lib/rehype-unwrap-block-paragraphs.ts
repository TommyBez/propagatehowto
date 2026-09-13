/**
 * Posts write `<SourceFact><p>…</p></SourceFact>` in MDX. The multi-line body inside that literal
 * `<p>` is parsed as markdown flow, so MDX emits a paragraph (or list) *inside* the paragraph and
 * every article hydrates with a “<p> cannot be a descendant of <p>” error. This plugin drops any
 * paragraph whose only content is block-level nodes, keeping the inner blocks.
 */

type Node = {
  type: string;
  name?: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

const BLOCK_TAGS = new Set([
  "p",
  "ol",
  "ul",
  "table",
  "div",
  "blockquote",
  "pre",
  "figure",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
]);

function isParagraph(node: Node) {
  return (
    (node.type === "element" && node.tagName === "p") ||
    (node.type === "mdxJsxFlowElement" && node.name === "p")
  );
}

function isBlock(node: Node) {
  if (node.type === "mdxJsxFlowElement") return true;
  return node.type === "element" && BLOCK_TAGS.has(node.tagName ?? "");
}

function isBlank(node: Node) {
  return node.type === "text" && (node.value ?? "").trim() === "";
}

const INLINE_JSX = new Set(["a", "em", "strong", "code", "span", "abbr", "cite", "sup", "sub"]);

function isInlineJsx(node: Node) {
  return node.type === "mdxJsxFlowElement" && INLINE_JSX.has(node.name ?? "");
}

function content(node: Node) {
  return (node.children ?? []).filter((child) => !isBlank(child));
}

function wrapsOnlyBlocks(node: Node) {
  const inner = content(node);
  return inner.length > 0 && inner.every(isBlock);
}

/**
 * `<p>\n  <a href>…</a>\n  : text\n</p>` parses as a flow `<a>` followed by one markdown paragraph.
 * The author meant one paragraph, so fold that single inner paragraph back into the outer one.
 */
function canMerge(node: Node) {
  const inner = content(node);
  const paragraphs = inner.filter(isParagraphElement);
  return (
    paragraphs.length === 1 &&
    inner.every((child) => isInlineJsx(child) || isParagraphElement(child))
  );
}

function merged(node: Node): Node {
  const children = content(node).flatMap((child) =>
    isParagraphElement(child) ? (child.children ?? []) : [child],
  );
  return { type: "element", tagName: "p", properties: {}, children };
}

function isParagraphElement(node: Node) {
  return node.type === "element" && node.tagName === "p";
}

/** `<a href>\n  text\n</a>` parses as a flow `<a>` holding a paragraph; keep the link inline. */
function flattenInlineJsx(node: Node) {
  const inner = content(node);
  if (inner.length === 0 || !inner.every(isParagraphElement)) return;
  node.children = inner.flatMap((child) => child.children ?? []);
}

function walk(node: Node) {
  if (!node.children) return;
  const next: Node[] = [];
  for (const child of node.children) {
    walk(child);
    if (isInlineJsx(child)) flattenInlineJsx(child);
    if (isParagraph(child) && canMerge(child)) {
      next.push(merged(child));
    } else if (isParagraph(child) && wrapsOnlyBlocks(child)) {
      next.push(...content(child));
    } else {
      next.push(child);
    }
  }
  node.children = next;
}

export default function rehypeUnwrapBlockParagraphs() {
  return (tree: Node) => {
    walk(tree);
  };
}

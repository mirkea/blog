import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { visit } from "unist-util-visit";

const innerParser = unified().use(remarkParse).use(remarkGfm);

function normalizeMode(value) {
	if (typeof value !== "string") return null;
	const v = value.trim().toLowerCase();
	if (v === "rendered" || v === "formatted") return "rendered";
	if (v === "raw" || v === "text") return "raw";
	return null;
}

function getBlockMode(meta) {
	if (typeof meta !== "string" || !meta.trim()) return null;
	for (const token of meta.trim().split(/\s+/)) {
		const mode = normalizeMode(token);
		if (mode) return mode;
	}
	return null;
}

/**
 * Remark plugin that lets fenced `markdown` / `md` blocks render either as raw
 * wrapped code or as formatted markdown inside a `.md-quote` card.
 *
 * - Post-level default (frontmatter): `markdownBlocks: "raw" | "rendered"` (default: "raw")
 * - Block-level override (fence info): ```markdown rendered  or  ```markdown raw
 *   (aliases: `formatted` -> `rendered`, `text` -> `raw`)
 */
export default function remarkQuotedMarkdown() {
	return (tree, file) => {
		const postMode = normalizeMode(file?.data?.astro?.frontmatter?.markdownBlocks) ?? "raw";

		visit(tree, "code", (node, index, parent) => {
			if (!parent || typeof index !== "number") return;
			const lang = (node.lang || "").toLowerCase();
			if (lang !== "markdown" && lang !== "md") return;

			const mode = getBlockMode(node.meta) ?? postMode;
			if (mode !== "rendered") return;

			const innerTree = innerParser.parse(node.value || "");

			// Keep headings compact and out of the parent post's h2/h3 document outline,
			// and keep raw HTML inert inside quoted markdown excerpts.
			visit(innerTree, (inner) => {
				if (inner.type === "heading") {
					const depth = Math.min(Math.max(inner.depth || 2, 1), 6);
					inner.type = "paragraph";
					inner.data = {
						...inner.data,
						hName: "p",
						hProperties: {
							className: ["md-quote-heading", `md-quote-h${depth}`],
						},
					};
				} else if (inner.type === "html") {
					inner.type = "text";
				}
			});

			parent.children[index] = {
				type: "blockquote",
				data: {
					hName: "div",
					hProperties: {
						className: ["md-quote"],
						"data-md-quote": "rendered",
					},
				},
				children: innerTree.children,
			};
		});
	};
}

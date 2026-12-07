import GithubSlugger from "github-slugger";
import { visit } from "unist-util-visit";

const textOf = (node) => node.type === "text" ? node.value : (node.children ?? []).map(textOf).join("");
const text = (value) => ({ type: "text", value });
const element = (tagName, properties, children) => ({ type: "element", tagName, properties, children });

// Build section permalinks from the compiled headings, including inline markup.
export default function rehypeArticleNavigation() {
  return (tree, file) => {
    const english = /(?:^|[/\\])en\.mdx$/.test(file.path ?? "");
    const slugger = new GithubSlugger();
    visit(tree, "element", (node) => {
      if (node.tagName === "pre") {
        node.properties ??= {};
        node.properties["data-raw-code"] = textOf(node);
      }
      if (node.tagName !== "h2" && node.tagName !== "h3") return;
      const title = textOf(node);
      const id = `section-${slugger.slug(title)}`;
      node.properties ??= {};
      node.properties.id = id;
      node.children.push(element("a", {
        href: `#${id}`, className: ["heading-anchor"],
        ariaLabel: english ? `Link to ${title}` : `連結至「${title}」`,
      }, [text("#")]));
    });
  };
}

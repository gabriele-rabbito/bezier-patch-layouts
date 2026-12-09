import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { visit } from "unist-util-visit"
import { readFileSync } from "fs"

const config = await loadQuartzConfig()

// Headings: Source Sans 3 (variable successor of Source Sans Pro), extra weights
config.configuration.theme.typography.header = {
  name: "Source Sans 3",
  weights: [200, 300, 400, 500, 600, 700],
}

// Body text: Source Sans 3, including 360 for the main content column
config.configuration.theme.typography.body = {
  name: "Source Sans 3",
  weights: [360, 400, 500, 600, 700],
  includeItalic: true,
}

// Code font (entity labels): Source Code Pro, Regular and Medium
config.configuration.theme.typography.code = {
  name: "Source Code Pro",
  weights: [400, 500, 600, 700],
}

// Control point symbols: `<arrow>` and `<crossed-square>` (inline code) become
// sticker links to the "Arrows and Crossed Squares" page
const STICKER_PAGE = "arrows-and-crossed-squares"
const STICKERS: Record<string, { cls: string; name: string }> = {
  "<arrow>": { cls: "cp-arrow", name: "arrow" },
  "<crossed-square>": { cls: "cp-crossed-square", name: "crossed square" },
}
function stickerHref(slug: string) {
  const depth = (slug.match(/\//g) || []).length
  return (depth ? "../".repeat(depth) : "./") + STICKER_PAGE
}

// Entity labels (`PATCH α`, `EDGE A : G2`, `VIEW 1`, `P1`): wrap the category words,
// with the space after them, and the P of control point labels (only when digits
// follow it), so custom.scss can shrink them (.label-kind)
const KIND = /\(MIRRORED\)|\b(?:(?:CURVATURE|GRAPH|SYMMETRY|PLANES?|ISOCURVE|EXTRUSION|PATCH|CURVE|EDGE|CONNECTION|VIEW)\b ?|P(?=\d+\b))/g
function labelSmallCaps() {
  return (tree: any, file: any) => {
    visit(tree, "element", (node: any, index: any, parent: any) => {
      if (node.tagName !== "code" || parent?.tagName === "pre") return

      // Sticker placeholders
      const text = node.children.map((c: any) => c.value ?? "").join("").trim()
      const sticker = STICKERS[text]
      if (sticker && parent && typeof index === "number") {
        parent.children[index] = {
          type: "element",
          tagName: "a",
          properties: {
            className: ["cp-sticker", sticker.cls],
            href: stickerHref(String(file.data.slug ?? "")),
            "aria-label": `${sticker.name} (see Arrows and Crossed Squares)`,
            title: "Arrows and Crossed Squares",
          },
          children: [],
        }
        return
      }

      // Entity labels
      node.children = node.children.flatMap((child: any) => {
        if (child.type !== "text") return [child]
        const out: any[] = []
        let last = 0
        for (const m of child.value.matchAll(KIND)) {
          if (m.index! > last) out.push({ type: "text", value: child.value.slice(last, m.index) })
          out.push({ type: "element", tagName: "span", properties: { className: ["label-kind"] },
                     children: [{ type: "text", value: m[0] }] })
          last = m.index! + m[0].length
        }
        if (last < child.value.length) out.push({ type: "text", value: child.value.slice(last) })
        return out.length ? out : [child]
      })
    })
  }
}
config.plugins.transformers.push({ name: "LabelSmallCaps", htmlPlugins: () => [labelSmallCaps] })

// Menu overlay (wide and medium layouts): script in quartz/menu-overlay.js
config.plugins.transformers.push({
  name: "MenuOverlay",
  externalResources: () => ({
    js: [{ loadTime: "afterDOMReady", contentType: "inline", script: readFileSync("quartz/menu-overlay.js", "utf8") }],
  }),
})

// Web images: show the copy from quartz/static/web, click opens the full-res original
config.plugins.transformers.push({
  name: "WebImages",
  htmlPlugins: () => [
    () => (tree: any) => {
      visit(tree, "element", (node: any, index: any, parent: any) => {
        if (node.tagName !== "img" || !parent || index === undefined) return
        const src = String(node.properties?.src ?? "")
        if (!/(^|\/)assets\/[^/]+\.png$/i.test(src)) return
        node.properties.src = src.replace(/(^|\/)assets\/([^/]+)$/, (_m: string, pre: string, file: string) =>
          `${pre}static/web/${decodeURIComponent(file).replace(/ /g, "-")}`)
        parent.children[index] = {
          type: "element",
          tagName: "a",
          properties: { href: src, target: "_blank", rel: "noopener", className: ["bpl-full-res"], title: "Open full resolution" },
          children: [node],
        }
        return "skip"
      })
    },
  ],
})

// Article header (AN style): eyebrow, date, title and subtitle from Properties
function formatDate(d: any): string {
  if (!d) return ""
  const iso = typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.trim())
  if (!(d instanceof Date) && !iso) return String(d)
  const date = d instanceof Date ? d : new Date(d.trim())
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
}
// `text` in a property becomes inline code, like in the note body
function inlineCode(s: string): any[] {
  return s.split(/(`[^`]+`)/).filter(Boolean).map((part) =>
    part.length > 2 && part.startsWith("`") && part.endsWith("`")
      ? { type: "element", tagName: "code", properties: {}, children: [{ type: "text", value: part.slice(1, -1) }] }
      : { type: "text", value: part })
}
config.plugins.transformers.push({
  name: "ArticleHeader",
  htmlPlugins: () => [
    () => (tree: any, file: any) => {
      if (String(file.data.slug ?? "") === "index") return
      const fm = file.data.frontmatter ?? {}
      const el = (tag: string, cls: string, kids: any[]) =>
        ({ type: "element", tagName: tag, properties: { className: [cls] }, children: kids })
      const eyebrow: any[] = []
      if (fm.eyebrow) eyebrow.push(el("span", "bpl-eyebrow-category", [{ type: "text", value: String(fm.eyebrow) }]))
      const date = formatDate(fm.date)
      if (date) eyebrow.push(el("span", "bpl-eyebrow-date", [{ type: "text", value: date }]))
      const children: any[] = []
      if (eyebrow.length) children.push(el("div", "bpl-eyebrow", eyebrow))
      children.push(el("h1", "bpl-title", inlineCode(String(fm.title ?? file.stem ?? ""))))
      if (fm.subtitle) children.push(el("p", "bpl-subtitle", inlineCode(String(fm.subtitle))))
      const header = el("header", "bpl-article-header", children)
      // Same label styling and stickers as the body text
      labelSmallCaps()({ type: "root", children: [header] }, file)
      tree.children.unshift(header)
    },
  ],
})

// Carousel: > [!carousel] callouts become image carousels (script in quartz/carousel.js)
config.plugins.transformers.push({
  name: "Carousel",
  externalResources: () => ({
    js: [{ loadTime: "afterDOMReady", contentType: "inline", script: readFileSync("quartz/carousel.js", "utf8") }],
  }),
})

// Source Serif 4 Bold, for the "Library" menu button
config.plugins.transformers.push({
  name: "SerifFont",
  externalResources: () => ({
    css: [{ content: "https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,700&display=swap" }],
  }),
})

export default config
export const layout = await loadQuartzLayout()

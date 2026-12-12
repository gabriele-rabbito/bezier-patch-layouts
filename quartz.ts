import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { visit } from "unist-util-visit"
import { readFileSync } from "fs"

const config = await loadQuartzConfig()

// Headings: Source Sans 3 (variable successor of Source Sans Pro), extra weights
config.configuration.theme.typography.header = {
  name: "Source Sans 3",
  weights: [200, 300, 400, 500, 600, 670, 700],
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
// Keep a sticker together with the brackets and punctuation touching it (no lone "(" or ")" at a line break)
function glueSticker(parent: any, index: number) {
  const prev = parent.children[index - 1]
  const next = parent.children[index + 1]
  const before = prev?.type === "text" ? (String(prev.value).match(/[(\[]+$/) ?? [""])[0] : ""
  const after = next?.type === "text" ? (String(next.value).match(/^[)\]]*[.,;:!?]*/) ?? [""])[0] : ""
  if (!before && !after) return
  if (before) prev.value = String(prev.value).slice(0, -before.length)
  if (after) next.value = String(next.value).slice(after.length)
  const kids: any[] = []
  if (before) kids.push({ type: "text", value: before })
  kids.push(parent.children[index])
  if (after) kids.push({ type: "text", value: after })
  parent.children[index] = { type: "element", tagName: "span", properties: { className: ["bpl-nowrap"] }, children: kids }
}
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
        glueSticker(parent, index)
        return
      }

      // Entity labels: plain text in the surrounding typeface, all-capital words in Title Case
      if (!parent || typeof index !== "number") return
      const label = text.replace(/\b([A-Z])([A-Z]+)\b/g, (_m: string, a: string, b: string) => a + b.toLowerCase())
      if (parent.tagName === "strong" && parent.children.length === 1) {
        parent.tagName = "span"
        parent.properties = { className: ["bpl-label-red"] }
      }
      parent.children[index] = {
        type: "element",
        tagName: "span",
        properties: { className: ["bpl-label"] },
        children: [{ type: "text", value: label }],
      }
      return "skip"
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

// Did the note itself set a title property? (Quartz fills in the file name otherwise)
function hasTitleProperty(file: any): boolean {
  try {
    const src = readFileSync(String(file.path ?? file.data.filePath), "utf8")
    const fm = src.match(/^---\r?\n([\s\S]*?)\r?\n---/)
    return !!fm && /^title\s*:/m.test(fm[1])
  } catch {
    return true
  }
}
// Article header (AN style): eyebrow, date, title and subtitle from Properties
function formatDate(d: any): string {
  if (!d) return ""
  const iso = typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.trim())
  if (!(d instanceof Date) && !iso) return String(d)
  const date = d instanceof Date ? d : new Date(d.trim())
  return date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })
}
// A property value as text; a value starting with [[…]] is read by YAML as a list, so rebuild the link
function propText(v: any): string {
  if (v == null) return ""
  if (Array.isArray(v)) return v.map((x) => (Array.isArray(x) ? "[[" + x.map(propText).join(", ") + "]]" : propText(x))).join(" ")
  return String(v)
}
// Note links in properties: [[Note|text]] → link to the note's page
function slugifyName(s: string): string {
  return s.trim().toLowerCase().replace(/&/g, "-and-").replace(/%/g, "-percent").replace(/[?#]/g, "").replace(/\s+/g, "-")
}
function noteHref(target: string, fromSlug: string, allSlugs: string[]): string {
  const [name, heading] = target.split("#")
  const want = slugifyName(name)
  const slug = allSlugs.find((s) => s === want) || allSlugs.find((s) => s.endsWith("/" + want)) || want
  const depth = (fromSlug.match(/\//g) || []).length
  const anchor = heading ? "#" + slugifyName(heading) : ""
  return (depth ? "../".repeat(depth) : "./") + slug + anchor
}
// `text` → inline code (then a plain label), [[Note|text]] → note link, <br> or a line break → new line
function inlineCode(s: string, fromSlug = "", allSlugs: string[] = []): any[] {
  return s.split(/(`[^`]+`|\[\[[^\]]+\]\]|<br\s*\/?>|\n)/i).filter(Boolean).map((part) => {
    if (part === "\n" || /^<br\s*\/?>$/i.test(part))
      return { type: "element", tagName: "br", properties: {}, children: [] }
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`"))
      return { type: "element", tagName: "code", properties: {}, children: [{ type: "text", value: part.slice(1, -1) }] }
    if (part.startsWith("[[") && part.endsWith("]]")) {
      const [target, alias] = part.slice(2, -2).split("|")
      return { type: "element", tagName: "a", properties: { href: noteHref(target, fromSlug, allSlugs), className: ["internal", "bpl-link"] },
               children: [{ type: "text", value: (alias ?? target.split("#").pop() ?? target).trim() }] }
    }
    return { type: "text", value: part }
  })
}
config.plugins.transformers.push({
  name: "ArticleHeader",
  htmlPlugins: (ctx: any) => [
    () => (tree: any, file: any) => {
      const fm = file.data.frontmatter ?? {}
      const slug = String(file.data.slug ?? "")
      if (slug === "index" && !fm.eyebrow && !fm.date && !fm.subtitle) return
      const allSlugs: string[] = (ctx?.allSlugs ?? []).map(String)
      const el = (tag: string, cls: string, kids: any[]) =>
        ({ type: "element", tagName: tag, properties: { className: [cls] }, children: kids })
      const eyebrow: any[] = []
      if (fm.eyebrow) eyebrow.push(el("div", "bpl-eyebrow-category", [{ type: "text", value: propText(fm.eyebrow).toUpperCase() }]))
      const date = formatDate(fm.date)
      if (date) eyebrow.push(el("div", "bpl-eyebrow-date", [{ type: "text", value: date }]))
      const children: any[] = []
      if (eyebrow.length) children.push(el("div", "bpl-eyebrow", eyebrow))
      if (hasTitleProperty(file)) children.push(el("h1", "bpl-title", inlineCode(propText(fm.title ?? file.stem ?? ""), slug, allSlugs)))
      if (fm.subtitle) children.push(el("p", "bpl-subtitle", inlineCode(propText(fm.subtitle), slug, allSlugs)))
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

// Dateline: ==Text== at the start of a line becomes "TEXT —" (AN style)
config.plugins.transformers.push({
  name: "Dateline",
  htmlPlugins: () => [
    () => (tree: any) => {
      visit(tree, "element", (node: any) => {
        if (node.tagName !== "p") return
        let lineStart = true
        for (const child of node.children) {
          if (child.type === "text" && !String(child.value).trim()) continue
          if (child.type === "element" && child.tagName === "br") { lineStart = true; continue }
          if (lineStart && child.type === "element") {
            const cls = child.properties?.className ?? []
            const classes = Array.isArray(cls) ? cls : [cls]
            if (child.tagName === "mark" || classes.includes("text-highlight")) {
              child.tagName = "span"
              child.properties = { className: ["bpl-dateline"] }
              const upper = (n: any) => { if (n.type === "text") n.value = String(n.value).toUpperCase(); (n.children || []).forEach(upper) }
              upper(child)
              node.children.splice(node.children.indexOf(child) + 1, 0, { type: "element", tagName: "span", properties: { className: ["bpl-dateline-dash"] }, children: [{ type: "text", value: " \u2014" }] })
            }
          }
          lineStart = false
        }
      })
    },
  ],
})

// Under construction: a note with the property construction: true shows only this placeholder
config.plugins.transformers.push({
  name: "UnderConstruction",
  htmlPlugins: () => [
    () => (tree: any, file: any) => {
      const v = file.data.frontmatter?.construction
      if (!(v === true || String(v).toLowerCase() === "true")) return
      const depth = (String(file.data.slug ?? "").match(/\//g) || []).length
      const libraryHref = (depth ? "../".repeat(depth) : "./") + "library"
      tree.children = [{
        type: "element",
        tagName: "div",
        properties: { className: ["bpl-construction"] },
        children: [
          { type: "element", tagName: "span", properties: { className: ["bpl-construction-ring"], "aria-hidden": "true" },
            children: [{ type: "element", tagName: "span", properties: { className: ["bpl-construction-icon"] }, children: [] }] },
          { type: "element", tagName: "p", properties: { className: ["bpl-construction-text"] }, children: [{ type: "text", value: "Page Under Construction" }] },
          { type: "element", tagName: "p", properties: { className: ["bpl-construction-link"] },
            children: [{ type: "element", tagName: "a", properties: { href: libraryHref, className: ["internal", "bpl-link"] }, children: [{ type: "text", value: "Back to Library" }] }] },
        ],
      }]
    },
  ],
})

// Clean titles (no <br>, no markup) for everything except the page's own header:
// browser tab, Library, breadcrumbs, search and link previews. The subtitle becomes the preview text.
config.plugins.transformers.push({
  name: "CleanTitles",
  htmlPlugins: () => [
    () => (_tree: any, file: any) => {
      const fm = file.data.frontmatter
      if (!fm) return
      const clean = (s: any) => propText(s)
        .replace(/<br\s*\/?>/gi, " ")
        .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
        .replace(/\[\[([^\]]+)\]\]/g, (_m: string, t: string) => t.split("#").pop() ?? t)
        .replace(/`([^`]+)`/g, (_m: string, t: string) => t.replace(/\b([A-Z])([A-Z]+)\b/g, (_n: string, a: string, b: string) => a + b.toLowerCase()))
        .replace(/\s+/g, " ")
        .trim()
      // Shared-link preview: the image named in the "preview" property, otherwise the site's default
      if (fm.preview) {
        const raw = propText(fm.preview).replace(/^!?\[\[|\]\]$/g, "").split("|")[0].trim()
        const name = (raw.split("/").pop() ?? raw).replace(/ /g, "-").replace(/\.png$/i, "")
        fm.socialImage = "preview/" + name + ".jpg"
      } else if (!fm.socialImage) {
        fm.socialImage = "og-image.png"
      }
      if (fm.title) fm.title = clean(fm.title)
      if (fm["library-title"]) fm.title = clean(fm["library-title"])
      if (fm.subtitle) fm.subtitle = clean(fm.subtitle)
      const description = fm.description ? clean(fm.description) : fm.subtitle
      if (description) {
        fm.description = description
        file.data.description = description
      } else if (file.data.description) {
        // No subtitle: clean the text-based description (writing markers, line breaks)
        file.data.description = String(file.data.description).replace(/<br\s*\/?>/gi, " ").replace(/\+\+|::|==/g, "").replace(/\s+/g, " ").trim()
      }
    },
  ],
})

// Writing styles: ++text++ = black subtitle style, ::text:: = grey subtitle style
// A whole paragraph wrapped in the markers gets the style (links and labels inside are fine); short runs inside a sentence too
const STYLE_MARKS: Record<string, string> = { "++": "bpl-style-subtitle", "::": "bpl-style-subtitle-grey" }
config.plugins.transformers.push({
  name: "WritingStyles",
  htmlPlugins: () => [
    () => (tree: any) => {
      visit(tree, "element", (node: any) => {
        if (node.tagName !== "p" || !node.children.length) return
        const first = node.children[0]
        const last = node.children[node.children.length - 1]
        for (const [mark, cls] of Object.entries(STYLE_MARKS)) {
          const a = first.type === "text" ? String(first.value).trimStart() : ""
          const b = last.type === "text" ? String(last.value).trimEnd() : ""
          if (a.startsWith(mark) && !/\s/.test(a.charAt(mark.length)) && b.endsWith(mark) && (first !== last || a.length > 2 * mark.length)) {
            first.value = a.slice(mark.length)
            last.value = String(last.value).trimEnd().slice(0, -mark.length)
            const c = Array.isArray(node.properties?.className) ? node.properties.className : []
            node.properties = { ...(node.properties || {}), className: [...c, cls] }
            // Markers may also wrap each line: remove them at every line start and end
            const esc = mark.replace(/[+]/g, "\\+")
            for (const ch of node.children) {
              if (ch.type === "text") ch.value = String(ch.value).replace(new RegExp(esc + "(\\s*)$"), "$1").replace(new RegExp("^(\\s*)" + esc), "$1")
            }
            return
          }
        }
        node.children = node.children.flatMap((child: any) => {
          if (child.type !== "text") return [child]
          const parts = String(child.value).split(/(\+\+(?=\S)[^+\n]*?\S\+\+|::(?=\S)[^:\n]*?\S::)/)
          if (parts.length === 1) return [child]
          return parts.filter(Boolean).map((part: string) => {
            const mark = part.slice(0, 2)
            if (STYLE_MARKS[mark] && part.length > 4 && part.endsWith(mark))
              return { type: "element", tagName: "span", properties: { className: [STYLE_MARKS[mark]] }, children: [{ type: "text", value: part.slice(2, -2) }] }
            return { type: "text", value: part }
          })
        })
      })
    },
  ],
})

// Centered page: property centered: true puts everything below the page header in the vertical middle of the screen
config.plugins.transformers.push({
  name: "CenteredPage",
  htmlPlugins: () => [
    () => (tree: any, file: any) => {
      const v = file.data.frontmatter?.centered
      if (!(v === true || String(v).toLowerCase() === "true")) return
      const isHeader = (c: any) => c.type === "element" && c.tagName === "header"
      tree.children = [
        ...tree.children.filter(isHeader),
        { type: "element", tagName: "div", properties: { className: ["bpl-centered-body"] }, children: tree.children.filter((c: any) => !isHeader(c)) },
      ]
    },
  ],
})

// No footer: property footer: false hides the divider, footer logo and breadcrumbs on that page
config.plugins.transformers.push({
  name: "NoFooter",
  htmlPlugins: () => [
    () => (tree: any, file: any) => {
      const v = file.data.frontmatter?.footer
      if (!(v === false || String(v).toLowerCase() === "false")) return
      tree.children.push({ type: "element", tagName: "span", properties: { className: ["bpl-no-footer"], hidden: true }, children: [] })
    },
  ],
})

export default config
export const layout = await loadQuartzLayout()

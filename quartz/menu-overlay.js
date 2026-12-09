(function () {
  const OPEN = "bpl-menu-open"
  let indexPromise = null

  function rootPath() {
    const slug = document.body.dataset.slug || ""
    const depth = (slug.match(/\//g) || []).length
    return depth ? "../".repeat(depth) : "./"
  }
  function loadIndex() {
    if (!indexPromise) {
      indexPromise = fetch(new URL(rootPath() + "static/contentIndex.json", location.href))
        .then((r) => r.json())
        .catch(() => { indexPromise = null; return {} })
    }
    return indexPromise
  }
  function buildTree(index) {
    const root = { title: "", path: "", children: {}, pages: [] }
    for (const [slug, data] of Object.entries(index)) {
      if (slug === "index" || slug === "tags" || slug.startsWith("tags/")) continue
      const parts = slug.split("/")
      let node = root
      let path = ""
      for (const part of parts.slice(0, -1)) {
        path += part + "/"
        node = node.children[part] = node.children[part] || { title: part, path, children: {}, pages: [] }
      }
      const last = parts[parts.length - 1]
      if (last === "index") node.title = data.title || node.title
      else node.pages.push({ slug, title: data.title || last })
    }
    return root
  }
  const byTitle = (a, b) => a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: "base" })

  function renderList(node, base, current, counter) {
    const ul = document.createElement("ul")
    const link = (href, title, isCurrent) => {
      const a = document.createElement("a")
      a.href = href
      a.textContent = title
      a.style.setProperty("--i", String(counter.n++))
      if (isCurrent) a.setAttribute("aria-current", "page")
      return a
    }
    for (const folder of Object.values(node.children).sort(byTitle)) {
      const li = document.createElement("li")
      li.className = "bpl-library-folder"
      li.appendChild(link(base + folder.path, folder.title, current === folder.path + "index"))
      if (Object.keys(folder.children).length || folder.pages.length) li.appendChild(renderList(folder, base, current, counter))
      ul.appendChild(li)
    }
    for (const page of node.pages.sort(byTitle)) {
      const li = document.createElement("li")
      li.appendChild(link(base + page.slug, page.title, current === page.slug))
      ul.appendChild(li)
    }
    return ul
  }

  function ensureOverlay() {
    let overlay = document.querySelector(".bpl-library")
    if (overlay) return overlay
    overlay = document.createElement("div")
    overlay.className = "bpl-library"
    overlay.innerHTML = '<div class="bpl-library-inner"><div class="bpl-library-col"><h2 class="bpl-library-title">Library</h2><nav class="bpl-library-list" aria-label="Library"></nav></div></div>'
    overlay.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false) })
    document.body.appendChild(overlay)
    return overlay
  }
  async function fillLibrary() {
    const list = ensureOverlay().querySelector(".bpl-library-list")
    const index = await loadIndex()
    list.replaceChildren(renderList(buildTree(index), rootPath(), document.body.dataset.slug || "", { n: 1 }))
  }

  function setOpen(open) {
    document.documentElement.classList.toggle(OPEN, open)
    const button = document.querySelector(".bpl-menu-button")
    if (button) button.setAttribute("aria-expanded", String(open))
    if (open) fillLibrary()
  }
  function setup() {
    ensureOverlay()
    if (document.querySelector(".bpl-menu-button")) return
    const button = document.createElement("button")
    button.type = "button"
    button.className = "bpl-menu-button"
    button.setAttribute("aria-expanded", "false")
    button.innerHTML = '<span class="bpl-menu-label-open">Library</span><span class="bpl-menu-label-close">Close</span>'
    button.addEventListener("click", () => setOpen(!document.documentElement.classList.contains(OPEN)))
    document.body.appendChild(button)
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false) })
  document.addEventListener("nav", () => { setup(); setOpen(false) })
  setup()
})()

// Contracted layout: the top bar hides on scroll down, comes back on scroll up
;(function () {
  const BAR = 56
  let lastY = window.scrollY
  let ticking = false
  function update() {
    ticking = false
    const root = document.documentElement
    const y = window.scrollY
    if (y <= BAR) { root.classList.remove("bpl-bar-hidden"); lastY = y; return }
    if (Math.abs(y - lastY) < 6) return
    root.classList.toggle("bpl-bar-hidden", y > lastY && !root.classList.contains("bpl-menu-open"))
    lastY = y
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update) } }, { passive: true })
  document.addEventListener("nav", () => { document.documentElement.classList.remove("bpl-bar-hidden"); lastY = window.scrollY })
})()

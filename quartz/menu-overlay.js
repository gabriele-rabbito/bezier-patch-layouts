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
  // "01 – Name" → "Name": the number only sets the order
  const stripOrder = (s) => String(s).replace(/<br\s*\/?>/gi, " ").replace(/\s+/g, " ").trim().replace(/^\d+\s*[-\u2013\u2014._)]?\s*/, "")
  const byKey = (a, b) => a.key.localeCompare(b.key, undefined, { numeric: true, sensitivity: "base" })

  // The "Credits" note sits apart, below a divider at the end of the Library
  const isCredits = (slug, data) => String(data.title || "").trim().toLowerCase() === "credits" || /credits$/i.test(slug.split("/").pop())
  function buildTree(index) {
    const root = { title: "", key: "", path: "", children: {}, pages: [] }
    for (const [slug, data] of Object.entries(index)) {
      if (isCredits(slug, data)) continue
      if ((data.tags || []).some((t) => t === "footer" || t === "hidden")) continue
      if (slug === "index" || slug === "tags" || slug.startsWith("tags/")) continue
      const parts = slug.split("/")
      const fileParts = String(data.filePath || "").split("/")
      const dirs = fileParts.slice(0, -1)
      let node = root
      let path = ""
      parts.slice(0, -1).forEach((part, i) => {
        path += part + "/"
        const name = dirs[i] || part
        node = node.children[part] = node.children[part] || { title: name, key: name, path, children: {}, pages: [] }
      })
      const last = parts[parts.length - 1]
      if (last === "index") continue
      const fileName = (fileParts[fileParts.length - 1] || last).replace(/\.md$/, "")
      node.pages.push({ slug, title: data.title || fileName, key: fileName })
    }
    return root
  }

  function renderList(node, base, current, counter) {
    const ul = document.createElement("ul")
    for (const folder of Object.values(node.children).sort(byKey)) {
      const li = document.createElement("li")
      li.className = "bpl-library-folder"
      const name = document.createElement("span")
      name.className = "bpl-library-folder-name"
      name.textContent = stripOrder(folder.title)
      name.style.setProperty("--i", String(counter.n++))
      li.appendChild(name)
      if (Object.keys(folder.children).length || folder.pages.length) li.appendChild(renderList(folder, base, current, counter))
      ul.appendChild(li)
    }
    for (const page of node.pages.sort(byKey)) {
      const li = document.createElement("li")
      const a = document.createElement("a")
      a.href = base + page.slug
      a.textContent = stripOrder(page.title)
      a.style.setProperty("--i", String(counter.n++))
      if (current === page.slug) a.setAttribute("aria-current", "page")
      li.appendChild(a)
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
    overlay.addEventListener("click", (e) => {
      const a = e.target.closest("a")
      if (!a) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
      // Play the closing animation, then load the page fully (the white page still covers the old one)
      e.preventDefault()
      e.stopPropagation()
      setOpen(false)
      const url = new URL(a.href, location.href)
      if (url.pathname === location.pathname) { try { sessionStorage.setItem("bpl-same-page", "1") } catch (err) {} }
      setTimeout(() => { location.href = url.href }, Math.max(0, closeEndsAt - performance.now()))
    })
    document.body.appendChild(overlay)
    return overlay
  }
  async function fillLibrary() {
    const overlay = ensureOverlay()
    const list = overlay.querySelector(".bpl-library-list")
    const index = await loadIndex()
    const counter = { n: 1 }
    list.replaceChildren(renderList(buildTree(index), rootPath(), document.body.dataset.slug || "", counter))
    const credits = Object.entries(index).find(([s, d]) => isCredits(s, d))
    if (credits) {
      const hr = document.createElement("hr")
      hr.className = "bpl-library-divider"
      hr.style.setProperty("--i", String(counter.n++))
      const ul = document.createElement("ul")
      ul.className = "bpl-library-end"
      const li = document.createElement("li")
      const a = document.createElement("a")
      a.href = rootPath() + credits[0]
      a.textContent = stripOrder(credits[1].title || "Credits")
      a.style.setProperty("--i", String(counter.n++))
      if ((document.body.dataset.slug || "") === credits[0]) a.setAttribute("aria-current", "page")
      li.appendChild(a)
      ul.appendChild(li)
      list.append(hr, ul)
      const names = list.querySelectorAll(".bpl-library-folder-name")
      const lastName = names[names.length - 1]
      if (lastName) requestAnimationFrame(() => { hr.style.width = lastName.getBoundingClientRect().width + "px" })
    }
    overlay.style.setProperty("--n", String(counter.n))
  }

  // Stickers link to the note tagged "stickers", wherever it is and whatever its name
  async function linkStickers() {
    const stickers = document.querySelectorAll("a.cp-sticker")
    if (!stickers.length) return
    const index = await loadIndex()
    const entry = Object.entries(index).find(([, d]) => (d.tags || []).includes("stickers"))
    if (!entry) return
    stickers.forEach((a) => a.setAttribute("href", rootPath() + entry[0]))
  }
  // Footer logo (wide layout): between the divider and the breadcrumbs, links home
  function footerLogo() {
    if (document.querySelector(".bpl-footer-logo")) return
    const hr = document.querySelector(".center > hr")
    if (!hr) return
    const a = document.createElement("a")
    a.className = "bpl-footer-logo"
    a.href = rootPath()
    a.setAttribute("aria-label", "Home")
    hr.after(a)
  }
  // Footer note: the text of the note tagged "footer", shown below the footer logo
  let footerNote = null
  async function footerText() {
    const logo = document.querySelector(".bpl-footer-logo")
    if (!logo || document.querySelector(".bpl-footer-note")) return
    if (footerNote === null) {
      footerNote = ""
      const index = await loadIndex()
      const entry = Object.entries(index).find(([, d]) => (d.tags || []).includes("footer"))
      if (entry) {
        const pageUrl = new URL(rootPath() + entry[0], location.href)
        const html = await fetch(pageUrl).then((r) => r.text()).catch(() => "")
        const doc = new DOMParser().parseFromString(html, "text/html")
        const view = doc.querySelector(".center > article .markdown-preview-view")
        if (view) {
          view.querySelectorAll(".bpl-article-header, [hidden]").forEach((e) => e.remove())
          view.querySelectorAll("a[href]").forEach((a) => a.setAttribute("href", new URL(a.getAttribute("href"), pageUrl).href))
          footerNote = view.innerHTML.trim()
        }
      }
    }
    if (!footerNote || document.querySelector(".bpl-footer-note")) return
    const credits = Object.entries(await loadIndex()).find(([s, d]) => isCredits(s, d))
    const box = document.createElement(credits ? "a" : "div")
    box.className = "bpl-footer-note"
    if (credits) box.href = rootPath() + credits[0]
    box.innerHTML = footerNote
    box.querySelectorAll("a").forEach((a) => { const s = document.createElement("span"); s.innerHTML = a.innerHTML; a.replaceWith(s) })
    logo.after(box)
  }
  // Breadcrumbs above the footer divider
  function moveBreadcrumbs() {
    const hr = document.querySelector(".center > hr")
    const bc = document.querySelector(".breadcrumb-container")
    if (hr && bc && hr.previousElementSibling !== bc) hr.before(bc)
  }
  // Breadcrumbs: hide the order numbers
  function tidyBreadcrumbs() {
    document.querySelectorAll(".breadcrumb-container a").forEach((a) => { a.textContent = stripOrder(a.textContent) })
  }

  // Closing plays the opening backwards, then the white page fades
  let closeTimer = null
  let closeEndsAt = 0
  function finishClose() {
    closeTimer = null
    document.documentElement.classList.remove(OPEN, "bpl-menu-closing")
  }
  function setOpen(open) {
    const root = document.documentElement
    const button = document.querySelector(".bpl-menu-button")
    if (button) button.setAttribute("aria-expanded", String(open))
    if (open) {
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = null }
      root.classList.remove("bpl-menu-closing")
      root.classList.add(OPEN)
      fillLibrary()
      return
    }
    if (!root.classList.contains(OPEN) || root.classList.contains("bpl-menu-closing")) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const n = Number(getComputedStyle(ensureOverlay()).getPropertyValue("--n")) || 0
    root.classList.add("bpl-menu-closing")
    const wait = reduce ? 0 : Math.min(n * 20, 300) + 300
    closeEndsAt = performance.now() + wait
    closeTimer = setTimeout(finishClose, wait)
  }
  function setup() {
    ensureOverlay()
    tidyBreadcrumbs()
    document.title = stripOrder(document.title)
    moveBreadcrumbs()
    footerLogo()
    footerText()
    linkStickers()
    if (document.querySelector(".bpl-menu-button")) return
    const button = document.createElement("button")
    button.type = "button"
    button.className = "bpl-menu-button"
    button.setAttribute("aria-label", "Library")
    button.setAttribute("aria-expanded", "false")
    button.addEventListener("click", () => { const c = document.documentElement.classList; setOpen(!(c.contains(OPEN) && !c.contains("bpl-menu-closing"))) })
    document.body.appendChild(button)
  }
  // [[Library|text]] links open the Library page
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]")
    if (!a) return
    const path = new URL(a.href, location.href).pathname.replace(/\/+$/, "")
    if (!/(^|\/)library$/i.test(path)) return
    e.preventDefault()
    e.stopPropagation()
    setOpen(true)
  }, true)
  // Stickers and note links: full page load (no quick jump; the fade-in starts fresh)
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a.cp-sticker, .center > article a.internal, a.bpl-footer-logo, a.bpl-footer-note, .page-title a, .breadcrumb-container a")
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin || /(^|\/)library\/?$/i.test(url.pathname)) return
    e.preventDefault()
    e.stopPropagation()
    if (url.pathname === location.pathname) { try { sessionStorage.setItem("bpl-same-page", "1") } catch (err) {} }
    location.href = url.href
  }, true)
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false) })
  // After a page change the Library is always fully closed, even mid-animation
  document.addEventListener("nav", () => {
    setup()
    if (document.documentElement.classList.contains("bpl-menu-closing")) setTimeout(finishClose, Math.max(0, closeEndsAt - performance.now()))
    else setOpen(false)
  })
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

// Reveal on scroll (AN style): every block after the first image fades in from below, once
;(function () {
  let observer = null
  function setup() {
    if (observer) observer.disconnect()
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const article = document.querySelector(".center > article")
    if (!article) return
    const container = article.querySelector(".markdown-preview-view") || article
    const first = container.querySelector("img, .bpl-carousel, .callout[data-callout='carousel']")
    if (!first) return
    let block = first
    while (block.parentElement && block.parentElement !== container) block = block.parentElement
    if (block.parentElement !== container) return
    const blocks = []
    for (let el = block.nextElementSibling; el; el = el.nextElementSibling) blocks.push(el)
    blocks.push(...document.querySelectorAll(".center > hr, .bpl-footer-logo, .breadcrumb-container"))
    observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add("bpl-reveal-on")
        observer.unobserve(e.target)
      }
    }, { rootMargin: "0px 0px -40px 0px" })
    blocks.forEach((el) => { el.classList.add("bpl-reveal"); observer.observe(el) })
  }
  document.addEventListener("nav", setup)
  setup()
})()


// Reload and back/forward: return to the exact spot, once carousels and fonts are in place
;(function () {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const key = () => "bpl-scroll:" + location.pathname;
  window.addEventListener("pagehide", () => {
    try { sessionStorage.setItem(key(), String(window.scrollY)); } catch (e) {}
  });
  function restore() {
    let y = null;
    try { y = sessionStorage.getItem(key()); } catch (e) {}
    const nav = performance.getEntriesByType("navigation")[0];
    let same = false;
    try { same = !!sessionStorage.getItem("bpl-same-page"); sessionStorage.removeItem("bpl-same-page"); } catch (e) {}
    if (y === null || !nav || (nav.type !== "reload" && nav.type !== "back_forward" && !same)) return;
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    fontsReady.then(() => {
      const target = Number(y);
      requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, target)));
      // Late content (like the footer note) can still grow the page: hold the spot for a moment
      const ro = new ResizeObserver(() => { if (Math.abs(window.scrollY - target) > 1) window.scrollTo(0, target); });
      ro.observe(document.body);
      const stop = () => {
        ro.disconnect();
        window.removeEventListener("wheel", stop);
        window.removeEventListener("touchstart", stop);
        window.removeEventListener("keydown", stop);
      };
      window.addEventListener("wheel", stop, { passive: true });
      window.addEventListener("touchstart", stop, { passive: true });
      window.addEventListener("keydown", stop);
      setTimeout(stop, 2000);
    });
  }
  if (document.readyState === "complete") restore();
  else window.addEventListener("load", restore);
})()

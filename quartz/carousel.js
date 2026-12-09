(function () {
  function build(callout) {
    const items = [...callout.querySelectorAll("img")].map((img) => img.closest("a.bpl-full-res") || img)
    if (!items.length) return
    const root = document.createElement("div")
    root.className = "bpl-carousel"
    const track = document.createElement("div")
    track.className = "bpl-carousel-track"
    items.forEach((el) => {
      const slide = document.createElement("div")
      slide.className = "bpl-carousel-slide"
      slide.appendChild(el)
      track.appendChild(slide)
    })
    const nav = document.createElement("div")
    nav.className = "bpl-carousel-nav"
    const prev = document.createElement("button")
    prev.type = "button"
    prev.className = "bpl-carousel-prev"
    prev.setAttribute("aria-label", "Previous image")
    const next = document.createElement("button")
    next.type = "button"
    next.className = "bpl-carousel-next"
    next.setAttribute("aria-label", "Next image")
    const dots = document.createElement("div")
    dots.className = "bpl-carousel-dots"
    const count = items.length
    const current = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth))
    const go = (i) => track.scrollTo({ left: Math.max(0, Math.min(count - 1, i)) * track.clientWidth, behavior: "smooth" })
    items.forEach((_, i) => {
      const dot = document.createElement("button")
      dot.type = "button"
      dot.setAttribute("aria-label", "Image " + (i + 1))
      dot.addEventListener("click", () => go(i))
      dots.appendChild(dot)
    })
    const update = () => {
      const c = current()
      ;[...dots.children].forEach((d, i) => d.classList.toggle("is-current", i === c))
      prev.disabled = c === 0
      next.disabled = c === count - 1
    }
    prev.addEventListener("click", () => go(current() - 1))
    next.addEventListener("click", () => go(current() + 1))
    track.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true })
    nav.append(prev, dots, next)
    root.append(track, nav)
    if (count < 2) nav.hidden = true
    callout.replaceWith(root)
    update()
  }
  function setup() {
    document.querySelectorAll('.callout[data-callout="carousel"], blockquote.callout.carousel').forEach(build)
  }
  document.addEventListener("nav", setup)
  setup()
})()

import { useEffect, useRef, useState } from 'react'

/* ──────────────────────────────────────────────────────────────────────
   useMotion — gedeeld motion-systeem voor de homepage
   Alles is reduced-motion-bewust en gebruikt IntersectionObserver +
   requestAnimationFrame (geen zware scroll-listeners).
────────────────────────────────────────────────────────────────────── */

const REDUCE_QUERY = '(prefers-reduced-motion: reduce)'

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia(REDUCE_QUERY).matches,
  )

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia(REDUCE_QUERY)
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])

  return reduced
}

/* Wordt `true` zodra het element in beeld scrollt (eenmalig). */
export function useInView(ref, { threshold = 0.18, rootMargin = '0px 0px -48px 0px', once = true } = {}) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) io.unobserve(el)
        } else if (!once) {
          setInView(false)
        }
      },
      { threshold, rootMargin },
    )

    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold, rootMargin, once])

  return inView
}

/* Telt op van 0 → target met easeOutCubic zodra `start` true is. */
export function useCountUp(target, { duration = 1200, start = false } = {}) {
  const reduced = usePrefersReducedMotion()
  const [value, setValue] = useState(0)
  const rafRef = useRef(0)

  useEffect(() => {
    if (!start) return
    if (reduced) { setValue(target); return }

    let startTime = 0
    const tick = (now) => {
      if (!startTime) startTime = now
      const p = Math.min((now - startTime) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(Math.round(target * eased))
      if (p < 1) rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [start, target, duration, reduced])

  return value
}

/* Lichte muis-tilt (lerp) op het kaart-element; uit op touch/reduced/mobiel.
   Listener op het parent-element, transform op `ref` zelf. */
export function useTilt(ref, { max = 4 } = {}) {
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || reduced) return
    if (window.matchMedia('(hover: none)').matches) return
    if (window.innerWidth <= 900) return

    const parent = el.parentElement
    if (!parent) return

    let raf = 0
    let tx = 0, ty = 0  // doel
    let cx = 0, cy = 0  // huidig (lerp)

    const apply = () => {
      raf = 0
      cx += (tx - cx) * 0.12
      cy += (ty - cy) * 0.12
      el.style.transform =
        `perspective(900px) rotateX(${cx.toFixed(2)}deg) rotateY(${cy.toFixed(2)}deg)`
      if (Math.abs(tx - cx) > 0.02 || Math.abs(ty - cy) > 0.02) {
        raf = requestAnimationFrame(apply)
      }
    }
    const schedule = () => { if (!raf) raf = requestAnimationFrame(apply) }

    const onMove = (e) => {
      const r = parent.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width - 0.5
      const py = (e.clientY - r.top) / r.height - 0.5
      tx = py * -2 * max
      ty = px * 2 * max
      schedule()
    }
    const onLeave = () => { tx = 0; ty = 0; schedule() }

    parent.addEventListener('mousemove', onMove)
    parent.addEventListener('mouseleave', onLeave)
    return () => {
      parent.removeEventListener('mousemove', onMove)
      parent.removeEventListener('mouseleave', onLeave)
      cancelAnimationFrame(raf)
      el.style.transform = ''
    }
  }, [ref, max, reduced])
}

/* ── Gedeelde parallax-manager: één scroll-listener voor alle items ──── */

const parallaxItems = new Set()
let parallaxRaf = 0
let parallaxListening = false

function parallaxUpdate() {
  parallaxRaf = 0
  const vh = window.innerHeight
  parallaxItems.forEach((item) => {
    const r = item.el.getBoundingClientRect()
    const offset = r.top + r.height / 2 - vh / 2
    item.el.style.transform = `translate3d(0, ${(offset * item.speed).toFixed(1)}px, 0)`
  })
}

function parallaxOnScroll() {
  if (!parallaxRaf) parallaxRaf = requestAnimationFrame(parallaxUpdate)
}

/* Geeft een ref terug; het element krijgt een translate-parallax bij scroll. */
export function useParallax(speed = -0.06) {
  const ref = useRef(null)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) return
    if (window.innerWidth <= 900) return
    const el = ref.current
    if (!el) return

    const item = { el, speed }
    parallaxItems.add(item)
    if (!parallaxListening) {
      window.addEventListener('scroll', parallaxOnScroll, { passive: true })
      parallaxListening = true
    }
    parallaxUpdate()

    return () => {
      parallaxItems.delete(item)
      el.style.transform = ''
      if (parallaxItems.size === 0) {
        window.removeEventListener('scroll', parallaxOnScroll)
        parallaxListening = false
      }
    }
  }, [speed, reduced])

  return ref
}

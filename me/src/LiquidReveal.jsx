import { useLayoutEffect, useRef } from 'react'

const clamp = x => Math.max(0, Math.min(1, x))
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x))

// All three centres lie on the same axis. Trace the upper half of the
// blended distance field and mirror it to get a clean, symmetric rim.
function contour(centres, radius, softness) {
  function distance(x,y) {
    let d = Infinity
    for (const centre of centres) {
      const next = Math.sqrt((x-centre)**2 + y*y) - radius
      const overlap = Math.max(0, softness - Math.abs(d-next))
      d = Math.min(d, next) - overlap*overlap/(4*softness)
    }
    return d
  }
  let path = ''
  let top = [], bottom = []
  function flush() {
    if (!top.length) return
    path += 'M' + top.join('L') + 'L' + bottom.reverse().join('L') + 'Z'
    top = []
    bottom = []
  }
  for (let x = 0; x <= 176; x += .5) {
    if (distance(x,0) >= 0) { flush(); continue }
    let low = 0, high = 32
    for (let pass = 0; pass < 10; pass++) {
      const y = (low+high)/2
      if (distance(x,y) < 0) low = y
      else high = y
    }
    top.push(x + ',' + (33-low).toFixed(2))
    bottom.push(x + ',' + (33+low).toFixed(2))
  }
  flush()
  return path
}

export function LiquidReveal({ mode }) {
  const shape = useRef(null)
  const progress = useRef(0)
  useLayoutEffect(() => {
    const node = shape.current
    const host = node.closest('.music')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const opening = mode === 'open'
    const target = opening ? 1 : 0
    if (mode === 'idle' || reduced.matches || progress.current === target) {
      progress.current = target
      return
    }
    const start = performance.now()
    const from = progress.current
    const duration = Math.abs(target-from) * (opening ? 690 : 470)
    const controls = host.querySelectorAll('.control')
    const measure = () => controls.forEach(el => el.dispatchEvent(new Event('glass-measure')))
    let frame
    function finish() {
      cancelAnimationFrame(frame)
      delete host.dataset.morph
      for (const key of ['--lead', '--trail', '--symbols', '--shine', '--lens']) host.style.removeProperty(key)
      measure()
    }
    function draw(now) {
      const t = clamp((now-start)/duration)
      const phase = progress.current = from + (target-from)*t
      if (t >= 1 || reduced.matches || host.querySelector('[data-pulling]')) {
        progress.current = target
        finish()
        return
      }
      const travel = smooth(phase/.72)
      const rebound = Math.sin(Math.PI*clamp((phase-.54)/.46)) ** 2
      const lead = 100*travel + 4*rebound
      const trail = 50*smooth((phase-.11)/.66) + 2.8*rebound
      const tension = Math.sin(Math.PI*phase)
      node.setAttribute('d', contour([139-lead,139-trail,139], 21-1.6*tension, 1+19*tension))
      host.style.setProperty('--lead', -lead + 'px')
      host.style.setProperty('--trail', 50-trail + 'px')
      host.style.setProperty('--symbols', smooth((phase-.32)/.28))
      host.style.setProperty('--shine', (155 - phase*210) + 'px')
      // Hand off to the real lenses while the droplets settle at either end.
      const lens = 1 - smooth(phase/.16) + smooth((phase-.69)/.31)
      host.style.setProperty('--lens', lens)
      if (!host.hasAttribute('data-morph')) host.dataset.morph = ''
      if (lens > 0) measure()
      frame = requestAnimationFrame(draw)
    }
    draw(start)
    return finish
  }, [mode])

  return <svg className="liquid-reveal" viewBox="0 0 176 66" aria-hidden>
    <defs>
      <linearGradient id="glass-face" x1="0" x2="0.22" y2="1">
        <stop stopColor="#f4f3ff" stopOpacity=".4"/>
        <stop offset=".23" stopColor="#86819e" stopOpacity=".28"/>
        <stop offset=".76" stopColor="#615d80" stopOpacity=".24"/>
        <stop offset="1" stopColor="#d7ddff" stopOpacity=".23"/>
      </linearGradient>
      <linearGradient id="glass-rim" x1="0" x2=".28" y2="1">
        <stop stopColor="#fff"/><stop offset=".4" stopColor="#ceeaff" stopOpacity=".3"/>
        <stop offset=".72" stopColor="#ffc9f2" stopOpacity=".42"/><stop offset="1" stopColor="white"/>
      </linearGradient>
      <clipPath id="drop-clip"><path ref={shape} id="drop-edge" /></clipPath>
      <linearGradient id="glint">
        <stop stopColor="white" stopOpacity="0"/><stop offset=".5" stopColor="#ffeefc" stopOpacity=".33"/>
        <stop offset="1" stopColor="white" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <use href="#drop-edge" fill="url(#glass-face)" stroke="url(#glass-rim)" strokeWidth="1.25" />
    <g clipPath="url(#drop-clip)">
      <path className="glint" fill="url(#glint)" d="M0 0h38L12 66h-38Z" />
    </g>
  </svg>
}

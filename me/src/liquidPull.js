import { useEffect, useRef } from 'react'
import { elasticGlass } from './elasticGlass'

const clamp = (n, max) => Math.max(-max, Math.min(n, max))

export function useLiquidPull() {
  const stage = useRef(null)
  useEffect(() => {
    const root = stage.current
    // Only the grabbed element needs an animated surface.
    const canvas = document.createElement('canvas')
    canvas.className = 'elastic'
    canvas.setAttribute('aria-hidden', 'true')
    let card, press
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const events = new AbortController()
    const options = { signal: events.signal }
    let surface
    const warmUp = () => { surface ??= elasticGlass(canvas) }
    const idle = setTimeout(() => {
      if (root.querySelector('[data-glass-ready]')) warmUp()
    }, 600)
    let pointer = null, frame = 0, lastTime = 0
    let startX, startY, limit, rect, contactX, contactY
    let x = 0, y = 0, vx = 0, vy = 0, goalX = 0, goalY = 0
    let strength = 0, active = false, warped = false, suppressClick = false

    function wake() {
      if (frame) return
      lastTime = performance.now()
      frame = requestAnimationFrame(draw)
    }

    function reset() {
      cancelAnimationFrame(frame)
      frame = 0
      x = y = vx = vy = goalX = goalY = 0
      surface?.separate()
      if (!card) return
      delete card.dataset.pulling
      card.style.removeProperty('transform')
      canvas.remove()
    }

    function draw(time) {
      frame = 0
      const dt = Math.min(.05, Math.max(0, (time - lastTime) / 1000))
      lastTime = time
      // The hand is a stiff, damped constraint. On release the same mass and
      // velocity carry through, with less damping for a higher energy pull.
      const frequency = active ? 72 : 26 - 5 * strength
      const damping = active ? .96 : .82 - .59 * strength
      const steps = Math.ceil(dt * 240)
      for (let i = 0; i < steps; i++) {
        const h = dt / steps
        vx += ((goalX - x) * frequency ** 2 - 2 * damping * frequency * vx) * h
        vy += ((goalY - y) * frequency ** 2 - 2 * damping * frequency * vy) * h
        x += vx * h
        y += vy * h
      }
      const settled = reduced.matches || (Math.hypot(goalX-x, goalY-y) < .12 && Math.hypot(vx,vy) < 3)
      if (settled) {
        if (!active) return reset()
        x = goalX
        y = goalY
        vx = vy = 0
      } else {
        frame = requestAnimationFrame(draw)
      }
      if (warped) {
        surface.draw(x, y)
        card.dataset.pulling = ''
      } else {
        card.style.transformOrigin = (rect.width-contactX) + 'px ' + (rect.height-contactY) + 'px'
        card.style.transform = 'scale(' + (1 + x / rect.width * .42 * Math.sign(contactX-rect.width/2)) +
          ',' + (1 + y / rect.height * .42 * Math.sign(contactY-rect.height/2)) + ')'
      }
    }

    function start(e) {
      if (pointer !== null || !e.isPrimary || e.button !== 0) return
      suppressClick = false
      const target = e.target.closest('.liquid')
      if (!target) return
      if (target !== card) reset()
      card = target
      press?.cancel()
      if (!reduced.matches && e.pointerType === 'touch') navigator.vibrate?.(9)
      pointer = e.pointerId
      startX = e.clientX
      startY = e.clientY
      rect = card.getBoundingClientRect()
      contactX = startX - rect.left
      contactY = startY - rect.top
      limit = Math.min(72, rect.height * (target.matches('.control,.social') ? .5 : .64))
      if (!reduced.matches) {
        press = card.animate([{ scale: 1 }, { scale: .935 }, { scale: 1.028 }, { scale: 1 }],
          { duration: 310, easing: 'ease-out' })
      }
    }

    function move(e) {
      if (pointer === null) {
        const hovered = e.target.closest('.liquid')
        if (e.pointerType === 'touch' || !hovered) return
        const box = hovered.getBoundingClientRect()
        const left = e.clientX - box.left
        const top = e.clientY - box.top
        const distance = Math.min(left, top, box.width-left, box.height-top)
        hovered.style.setProperty('--light-x', left + 'px')
        hovered.style.setProperty('--light-y', top + 'px')
        hovered.style.setProperty('--light', Math.max(0, 1-distance/85))
        return
      }
      if (pointer !== e.pointerId) return
      const dx = e.clientX - startX
      const dy = e.clientY - startY
      const distance = Math.hypot(dx, dy)
      if (!active) {
        if (distance < 5) return
        active = suppressClick = true
        press?.cancel()
        card.setPointerCapture(pointer)
        card.style.setProperty('--light', 0)
        delete card.dataset.pulling
        card.appendChild(canvas)
        warmUp()
        warped = surface?.prepare(card, rect, contactX, contactY, limit)
      }
      const resistance = Math.pow(1 + (distance / limit) ** 3, -1/3)
      goalX = dx * resistance
      goalY = dy * resistance
      wake()
    }

    function release(e) {
      if (pointer === null || (e.pointerId != null && e.pointerId !== pointer)) return
      const id = pointer
      pointer = null
      if (card.hasPointerCapture(id)) card.releasePointerCapture(id)
      if (!active) return
      active = false
      // Preserve a quick flick even when down/move/up fit into one frame.
      vx = clamp(.56 * vx + (goalX-x) * 12, limit * 8)
      vy = clamp(.56 * vy + (goalY-y) * 12, limit * 8)
      strength = Math.min(1, Math.hypot(x, y, vx / 25, vy / 25) / (limit * .85))
      if (!reduced.matches && strength > .15) {
        const group = card.closest('.profile, .music.open')
        const siblings = group?.querySelectorAll('.liquid') ?? []
        for (const other of siblings) {
          if (other === card) continue
          const box = other.getBoundingClientRect()
          const dx = box.left + box.width/2 - startX
          const dy = box.top + box.height/2 - startY
          const distance = Math.hypot(dx, dy)
          if (distance > 215 || !distance) continue
          const force = (1 - distance/240) * strength * 9
          const frames = [0,1,-.48,.21,0].map(amount => ({
            translate: dx/distance*force*amount + 'px ' + dy/distance*force*amount + 'px',
            easing: 'cubic-bezier(.3,0,.4,1)',
          }))
          other.animate(frames, { duration: 480, delay: distance * .66 })
        }
      }
      goalX = goalY = 0
      wake()
    }

    root.addEventListener('pointerdown', start, options)
    window.addEventListener('pointermove', move, options)
    for (const element of root.querySelectorAll('.liquid')) {
      element.addEventListener('pointerleave', () => {
        element.style.setProperty('--light', 0)
        element.style.removeProperty('--light-x')
        element.style.removeProperty('--light-y')
      }, options)
    }
    root.addEventListener('click', e => {
      if (suppressClick && e.detail) {
        e.preventDefault()
        e.stopPropagation()
      }
    }, { ...options, capture: true })
    for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, release, options)
    root.addEventListener('lostpointercapture', e => {
      if (e.target === card) release(e)
    }, options)
    window.addEventListener('blur', release, options)
    window.addEventListener('resize', e => { release(e); reset() }, options)
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape') release(e)
    }, options)
    canvas.addEventListener('webglcontextlost', e => {
      e.preventDefault()
      release(e)
      reset()
      surface = null
    }, options)
    canvas.addEventListener('webglcontextrestored', () => { surface = elasticGlass(canvas) }, options)
    return () => {
      clearTimeout(idle)
      events.abort()
      reset()
      surface?.dispose()
    }
  }, [])
  return stage
}

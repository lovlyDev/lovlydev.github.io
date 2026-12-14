import { useEffect, useSyncExternalStore } from 'react'

function subscribeLanguage(update) {
  window.addEventListener('languagechange', update)
  return () => window.removeEventListener('languagechange', update)
}

export function useRussian() {
  return useSyncExternalStore(subscribeLanguage, () => /^ru\b/i.test(navigator.language), () => false)
}

export async function registerVisit() {
  let id
  try {
    id = localStorage.getItem('profile-visitor')
    if (!/^[a-f0-9]{32}$/.test(id)) {
      id = crypto.randomUUID().replaceAll('-', '')
      localStorage.setItem('profile-visitor', id)
    }
  } catch {
    // When storage is unavailable, show the total without counting every reload.
    id = null
  }
  const response = await fetch('/api/views', id ? {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'visit', id }),
  } : {})
  return response.ok ? (await response.json()).views : null
}

export function record(action) {
  fetch('/api/views', {
    method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: action.toLowerCase() }),
  }).catch(() => {})
}

export function useTabTitle() {
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const title = 'lovlygod'
    let timer
    function play() {
      clearTimeout(timer)
      document.title = title
      if (motion.matches || document.hidden) return
      let length = title.length
      let step = -1
      function tick() {
        length += step
        document.title = title.slice(0, length) + (length === title.length ? '' : '▏')
        if (length === 1 || length === title.length) step *= -1
        timer = setTimeout(tick, length === title.length ? 6500 : step > 0 ? 150 : 90)
      }
      timer = setTimeout(tick, 5000)
    }
    play()
    motion.addEventListener('change', play)
    document.addEventListener('visibilitychange', play)
    return () => {
      clearTimeout(timer)
      motion.removeEventListener('change', play)
      document.removeEventListener('visibilitychange', play)
      document.title = title
    }
  }, [])
}

export function useTilt(stage) {
  useEffect(() => {
    const root = stage.current
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let baseline, frame, x = 0, y = 0
    // Touch positions also work when the browser doesn't expose motion sensors.
    function touch(event) {
      if (event.pointerType !== 'touch' || motion.matches) return
      root.style.setProperty('--tilt-x', (event.clientX / innerWidth * 100) + '%')
      root.style.setProperty('--tilt-y', (event.clientY / innerHeight * 100) + '%')
      root.style.setProperty('--tilt-light', '.48')
    }
    function tilt({ beta, gamma }) {
      if (motion.matches || beta == null || gamma == null) return
      baseline ??= [gamma, beta]
      const angle = (screen.orientation?.angle ?? 0) * Math.PI / 180
      const dx = gamma - baseline[0], dy = beta - baseline[1]
      x += ((dx * Math.cos(angle) + dy * Math.sin(angle)) - x) * .2
      y += ((dy * Math.cos(angle) - dx * Math.sin(angle)) - y) * .2
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0
        root.style.setProperty('--tilt-x', (50 + Math.max(-50, Math.min(50, x * 2))) + '%')
        root.style.setProperty('--tilt-y', (30 + Math.max(-30, Math.min(70, y * 2))) + '%')
        root.style.setProperty('--tilt-light', '.65')
      })
    }
    root.addEventListener('pointerdown', touch, { passive: true })
    window.addEventListener('deviceorientation', tilt)
    return () => {
      cancelAnimationFrame(frame)
      root.removeEventListener('pointerdown', touch)
      window.removeEventListener('deviceorientation', tilt)
    }
  }, [stage])
}

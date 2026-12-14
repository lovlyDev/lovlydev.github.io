import { useEffect, useRef } from 'react'

function connect(media) {
  const context = new AudioContext()
  const analyser = context.createAnalyser()
  analyser.fftSize = 2048
  analyser.smoothingTimeConstant = .55
  const source = context.createMediaElementSource(media)
  source.connect(analyser).connect(context.destination)
  return { context, analyser }
}

function visualize(engine, media, open) {
  const { analyser, context } = engine

  const music = media.closest('.music')
  const canvas = open && music.querySelector('.spectrum')
  const ctx = canvas && canvas.getContext('2d')
  const mini = music.querySelectorAll('.equalizer i')
  const data = new Float32Array(analyser.frequencyBinCount)
  const binWidth = context.sampleRate / analyser.fftSize
  const bins = Array.from({length: 25}, (_,i) => Math.round(44 * 320 ** (i/24) / binWidth))
  const levels = new Float32Array(24)
  let frame, last = 0
  if (ctx) ctx.fillStyle = '#fff'

  function draw(now) {
    frame = requestAnimationFrame(draw)
    if (now-last < 1000/45) return
    const dt = Math.min(100, now-last)
    last = now
    analyser.getFloatFrequencyData(data)
    const silent = media.muted || media.volume === 0
    if (ctx) ctx.clearRect(0,0,canvas.width,canvas.height)
    for (let i=0; i<levels.length; i++) {
      let peak = -100
      const end = Math.max(bins[i]+1, bins[i+1])
      for (let j=bins[i]; j<end && j<data.length; j++) peak = Math.max(peak, data[j])
      const value = silent ? 0 : Math.max(0, Math.min(1,(peak+78)/66))
      levels[i] += (value-levels[i])*(1-Math.exp(-dt/(value>levels[i] ? 35 : 140)))
      if (ctx) {
        const height = 4 + Math.round(48 * levels[i])
        ctx.fillRect(i*8,(56-height)/2,5,height)
      }
    }
    mini.forEach((el,i) => {
      const v = levels[i*6+2]
      el.style.transform = 'scaleY(' + (.13 + .87*v).toFixed(3) + ')'
    })
  }
  function visibility() {
    cancelAnimationFrame(frame)
    if (!document.hidden) frame = requestAnimationFrame(draw)
  }
  visibility()
  document.addEventListener('visibilitychange', visibility)
  return () => {
    document.removeEventListener('visibilitychange', visibility)
    cancelAnimationFrame(frame)
    if (ctx) ctx.clearRect(0,0,canvas.width,canvas.height)
  }
}

export function useAudioEngine(audio, playing, open) {
  const engine = useRef(null)
  useEffect(() => {
    if (playing && engine.current) return visualize(engine.current, audio.current, open)
  }, [playing, open, audio])
  useEffect(() => () => { engine.current?.context.close() }, [])

  // Called directly from the first user gesture, including on mobile Safari.
  return () => {
    if (!window.AudioContext) return
    try {
      engine.current ??= connect(audio.current)
      if (engine.current.context.state !== 'running') engine.current.context.resume().catch(() => {})
    } catch (error) {
      console.warn('Web Audio unavailable', error)
    }
  }
}


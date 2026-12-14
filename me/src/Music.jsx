import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { FaMusic, FaPause, FaPlay, FaStop, FaMinus, FaVolumeHigh, FaVolumeLow, FaVolumeXmark } from 'react-icons/fa6'
import { useRussian } from './interaction'
import { useAudioEngine } from './audioEngine'
import { LiquidReveal } from './LiquidReveal'
import waveform from './waveform.json'
import wordTimes from './wordTimes.json'
import './music.css'

const clock = seconds => Math.floor(seconds/60) + ':' + String(Math.floor(seconds%60)).padStart(2,'0')

function parseLrc(source) {
  return source.split(/\r?\n/).flatMap(line => {
    const match = line.match(/^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*)/)
    return match ? [{ time: Number(match[1])*60 + Number(match[2]), text: match[3] }] : []
  }).map((line, i) => {
    const words = line.text.trim().split(/\s+/).filter(Boolean)
    // Forced alignment of this recording against LRCLIB 16140084.
    const times = wordTimes[i]
    if (!words.length || times?.length !== words.length || Math.abs(times[0][0] - line.time) > 1) return line
    return { ...line, time: times[0][0], words, times }
  })
}


const volumeKey = 'lovlygod-volume'

function loadVolume() {
  try {
    const saved = JSON.parse(localStorage.getItem(volumeKey))
    if (Number.isFinite(saved?.level) && saved.level >= 0 && saved.level <= 100) {
      return { level: saved.level, muted: Boolean(saved.muted) }
    }
  } catch { /* Playback is available without persistent storage. */ }
  return { level: 75, muted: false }
}

function Volume({ audio }) {
  const [{ level, muted }, setVolume] = useState(loadVolume)
  const value = muted ? 0 : level
  const ru = useRussian()
  const label = ru ? 'Громкость' : 'Volume'
  const muteLabel = value ? (ru ? 'Выключить звук' : 'Mute') : (ru ? 'Включить звук' : 'Unmute')
  const Icon = !value ? FaVolumeXmark : value < 50 ? FaVolumeLow : FaVolumeHigh

  useLayoutEffect(() => {
    audio.current.volume = level/100
    audio.current.muted = muted
  }, [audio, level, muted])

  useEffect(() => {
    const save = () => {
      try { localStorage.setItem(volumeKey, JSON.stringify({ level, muted })) } catch {}
    }
    const timer = setTimeout(save, 150)
    window.addEventListener('pagehide', save)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pagehide', save)
    }
  }, [level, muted])

  return <div className="volume">
    <button aria-label={muteLabel} onClick={() => setVolume({ level: level || 75, muted: value > 0 })}>
      <Icon aria-hidden />
    </button>
    <input type="range" min="0" max="100" step="1" value={value}
      aria-label={label} aria-valuetext={value + '%'} style={{ '--level': value + '%' }}
      onChange={event => setVolume({ level: event.target.valueAsNumber, muted: false })} />
    <output>{value}%</output>
  </div>
}

const bars = waveform.map((peak,i) =>
  <i key={i} style={{height: peak + '%', '--lag': (waveform.length-i)*2.6 + 'ms'}} />)

// Use the audio clock as the only time source. No React renders on audio ticks.
const Playback = memo(function Playback({ audio, open, duration, error }) {
  const ru = useRussian()
  const [lines, setLines] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const viewport = useRef(null)
  const range = useRef(null)
  const elapsed = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    setLines(null)
    fetch('https://lrclib.net/api/get/16140084', { signal: controller.signal })
      .then(response => response.json())
      .then(data => setLines(parseLrc(data.syncedLyrics)))
      .catch(() => { if (!controller.signal.aborted) setLines([]) })
    return () => controller.abort()
  }, [attempt])

  useLayoutEffect(() => {
    if (!open) return
    const media = audio.current
    const slider = range.current
    const box = viewport.current
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let frame, lastTime, lastSecond, active, words
    const rows = box?.children
    const center = instant => {
      const row = rows?.[active + 1]
      if (!row) return
      const top = row.offsetTop + row.offsetHeight/2 - box.clientHeight/2
      const jump = Math.abs(top-box.scrollTop) > box.clientHeight
      box.scrollTo({ top, behavior: instant || jump || reduced.matches ? 'instant' : 'smooth' })
    }
    function paint() {
      const time = media.currentTime
      if (lastTime === time) return
      lastTime = time
      slider.value = time
      slider.parentElement.style.setProperty('--progress', time/duration*100 + '%')
      if (lastSecond !== Math.floor(time)) {
        lastSecond = Math.floor(time)
        elapsed.current.textContent = clock(time)
        slider.setAttribute('aria-valuetext', clock(time))
      }
      if (!box || !lines?.length) return
      if (active == null || time+.09 < lines[active]?.time || time+.09 >= lines[active+1]?.time) {
        const index = lines.findLastIndex(line => line.time <= time+.09)
        const previous = active
        rows[active+1]?.removeAttribute('aria-current')
        active = index
        rows[index+1].setAttribute('aria-current','true')
        words = rows[index+1].children
        center(previous == null || Math.abs(previous-index)>1 || media.seeking)
      }
      const times = lines[active]?.times
      if (!times) return
      for (let i=0; i<times.length; i++) {
        const [start,end] = times[i]
        if (time < start && !words[i].style.length) continue
        if (time >= end && words[i].style.getPropertyValue('--sung') === '107%') continue
        const progress = Math.max(0, Math.min(1, (time-start)/(end-start)))
        words[i].style.setProperty('--sung', (progress*114-7) + '%')
      }
    }
    function sync() {
      cancelAnimationFrame(frame)
      if (document.hidden) return
      paint()
      if (!media.paused && !media.ended && !media.seeking) frame = requestAnimationFrame(sync)
    }
    const events = new AbortController()
    const options = { signal: events.signal }
    for (const event of ['play','pause','seeking','seeked','ended','loadedmetadata']) {
      media.addEventListener(event, sync, options)
    }
    document.addEventListener('visibilitychange', sync, options)
    window.addEventListener('resize', () => center(true), options)
    sync()
    return () => {
      events.abort()
      cancelAnimationFrame(frame)
      rows?.[active+1]?.removeAttribute('aria-current')
    }
  }, [audio, duration, lines, error, open])

  function seek(value) { audio.current.currentTime = value }

  return <>
    {error ? <div className="lyric-status"><a href="https://music.yandex.ru/album/27087120/track/116676573">
      {ru ? 'Запись недоступна · Открыть в Яндекс Музыке' : 'Audio unavailable · Open Yandex Music'}
    </a></div> : !lines?.length ? <div className="lyric-status">
      {lines ? <button onClick={() => setAttempt(n => n+1)}>{ru ? 'Загрузить текст ещё раз' : 'Retry lyrics'}</button> :
        (ru ? 'Загружаю текст…' : 'Loading lyrics…')}
    </div> : <div className="lyrics" ref={viewport} lang="ru" aria-label="Текст песни">
      <button onClick={() => seek(0)} aria-label="В начало">♪</button>
      {lines.map((line, i) => (
        <button key={i} aria-label={line.text || '♪'} onClick={() => seek(line.time)}>
          {line.times ? line.words.map((word, j) => <span key={j} className="word">{word}</span>) : line.text || '♪'}
        </button>
      ))}
    </div>}
    <div className="timeline">
      <div className="wave">
        <div className="bars" aria-hidden>{bars}</div>
        <input ref={range} type="range" min="0" max={duration} step="0.01" defaultValue="0"
          aria-label={ru ? 'Перемотка' : 'Seek'} onInput={e => seek(e.target.valueAsNumber)} />
      </div>
      <div className="clocks">
        <span ref={elapsed}>0:00</span>
        <Volume audio={audio} />
        <span>{clock(duration)}</span>
      </div>
    </div>
  </>
})

export function Music({ Glass }) {
  const ru = useRussian()
  const [mode, setMode] = useState('idle')
  const [playing, setPlaying] = useState(false)
  const [duration, setDuration] = useState(123.808)
  const [error, setError] = useState(false)
  const audio = useRef(null)
  const trigger = useRef(null)
  const open = mode === 'open'
  const enableAudio = useAudioEngine(audio, playing, open)

  function stop() {
    audio.current.pause()
    audio.current.currentTime = 0
  }
  function minimize() {
    setMode('mini')
    trigger.current.focus({ preventScroll: true })
  }
  function toggle() {
    const media = audio.current
    if (!open) setMode('open')
    if (mode === 'mini') return
    if (!media.paused) return media.pause()
    enableAudio()
    setError(false)
    if (mode === 'idle') {
      const { level, muted } = loadVolume()
      media.volume = level/100
      media.muted = muted
    }
    media.play().catch(e => {
      if (e.name !== 'AbortError') setError(true)
    })
  }
  useLayoutEffect(() => {
    if (!open) return
    // On narrow screens the player takes up space above the profile.
    // Keep its controls visible when the browser restores the previous scroll.
    const player = trigger.current.closest('.music')
    if (getComputedStyle(player).position === 'absolute') window.scrollTo(0, 0)
    const escape = e => {
      if (e.key === 'Escape') minimize()
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [open])

  // The moving controls must never become part of another lens's backdrop.
  return <section data-glass-skip="" className={'music ' + mode} aria-label="Холод · shadowraze">
    <audio ref={audio} crossOrigin="anonymous" src={import.meta.env.BASE_URL + 'holod.mp3'} preload="none"
      onLoadedMetadata={e => setDuration(e.currentTarget.duration)}
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onEnded={stop} />
    <LiquidReveal mode={mode} />
    <div className="music-trigger">
      <Glass className="control">
        <button ref={trigger} aria-expanded={open} aria-label={!open ? 'Холод · shadowraze' :
          playing ? (ru ? 'Пауза' : 'Pause') : (ru ? 'Слушать' : 'Play')} onClick={toggle}>
          {!open && playing ? <span className="equalizer" aria-hidden><i/><i/><i/><i/></span> :
            !open ? <FaMusic /> : playing ? <FaPause /> : <FaPlay />}
        </button>
      </Glass>
    </div>
    {mode !== 'idle' && <div className="song" inert={!open}>
      <header>
        <h2>Холод</h2>
        <a href="https://music.yandex.ru/album/27087120/track/116676573" target="_blank" rel="noopener noreferrer">shadowraze</a>
        <canvas aria-hidden className="spectrum" width="192" height="56" />
      </header>
      <Playback audio={audio} open={open} duration={duration} error={error} />
      <div className="stop"><Glass className="control">
        <button aria-label={ru ? 'Стоп' : 'Stop'} onClick={stop}><FaStop /></button>
      </Glass></div>
      <div className="minimize"><Glass className="control">
        <button aria-label={ru ? 'Свернуть' : 'Minimize'} onClick={minimize}><FaMinus /></button>
      </Glass></div>
    </div>}
  </section>
}

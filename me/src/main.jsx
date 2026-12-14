import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { SiDiscord, SiGithub, SiRoblox } from 'react-icons/si'
import { FaTelegramPlane } from 'react-icons/fa'
import { FaEye, FaCheck, FaArrowUpRightFromSquare, FaRegCopy } from 'react-icons/fa6'
import { registerVisit, record, ru, useTabTitle, useTilt } from './interaction'
import { GlassCard } from './liquid-glass/glass-card'
import { useLiquidPull } from './liquidPull'
import { GlassHint } from './GlassHint'
import { Music } from './Music'
import { Stats } from './Stats'
import '@fontsource-variable/outfit'
import './style.css'

const socials = [
  ['Discord', 'https://discord.com/lovlygod', SiDiscord, '#6573ff'],
  ['Telegram', 'https://t.me/fenpol', FaTelegramPlane, '#22b5ef'],
  ['GitHub', 'https://github.com/lovlydev', SiGithub, '#fff'],
  ['Roblox', 'https://roblox.com/whylovlygod', SiRoblox, '#abc0d0'],
]
const optics = {
  tintColor: '#080610', dark: { tintColor: '#080610' },
  borderColor: '#ffffff', borderAlpha: 0.34, saturation: 1, refraction: 0.16,
}

function Glass({ className, children }) {
  return (
    <GlassCard className={`liquid rounded-full ${className}`} blur={0} tint={0.36} optics={optics}>
      <div className="reflection" aria-hidden />
      {children}
    </GlassCard>
  )
}

function Views() {
  const [views, setViews] = useState(null)
  useEffect(() => {
    registerVisit()
      .then(count => { if (Number.isSafeInteger(count)) setViews(count) })
      .catch(() => setViews(null))
  }, [])

  return (
    <div className="views" tabIndex={0} role="group" aria-label={ru ? 'Уникальные посетители' : 'Unique visitors'}>
      <Glass className="count">
        <span><FaEye size={17} aria-hidden />{views?.toLocaleString() ?? '—'}</span>
      </Glass>
      <GlassCard role="tooltip" className="tip rounded-full" blur={0} tint={0.8} optics={optics}>
        {ru ? 'Уникальные посетители' : 'Unique visitors'}
      </GlassCard>
    </div>
  )
}

function Profile() {
  const stage = useLiquidPull()
  useTabTitle()
  useTilt(stage)
  const [notice, setNotice] = useState(null)
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 2400)
    return () => clearTimeout(timer)
  }, [notice])
  async function copyDiscord() {
    try {
      await navigator.clipboard.writeText('lovlygod')
      record('discord_copy')
      setNotice({ text: ru ? 'Ник lovlygod скопирован' : 'Copied lovlygod', success: true })
    } catch {
      setNotice({ text: ru ? 'Не удалось скопировать · lovlygod' : 'Could not copy · lovlygod' })
    }
  }
  useEffect(() => {
    const prevent = event => event.preventDefault()
    const blockSelection = event => {
      if ((event.ctrlKey || event.metaKey) && ['KeyA', 'KeyC', 'KeyX'].includes(event.code)) prevent(event)
    }
    const blocked = ['selectstart', 'copy', 'cut', 'dragstart', 'contextmenu']
    blocked.forEach(type => document.addEventListener(type, prevent))
    document.addEventListener('keydown', blockSelection)
    return () => {
      blocked.forEach(type => document.removeEventListener(type, prevent))
      document.removeEventListener('keydown', blockSelection)
    }
  }, [])
  return (
    <main ref={stage}>
      <img className="wallpaper" src="/background.png" alt="" />
      <div className="shade" />
      <GlassHint />
      <Music Glass={Glass} />
      <section className="profile" data-glass-skip="">
        <Glass className="portrait-ring">
          <img className="portrait" src="/avatar.jpg" alt="" />
        </Glass>
        <h1>lovlygod
          <span aria-hidden className="sparks">
            {Array.from({ length: 44 }, (_, i) => (
              <i key={i} style={{
                left: (i * 37 % 101) + '%', top: (i * i * 13 % 97) + '%',
                animationDelay: -i * 0.23 + 's',
              }} />
            ))}
          </span>
        </h1>
        <p>there is no end to the pain you must be numb</p>
        <Glass className="status">
          <button className="presence" onClick={copyDiscord}
             aria-label={ru ? 'Скопировать ник Discord' : 'Copy Discord username'}>
            <span className="discord-avatar"><img src="/avatar.jpg" alt="" /><span className="offline" aria-hidden /></span>
            <span>lovlygod<small>{ru ? 'Скопировать ник Discord' : 'Copy Discord username'}</small></span>
            <FaRegCopy className="copy-icon" />
          </button>
        </Glass>
        <nav aria-label="Social profiles">
          {socials.map(([name, url, Icon, color]) => (
            <div className="social-slot" key={name}>
              <Glass className="social">
                <a href={url} aria-label={name} target="_blank" rel="noopener noreferrer"
                   onClick={() => record(name)} onAuxClick={e => { if (e.button === 1) record(name) }}
                   style={{ color }}><Icon size={30} aria-hidden /></a>
              </Glass>
              <span role="tooltip" className="label">{name}</span>
            </div>
          ))}
        </nav>
        <footer>
          <Views />
          <Glass className="portfolio">
            <a href="https://lovlydev.ru/" target="_blank" rel="noopener noreferrer" onClick={() => record('portfolio')}>
              {ru ? 'Портфолио' : 'Portfolio'} <FaArrowUpRightFromSquare size={12} />
            </a>
          </Glass>
        </footer>
      </section>
      <div className="notices" role="status">
        {notice && <span className="toast">{notice.success && <FaCheck />}{notice.text}</span>}
      </div>
    </main>
  )
}

const root = createRoot(document.getElementById('root'))
function renderPage() {
  root.render(location.hash === '#stats' ? <Stats /> : <Profile />)
}
window.addEventListener('hashchange', renderPage)
renderPage()






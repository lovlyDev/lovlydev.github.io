import { useState } from 'react'

const labels = {
  discord: 'Discord', telegram: 'Telegram', github: 'GitHub',
  roblox: 'Roblox', portfolio: 'Портфолио', discord_copy: 'Копирования ника',
}

export function Stats() {
  const [results, setResults] = useState()
  const [error, setError] = useState('')
  async function load(e) {
    e.preventDefault()
    const token = e.currentTarget.elements.token.value
    setError('')
    setResults(null)
    try {
      const response = await fetch('/api/views', {
        headers: { Authorization: 'Bearer ' + token.trim() }, cache: 'no-store',
      })
      if (!response.ok) throw new Error()
      const data = await response.json()
      if (!data.actions) return setError('Нет доступа. Проверь токен статистики.')
      setResults(data)
    } catch {
      setError('Статистика сейчас недоступна.')
    }
  }
  return (
    <main lang="ru">
      <img className="wallpaper" src="/background.png" alt="" />
      <div className="shade" />
      <section className="report">
        <a href="/">← lovlygod</a>
        <h1>Статистика</h1>
        <form onSubmit={load}>
          <input type="password" name="token" required placeholder="Токен статистики" aria-label="Токен статистики" />
          <button>{results ? 'Обновить' : 'Открыть'}</button>
        </form>
        {error && <p role="alert">{error}</p>}
        {results && <dl>
          <div><dt>Уникальные посетители</dt><dd>{results.views}</dd></div>
          {Object.entries(labels).map(([key, label]) => (
            <div key={key}><dt>{label}</dt><dd>{results.actions[key]}</dd></div>
          ))}
        </dl>}
      </section>
    </main>
  )
}

import { useEffect, useState } from 'react'

const hints = {
  ru: ['Жидкое стекло', 'Потяни, чтобы растянуть'],
  en: ['Liquid Glass', 'Drag to stretch'],
  uk: ['Рідке скло', 'Потягни, щоб розтягнути'],
  be: ['Вадкае шкло', 'Пацягні, каб расцягнуць'],
  kk: ['Сұйық шыны', 'Созу үшін тарт'],
  pl: ['Płynne szkło', 'Przeciągnij, aby rozciągnąć'],
  de: ['Flüssiges Glas', 'Zum Dehnen ziehen'],
  fr: ['Verre liquide', 'Fais glisser pour étirer'],
  es: ['Vidrio líquido', 'Arrastra para estirar'],
  pt: ['Vidro líquido', 'Arraste para esticar'],
  it: ['Vetro liquido', 'Trascina per allungare'],
  nl: ['Vloeibaar glas', 'Sleep om uit te rekken'],
  tr: ['Sıvı cam', 'Esnetmek için sürükle'],
  ar: ['زجاج سائل', 'اسحب لتمديده'],
  hi: ['तरल काँच', 'फैलाने के लिए खींचें'],
  id: ['Kaca cair', 'Tarik untuk meregangkan'],
  vi: ['Kính lỏng', 'Kéo để kéo giãn'],
  ja: ['リキッドガラス', 'ドラッグして伸ばす'],
  ko: ['리퀴드 글래스', '드래그하여 늘리기'],
  zh: ['液态玻璃', '拖动以拉伸'],
  'zh-Hant': ['液態玻璃', '拖曳以拉伸'],
}

function preferredLanguage() {
  for (const tag of [...(navigator.languages ?? []), navigator.language]) {
    if (!tag) continue
    const language = tag.split('-')[0].toLowerCase()
    if (language === 'zh' && /-(Hant|TW|HK|MO)\b/i.test(tag)) return 'zh-Hant'
    if (Object.hasOwn(hints, language)) return language
  }
  return 'en'
}

export function GlassHint() {
  const [language, setLanguage] = useState(preferredLanguage)
  useEffect(() => {
    const update = () => setLanguage(preferredLanguage())
    window.addEventListener('languagechange', update)
    return () => window.removeEventListener('languagechange', update)
  }, [])

  const [name, action] = hints[language]
  return (
    <aside className="glass-hint" lang={language} dir="auto">
      {name} <span>· {action}</span>
    </aside>
  )
}

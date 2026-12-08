import type { L } from '../i18n';

export type Project = {
  id: string;
  name: string;
  version: string;
  /** GitHub source for the displayed version; version above is the offline fallback. */
  versionSource?: { repo: string; path?: string };
  kind: L;
  platforms: string;
  tagline: L;
  about: L;
  /** how it is built — concrete engineering, not marketing */
  engineering: L[];
  stack: string[];
  /** approximate lines of source code */
  loc: number;
  /** language share from GitHub, percent; small ones folded into "Other" */
  langs: [string, number][];
  /** screenshot captions, in order of public/shots/<id>/NN.{avif,webp} */
  shots: L[];
  mediaNote?: L;
  links: { label: L; href: string }[];
};

const gh = (repo: string) => `https://github.com/lovlyDev/${repo}`;
/** path without extension; each screenshot exists as .avif and .webp */
export const shotBase = (id: string, i: number) => `./shots/${id}/${String(i + 1).padStart(2, '0')}`;

export const projects: Project[] = [
  {
    id: 'forma',
    name: 'Forma CAD',
    version: '1.6.2',
    versionSource: { repo: 'lovlyDev/FormaCAD' },
    kind: { ru: 'Десктоп-приложение', en: 'Desktop app' },
    platforms: 'Windows, macOS, Linux',
    tagline: {
      ru: 'CAD, в котором деталь можно описать словами — ИИ меняет модель, Forma проверяет геометрию.',
      en: 'A CAD where you describe a part in words — AI edits the model, Forma validates the geometry.',
    },
    about: {
      ru: 'Локальная CAD-среда с ИИ, историей ревизий и настраиваемыми рабочими областями. В стабильной версии — управление телами в стиле Blender, точные привязки и измерения, WASM-плагины. Есть сайт, кабинет, документация и открытый каталог расширений.',
      en: 'A local CAD workspace with AI, revision history and configurable editor areas. The stable release includes Blender-style body transforms, exact snapping and measurements, and WASM plugins, alongside a website, accounts, documentation and a public extension catalog.',
    },
    engineering: [
      { ru: 'CAD IR v2, Rust и отдельный процесс C++ / OpenCascade: точная геометрия, STEP-обмен и атомарное сохранение ревизий.', en: 'CAD IR v2, Rust and a separate C++ / OpenCascade worker: exact geometry, STEP exchange and atomic revision saves.' },
      { ru: 'Разделение рабочих областей, G/R/S с точным вводом, F9, рамка и лассо, OCCT-привязки, линейка и угломер.', en: 'Split editor areas, G/R/S with typed values, F9, box and lasso selection, OCCT snapping, ruler and protractor.' },
      { ru: 'WASM-плагины в песочнице Wasmtime: операции, команды и запись видео модели. Установка из файла или подписанного каталога.', en: 'WASM plugins in a Wasmtime sandbox: features, commands and model video capture. Installation from a file or signed catalog.' },
      { ru: 'Codex / Claude с разрешениями; сайт и кабинет на React + Fastify + PostgreSQL, подписанные обновления и бета-канал для сторонников.', en: 'Codex / Claude with permissions; React + Fastify + PostgreSQL website and accounts, signed updates and a supporter beta channel.' },
    ],
    stack: ['Rust', 'C++', 'OpenCascade', 'Tauri', 'React', 'Three.js', 'Wasmtime', 'TypeScript'],
    loc: 59_730,
    langs: [['Rust', 45.4], ['TypeScript', 43.5], ['C++', 6.0], ['CSS', 2.8], ['Python', 1.0], ['Other', 1.3]],
    mediaNote: { ru: 'На скриншотах — ранний интерфейс FormaCAD.', en: 'Screenshots show an earlier FormaCAD interface.' },
    shots: [
      { ru: 'Модель, дерево и ИИ-ассистент', en: 'Model, tree and AI assistant' },
      { ru: 'Рабочее пространство', en: 'Workspace' },
      { ru: 'Сравнение ревизий', en: 'Revision compare' },
      { ru: 'Экспорт', en: 'Export' },
      { ru: 'Настройки: ИИ-агенты', en: 'Settings: AI agents' },
      { ru: 'Настройки: CAD-окружение', en: 'Settings: CAD environment' },
      { ru: 'Настройки: разрешения', en: 'Settings: permissions' },
      { ru: 'Настройки: внешний вид', en: 'Settings: appearance' },
      { ru: 'Настройки: конфиденциальность', en: 'Settings: privacy' },
    ],
    links: [
      { label: { ru: 'Сайт', en: 'Website' }, href: 'https://formacad.ru/' },
      { label: { ru: 'Каталог плагинов', en: 'Plugin catalog' }, href: 'https://plugins.formacad.ru/' },
      { label: { ru: 'Релизы', en: 'Releases' }, href: `${gh('FormaCAD')}/releases` },
      { label: { ru: 'Код', en: 'Source' }, href: gh('FormaCAD') },
    ],
  },
  {
    id: 'gramix',
    name: 'Gramix',
    version: '0.7.0',
    versionSource: { repo: 'lovlyDev/Gramix' },
    kind: { ru: 'Приложение и веб-инструменты', en: 'Desktop app & web tools' },
    platforms: 'Windows, Linux, Web',
    tagline: {
      ru: 'Мастерская GRAM: именные адреса, кошельки, контракты и граф переводов в одном окне.',
      en: 'A GRAM toolkit: vanity addresses, wallets, contracts and transfer graphs in one workspace.',
    },
    about: {
      ru: 'Бывший VANTIX вырос в приложение и сайт для сети GRAM. Помимо локального поиска адресов — Sentinel с мониторингом кошельков, графом переводов, сравнением периодов и сохранёнными разборами; инструменты контрактов, Sandbox и редактор Tolk.',
      en: 'Formerly VANTIX, now an app and website for the GRAM network. Alongside local address search, Sentinel adds wallet monitoring, transfer graphs, period comparisons and saved investigations; contract tools, a sandbox and a Tolk editor complete the workspace.',
    },
    engineering: [
      { ru: 'C++23: CPU и Vulkan Compute, проверка GPU-результатов на CPU. Шифрование сохранённых фраз: DPAPI / AES-256-GCM.', en: 'C++23: CPU and Vulkan Compute, with GPU results rechecked on CPU. Saved phrases encrypted with DPAPI / AES-256-GCM.' },
      { ru: 'Sentinel: Watchtower, портфель, Contract Diff и симуляция сообщений на публичном состоянии Mainnet.', en: 'Sentinel: Watchtower, portfolio, Contract Diff and message simulation against public Mainnet state.' },
      { ru: 'Граф переводов, сравнение периодов и локальные разборы с заметками. Telegram-правила для адресов — в приложении Windows.', en: 'Transfer graphs, period comparisons and local investigations with notes. Per-address Telegram rules in the Windows app.' },
      { ru: 'Общий React-интерфейс для Tauri и сайта; в браузере поиск работает на CPU через Web Worker, на компьютере — нативное ядро.', en: 'Shared React UI for Tauri and the website; browser search uses a CPU Web Worker, desktop search uses the native core.' },
    ],
    stack: ['TypeScript', 'React', 'C++23', 'Vulkan', 'Slang', 'Rust', 'Tauri', 'Web Workers'],
    loc: 18_419,
    langs: [['TypeScript', 57.1], ['C++', 15.2], ['CSS', 11.6], ['Rust', 6.8], ['Other', 9.3]],
    shots: [
      { ru: 'Веб-версия: обзор инструментов GRAM', en: 'Web version: GRAM toolkit overview' },
      { ru: 'Поиск именного GRAM-адреса', en: 'GRAM vanity address search' },
      { ru: 'Sentinel: граф переводов', en: 'Sentinel: transfer graph' },
      { ru: 'Watchtower: наблюдение за адресами', en: 'Watchtower: address monitoring' },
      { ru: 'Builder: редактор контрактов Tolk', en: 'Builder: Tolk contract editor' },
    ],
    links: [
      { label: { ru: 'Сайт и инструменты', en: 'Website & tools' }, href: 'https://gram.lovlydev.ru/' },
      { label: { ru: 'Релизы', en: 'Releases' }, href: `${gh('Gramix')}/releases` },
      { label: { ru: 'Код', en: 'Source' }, href: gh('Gramix') },
    ],
  },
  {
    id: 'dota-forge',
    name: 'Dota Forge',
    version: '0.1.0',
    versionSource: { repo: 'lovlyDev/dota-forge', path: 'package.json' },
    kind: { ru: '3D-примерочная для Dota 2', en: 'Dota 2 loadout editor' },
    platforms: 'Web',
    tagline: {
      ru: 'Примеряй предметы и арканы на 3D-моделях героев Dota 2 и делись сборками по ссылке.',
      en: 'Try items and Arcanas on 3D Dota 2 heroes and share your loadouts with a link.',
    },
    about: {
      ru: 'Каталог героев, предметов и полных комплектов. Можно примерить вещь наведением, выбрать стиль, повернуть модель, включить анимацию и сменить фон сцены. Избранные герои, коллекция и сборки сохраняются в браузере.',
      en: 'Browse heroes, items and complete sets. Hover to preview gear, switch styles, rotate the model, play animations and change the backdrop. Favorites, collections and saved builds stay in the browser.',
    },
    engineering: [
      { ru: 'React и TypeScript для интерфейса, Three.js и WebGL 2 для моделей, анимаций и эффектов из dota-loadout.', en: 'React and TypeScript for the interface, Three.js and WebGL 2 for models, animations and effects from dota-loadout.' },
      { ru: 'Сцена загружает ресурсы по мере выбора героя и экипировки. Предпросмотр возвращает текущую сборку, когда курсор уходит с предмета.', en: 'The scene loads assets as you select heroes and gear. Leaving an item preview restores the current loadout.' },
      { ru: 'Герой, экипировка и стили кодируются в ссылке, которую можно открыть в другом браузере.', en: 'The share link encodes the hero, gear and styles so the same outfit opens in another browser.' },
    ],
    stack: ['TypeScript', 'React', 'Three.js', 'WebGL 2', 'Vite', 'CSS'],
    loc: 2_451,
    langs: [['TypeScript', 68.6], ['CSS', 21.7], ['JavaScript', 5.0], ['Other', 4.7]],
    shots: [
      { ru: 'Shadow Fiend с арканой Demon Eater', en: 'Shadow Fiend wearing the Demon Eater Arcana' },
      { ru: 'Полный комплект Demon Eater в арсенале', en: 'The full Demon Eater bundle in the armory' },
      { ru: 'Demon Eater в кинорежиме', en: 'Demon Eater in cinematic mode' },
      { ru: 'Примерка экипировки по слотам', en: 'Trying on equipment by slot' },
      { ru: 'Shadow Fiend в Каменной кузнице', en: 'Shadow Fiend in the Stone Forge' },
    ],
    links: [
      { label: { ru: 'Открыть примерочную', en: 'Open editor' }, href: 'https://dota.lovlydev.ru/' },
      { label: { ru: 'Код', en: 'Source' }, href: gh('dota-forge') },
    ],
  },
  {
    id: 'overtone',
    name: 'Overtone',
    version: '1.5.1',
    versionSource: { repo: 'lovlyDev/overtone' },
    kind: { ru: 'Мод для Яндекс Музыки', en: 'Yandex Music mod' },
    platforms: 'Windows 10 / 11',
    tagline: {
      ru: 'SoundCloud, локальная музыка и Авто-DJ внутри десктопной Яндекс Музыки.',
      en: 'SoundCloud, local music and Auto-DJ inside the Yandex Music desktop app.',
    },
    about: {
      ru: 'Расширяет привычный плеер: поиск SoundCloud, импорт MP3 и FLAC, замена недоступных треков, клипы, живой фон и темы. Эквалайзер и переходы между треками дополняют звук; настройки и обновления доступны прямо в приложении.',
      en: 'Extends the familiar player with SoundCloud search, MP3 and FLAC imports, unavailable-track replacement, music videos, animated backgrounds and themes. An equalizer and track transitions shape the sound; settings and updates live inside the app.',
    },
    engineering: [
      { ru: 'Загрузчик в Electron / app.asar, оригинал сохраняется для удаления мода. Установщик — один EXE на Node.js SEA.', en: 'An Electron / app.asar loader keeps the original for uninstall. The installer is a single Node.js SEA executable.' },
      { ru: 'SoundCloud и локальные файлы встроены в родные страницы, библиотеку и плеер; замена трека сверяет название, автора и длительность.', en: 'SoundCloud and local files integrate with native pages, library and player; track replacement matches title, artist and duration.' },
      { ru: 'Авто-DJ анализирует звук и выбирает точку перехода; кроссфейд и предпрослушивание работают и с защищёнными потоками.', en: 'Auto-DJ analyzes audio to choose transition timing; crossfade and transition previews also work with protected streams.' },
      { ru: 'Клипы, Web Audio-эквалайзер, живой фон, AMOLED / Mica / Acrylic и Last.fm. Мод восстанавливается после обновления Яндекс Музыки.', en: 'Music videos, a Web Audio equalizer, animated backgrounds, AMOLED / Mica / Acrylic and Last.fm. The mod restores itself after Yandex Music updates.' },
    ],
    stack: ['JavaScript', 'Electron', 'Node.js', 'Web Audio', 'CSS', 'HTML'],
    loc: 9_701,
    langs: [['JavaScript', 84.2], ['HTML', 8.9], ['CSS', 6.4], ['Other', 0.5]],
    shots: [
      { ru: 'SoundCloud внутри Яндекс Музыки', en: 'SoundCloud inside Yandex Music' },
      { ru: 'Полноэкранный плеер и обложка', en: 'Full-screen player and album art' },
      { ru: 'Клип вместо обложки', en: 'Music video in place of album art' },
      { ru: 'Живой фон и синхронный текст', en: 'Animated background and synchronized lyrics' },
      { ru: 'Настройки Overtone: оформление и звук', en: 'Overtone settings: appearance and audio' },
    ],
    links: [
      { label: { ru: 'Сайт', en: 'Website' }, href: 'https://lovlydev.ru/overtone/' },
      { label: { ru: 'Релизы', en: 'Releases' }, href: `${gh('overtone')}/releases` },
      { label: { ru: 'Код', en: 'Source' }, href: gh('overtone') },
    ],
  },
  {
    id: 'lume',
    name: 'LUME',
    version: 'web',
    kind: { ru: 'Веб-платформа', en: 'Web platform' },
    platforms: 'Web',
    tagline: {
      ru: 'Социальная сеть и рабочее пространство для общения, проектов и команд.',
      en: 'A social network and workspace for conversations, projects and teams.',
    },
    about: {
      ru: 'Лента, личные сообщения, группы и каналы, голосовые сообщения и файлы. Команды собираются в воркспейсах с проектами, Kanban-задачами и ролями; есть кошелёк внутренней валюты, верификация и инструменты модерации.',
      en: 'A feed, direct messages, groups and channels, voice messages and attachments. Teams organize workspaces with projects, Kanban tasks and roles, alongside an in-app currency wallet, verification and moderation tools.',
    },
    engineering: [
      { ru: 'API на Node.js и Express, данные в PostgreSQL, часть логики — на PL/pgSQL.', en: 'Node.js + Express API, PostgreSQL storage, part of the logic in PL/pgSQL.' },
      { ru: 'Realtime через WebSocket и Redis: сообщения, статусы доставки, присутствие и уведомления.', en: 'WebSocket and Redis realtime: messages, delivery status, presence and notifications.' },
      { ru: 'JWT в HttpOnly-cookie, refresh-токены, роли, аудит и необязательное E2EE для личных сообщений.', en: 'JWT in HttpOnly cookies, refresh tokens, roles, audit logs and optional E2EE for direct messages.' },
      { ru: 'Meilisearch, медиа через Cloudinary; интерфейс на пяти языках: RU, EN, ZH, ES и PT-BR.', en: 'Meilisearch, Cloudinary media, and five UI languages: RU, EN, ZH, ES and PT-BR.' },
    ],
    stack: ['TypeScript', 'React', 'Node.js', 'Express', 'PostgreSQL', 'Redis', 'WebSocket'],
    loc: 47_910,
    langs: [['TypeScript', 68.2], ['JavaScript', 30.0], ['CSS', 1.0], ['PL/pgSQL', 0.7], ['Other', 0.1]],
    shots: [
      { ru: 'Главная страница', en: 'Landing page' },
      { ru: 'Лента', en: 'Feed' },
      { ru: 'Поиск', en: 'Search' },
      { ru: 'Проекты', en: 'Projects' },
      { ru: 'Воркспейсы', en: 'Workspaces' },
      { ru: 'Кошелёк', en: 'Wallet' },
      { ru: 'Онбординг', en: 'Onboarding' },
      { ru: 'Статус систем', en: 'System status' },
    ],
    links: [
      { label: { ru: 'Сайт', en: 'Website' }, href: 'https://lume-a7wc.vercel.app' },
      { label: { ru: 'Код', en: 'Source' }, href: gh('LUME') },
    ],
  },
  {
    id: 'pkgwise',
    name: 'PkgWise',
    version: '0.1.0-alpha.3',
    versionSource: { repo: 'lovlyDev/pkgWise', path: 'packages/cli/package.json' },
    kind: { ru: 'CLI-инструмент', en: 'CLI tool' },
    platforms: 'npm, Node.js 22+',
    tagline: {
      ru: 'Аудит зависимостей JS/TS: граф, уязвимости и объяснимые правила для CI.',
      en: 'JS/TS dependency audits: graphs, vulnerabilities and explainable CI policies.',
    },
    about: {
      ru: 'Публичная альфа CLI и библиотеки: строит граф из lockfile, объясняет оценки, находит дубликаты и проблемы связей. По запросу сверяет зависимости с OSV и npm Registry; правила проекта могут остановить CI, если условия не выполнены.',
      en: 'A public-alpha CLI and library: builds a lockfile graph, explains scores and finds duplicates and broken relations. Optional OSV and npm Registry enrichment adds security context; project policies can fail CI when requirements are not met.',
    },
    engineering: [
      { ru: 'Свои парсеры lockfile: npm v2/v3 и pnpm schema 6–9, монорепозитории и воркспейсы.', en: 'Own lockfile parsers: npm v2/v3 and pnpm schema 6–9, monorepos and workspaces.' },
      { ru: 'OSV и npm Registry: уязвимости, deprecated-пакеты, install-скрипты и свежесть релизов; кеш и офлайн-режим.', en: 'OSV and npm Registry: advisories, deprecated packages, install scripts and release recency; cached and offline operation.' },
      { ru: 'Детерминированные находки, объяснимые оценки с покрытием данных и policy gates; JSON, Markdown и SARIF 2.1.0.', en: 'Deterministic findings, explainable scores with data coverage and policy gates; JSON, Markdown and SARIF 2.1.0 output.' },
      { ru: 'CLI и отдельный core-пакет в npm. Анализ не исполняет код проверяемого проекта.', en: 'CLI and separate core package on npm. Analysis never executes the inspected project’s code.' },
    ],
    stack: ['TypeScript', 'Node.js', 'pnpm'],
    loc: 7_342,
    langs: [['TypeScript', 96.9], ['JavaScript', 3.1]],
    shots: [
      { ru: 'pkgwise scan: сводка и оценки', en: 'pkgwise scan: summary and scores' },
      { ru: 'Находки с рекомендациями', en: 'Findings with recommendations' },
      { ru: 'pkgwise compare', en: 'pkgwise compare' },
      { ru: 'pkgwise inspect', en: 'pkgwise inspect' },
      { ru: 'pkgwise doctor', en: 'pkgwise doctor' },
    ],
    links: [
      { label: { ru: 'npm', en: 'npm' }, href: 'https://www.npmjs.com/package/pkgwise' },
      { label: { ru: 'Документация', en: 'Documentation' }, href: `${gh('pkgWise')}/tree/main/docs` },
      { label: { ru: 'Код', en: 'Source' }, href: gh('pkgWise') },
    ],
  },
  {
    id: 'branchly',
    name: 'Branchly',
    version: '0.1.0-alpha',
    versionSource: { repo: 'lovlyDev/branchly', path: 'package.json' },
    kind: { ru: 'Десктоп-приложение · альфа', en: 'Desktop app · alpha' },
    platforms: 'Windows',
    tagline: {
      ru: 'Git-ассистент, который простым языком объясняет, что сохранено и что можно потерять.',
      en: 'A Git assistant that explains in plain words what is saved and what could be lost.',
    },
    about: {
      ru: 'Альфа для начинающих и соло-разработчиков: локальные репозитории, diff, коммиты, ветки и синхронизация с сервером. Объясняет состояние простым языком и предлагает checkpoints и сценарии восстановления; полноценное разрешение конфликтов ещё в работе.',
      en: 'An alpha for beginners and solo developers: local repositories, diffs, commits, branches and remote sync. It explains state in plain language and offers checkpoints and recovery flows; a complete guided conflict-resolution flow is still in progress.',
    },
    engineering: [
      { ru: 'Tauri + Rust: настоящие git-операции над локальными репозиториями.', en: 'Tauri + Rust: real git operations on local repositories.' },
      { ru: 'Модель состояния репозитория: что закоммичено, что только локально, что под угрозой.', en: 'A repository state model: what is committed, what is local-only, what is at risk.' },
      { ru: 'Fetch, pull и push с подтверждениями, работа с ветками, создание и применение safety stash / checkpoints.', en: 'Fetch, pull and push with confirmations, branch operations, and safety stash / checkpoint creation and application.' },
      { ru: 'Recovery Center для типичных сбоев; генерация и просмотр локального публичного SSH-ключа.', en: 'Recovery Center for common problem states; generation and display of a local SSH public key.' },
    ],
    stack: ['Rust', 'Tauri', 'TypeScript', 'React', 'Git'],
    loc: 7_028,
    langs: [['TypeScript', 86.2], ['Rust', 6.9], ['CSS', 4.9], ['Other', 2.0]],
    shots: [
      { ru: 'Стартовый экран', en: 'Welcome screen' },
      { ru: 'Изменения, diff и безопасный коммит', en: 'Changes, diff and safe commit' },
      { ru: 'История', en: 'Timeline' },
      { ru: 'Recovery Center', en: 'Recovery Center' },
      { ru: '«Я запутался»', en: '“I’m lost”' },
      { ru: 'Клонирование', en: 'Clone' },
      { ru: 'Настройки', en: 'Settings' },
    ],
    links: [
      { label: { ru: 'Сайт', en: 'Website' }, href: 'https://branchly-eosin.vercel.app/' },
      { label: { ru: 'Код', en: 'Source' }, href: gh('branchly') },
    ],
  },
];

export const totalLoc = projects.reduce((s, p) => s + p.loc, 0);

# lovlyDev — портфолио

Личный сайт-визитка Артёма (lovlyDev): проекты, стек, услуги и контакты. React + Vite + TypeScript, чёрно-белый liquid glass, RU/EN.

## Запуск

```bash
npm install
npm run dev
```

## Сборка

```bash
npm run build
```

Готовый сайт — в `dist/`. Пути относительные (`base: './'`), поэтому он работает и на `lovlydev.github.io`, и на странице проекта `lovlydev.github.io/<repo>/`.

## Деплой на GitHub Pages

1. Запушь проект в репозиторий на GitHub, ветка `main`.
2. В репозитории: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Workflow `.github/workflows/deploy.yml` соберёт и опубликует сайт при каждом пуше в `main`.

## Где что менять

- `src/data/projects.ts` — проекты: тексты RU/EN, стек, ссылки, подписи к скриншотам.
- `versionSource` в проекте задаёт источник версии на GitHub: без `path` — последний стабильный релиз, с `path` — поле `version` JSON-файла в основной ветке репозитория. Версия обновляется при открытии страницы без пересборки сайта; при недоступности GitHub, таймауте или исчерпании API-лимита остаётся проверенная версия из `version`. Токены не нужны. Получение и проверка — в `src/data/projectVersions.ts`.
- `public/shots/<project>/NN.{avif,webp}` — скриншоты (порядок = порядок подписей в `shots`).
- `src/data/profile.ts` — ссылки, стек, услуги, этапы работы.
- `src/App.tsx` — секции страницы, `src/styles.css` — стили.

## Сверка проектов — 30 ноября 2026

Порядок витрины: FormaCAD → Gramix → Dota Forge → Overtone → LUME → PkgWise → Branchly. Описания RU/EN сверены с README и документацией репозиториев; для FormaCAD и Gramix — также с заметками стабильных релизов, поскольку основной README может отставать от выпущенных возможностей.

| Проект | Проверенный источник | Версия | Сайт |
| --- | --- | --- | --- |
| FormaCAD | [Статус v1.6.2](https://github.com/lovlyDev/FormaCAD/blob/v1.6.2/docs/ru/status.md) | 1.6.2, стабильная; возможности 1.7 beta не включены | [formacad.ru](https://formacad.ru/), [плагины](https://plugins.formacad.ru/) |
| Gramix, ранее VANTIX | [README](https://github.com/lovlyDev/Gramix), [v0.7.0](https://github.com/lovlyDev/Gramix/releases/tag/v0.7.0) | 0.7.0 | [gram.lovlydev.ru](https://gram.lovlydev.ru/) |
| Dota Forge | [README](https://github.com/lovlyDev/dota-forge), [package.json](https://github.com/lovlyDev/dota-forge/blob/main/package.json) | 0.1.0 | [dota.lovlydev.ru](http://dota.lovlydev.ru/) |
| Overtone | [README](https://github.com/lovlyDev/overtone), [v1.5.1](https://github.com/lovlyDev/overtone/releases/tag/v1.5.1) | 1.5.1 | [lovlydev.ru/overtone](https://lovlydev.ru/overtone/) |
| LUME | [README, master](https://github.com/lovlyDev/LUME/blob/master/README.md) | Веб-продукт, без номера релиза | [lume-a7wc.vercel.app](https://lume-a7wc.vercel.app/) |
| PkgWise | [README](https://github.com/lovlyDev/pkgWise), [манифест CLI](https://github.com/lovlyDev/pkgWise/blob/main/packages/cli/package.json) | 0.1.0-alpha.3 | [npm](https://www.npmjs.com/package/pkgwise) |
| Branchly | [README](https://github.com/lovlyDev/branchly), [манифест](https://github.com/lovlyDev/branchly/blob/main/package.json) | 0.1.0-alpha; незавершённые сценарии не описаны как готовые | [branchly-eosin.vercel.app](https://branchly-eosin.vercel.app/) |

Языковые доли — снимок GitHub Languages API (байты, не строки); небольшие языки объединены в Other. Приблизительные строки пересчитаны из исходников указанных стабильных тегов либо основной ветки: FormaCAD 59 730, Gramix 18 419, Dota Forge 2 451, Overtone 9 701, LUME 47 910, PkgWise 7 342, Branchly 7 028. Считаются физические строки TS/TSX/JS/JSX/MJS/CJS/Rust/C/C++/CSS/SCSS/Slang/Python/SQL; исключены тесты, fixtures, зависимости, сборки, vendor, docs, site, tools, scripts, `.test.*`, `.spec.*`, `.min.*`, `.d.ts`. Это оценка объёма исходников, а не сопоставление сложности проектов.

Галерея Gramix снята с публичного сайта 30.11.2026 (исходный коммит сайта `00111609270e509c8f1b646182eabf39ec488440`): обзор, поиск, граф переводов, Watchtower, Builder. Галерея Overtone — изображения из `site/shots` его репозитория. Существующие скриншоты FormaCAD отмечены как ранний интерфейс; скриншоты LUME, PkgWise и Branchly сохранены.

Галерея Dota Forge снята 05.12.2026 с опубликованной версии. На всех кадрах Shadow Fiend с арканой Demon Eater. Игровые ресурсы Dota 2 принадлежат Valve.

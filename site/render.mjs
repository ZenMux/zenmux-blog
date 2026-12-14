import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { escape } from './article.mjs'

export const css = readFileSync(new URL('./style.css', import.meta.url))
const styleVersion = createHash('sha256').update(css).digest('hex').slice(0, 12)

const logo = '<svg aria-hidden="true" viewBox="0 0 40 40" width="32" height="32"><path fill="currentColor" fill-rule="evenodd" d="M19.142 3.137c1.78-.069 5.38.167 8.262 2.754 2.364 2.122 3.178 6.057 2.628 9.107-.506 2.797-1.695 5.085-1.23 7.204.467 2.118 1.653 3.163 2.662 3.601.974.424 1.916.297 1.737 1.102-.18.805-1.398 1.102-2.288 1.102-.488 0-1.964-.127-2.619-.551-.774-.5-.946-.95-1.24-1.31-.05-.062-.139-.019-.127.06.134.887.504 2.393 1.105 3.326.485.756.686 1.307 1.799 2.24 1.113.931 1.633 1.779.55 2.379-.96.533-3.05-.558-4.279-1.907-1.106-1.214-1.876-2.712-2.18-3.686-.163-.521-.326-1.418-.49-2.15-.02-.097-.153-.082-.156.017-.054 1.866-.347 3.648-.776 5.558-.308 1.375-1.06 3.05-1.737 4.068-.827 1.24-2.054 1.627-2.966 1.288-.73-.271-.212-1.194 0-1.992s.636-2.467.921-4.296c.258-1.656.327-3.294.212-4.847-.008-.095-.153-.11-.183-.02a33 33 0 0 1-1.012 2.67c-.682 1.532-1.187 2.204-2.585 3.814-1.258 1.448-4.875 3.496-5.34 1.483-.126-.55.54-.792 1.154-1.271.923-.72 1.695-1.999 2.426-3.56.657-1.401.99-2.757 1.042-3.622.005-.084-.1-.115-.147-.046-.304.446-.752 1.05-1.245 1.55-.824.836-1.737 1.697-2.797 2.118-1.703.678-3.44.212-3.314-1.017.107-1.026 1.252-.813 2.679-2.37 1.398-1.525 1.864-2.712 1.949-4.025.068-1.051-.96-3.545-1.483-4.661-.833-1.78-1.45-6.83 1.06-10.085 3.135-4.067 6.906-3.983 8.008-4.025M14.25 10.25c-1.166 0-1.75.895-1.75 2s.648 2 1.75 2 1.75-.896 1.75-2-.583-2-1.75-2m9.5 0c-1.166 0-1.75.895-1.75 2s.648 2 1.75 2 1.75-.896 1.75-2-.583-2-1.75-2"/></svg>'

const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
const intro = 'Practical guides to choosing AI models, managing API costs, and keeping applications running when providers fail.'

function shell(title, description, root, content) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<link rel="stylesheet" href="${root}style.css?v=${styleVersion}">
</head>
<body id="top">
<header><div class="wrap bar">
  <a class="brand" href="${root}index.html" aria-label="ZenMux Blog">${logo}ZenMux</a>
  <nav aria-label="ZenMux">
    <a href="https://zenmux.ai/models">Models</a>
    <a href="https://zenmux.ai/docs/guide/quickstart.html">Docs</a>
  </nav>
</div></header>
<main class="wrap">${content}</main>
<footer class="wrap"><a href="https://zenmux.ai/">ZenMux</a><a href="#top">Back to top ↑</a></footer>
</body>
</html>\n`
}

function byline(entry, withAuthor = false) {
  const parts = []
  if (withAuthor) parts.push('ZenMux')
  if (entry.category) parts.push(escape(entry.category))
  parts.push(`${entry.minutes} min read`)
  return `<p class="byline">${parts.map(part => `<span>${part}</span>`).join(' ')}</p>`
}

function row(entry, base) {
  const href = entry.path.slice(base.length) + 'index.html'
  const content = entry.error ? '<h2>Article unavailable</h2>' : `${byline(entry)}
      <h2>${escape(entry.title)}</h2>
      <p class="excerpt">${escape(entry.description)}</p>`
  return `<li><a class="entry" href="${escape(href)}">
    <div>${content}</div>
    ${arrow}
  </a></li>`
}

function back(path, label) {
  return `<a class="back" href="${path}index.html">${arrow}${label}</a>`
}

export function renderList(entries, { number } = {}) {
  const root = number ? '../../' : ''
  const base = number ? `pr/${number}/` : ''
  const heading = number ? 'Article collection' : 'ZenMux Blog'
  const list = entries.length
    ? `<ul class="articles">${entries.map(entry => row(entry, base)).join('')}</ul>`
    : '<p class="empty">Our first article is coming soon.</p>'
  const content = `${number ? back(root, 'All articles') : ''}
    <div class="intro"><h1>${heading}</h1>${number ? '' : `<p>${intro}</p>`}</div>
    ${list}`
  return shell(number ? heading + ' · ZenMux Blog' : heading, intro, root, content)
}

export function renderArticle(entry, multi) {
  const depth = entry.path.split('/').length - 1
  const root = '../'.repeat(depth)
  const link = multi ? back('../'.repeat(depth - 2), 'Back to collection') : back(root, 'All articles')
  if (entry.error) {
    return shell('Article unavailable · ZenMux Blog', 'This article is unavailable.', root,
      `<div class="reading">${link}<div class="intro"><h1>Article unavailable</h1></div></div>`)
  }
  const cover = entry.cover ? `<figure><img src="${escape(entry.cover)}" alt=""></figure>` : ''
  const content = `<div class="reading">
    ${link}
    <article>
      <h1>${escape(entry.title)}</h1>
      ${byline(entry, true)}
      ${cover}
      <div class="body">${entry.html}</div>
    </article>
  </div>`
  return shell(`${entry.title} · ZenMux Blog`, entry.description, root, content)
}

export function renderRedirect(path) {
  const href = `../../../${escape(path)}index.html`
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer">
<meta http-equiv="refresh" content="0; url=${href}">
<title>ZenMux Blog</title>
</head>
<body><a href="${href}">Read the article on ZenMux Blog</a></body>
</html>\n`
}

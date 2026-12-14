import { escape } from './article.mjs'

const logo = '<svg aria-hidden="true" viewBox="0 0 40 40" width="32" height="32"><path fill="currentColor" fill-rule="evenodd" d="M19.142 3.137c1.78-.069 5.38.167 8.262 2.754 2.364 2.122 3.178 6.057 2.628 9.107-.506 2.797-1.695 5.085-1.23 7.204.467 2.118 1.653 3.163 2.662 3.601.974.424 1.916.297 1.737 1.102-.18.805-1.398 1.102-2.288 1.102-.488 0-1.964-.127-2.619-.551-.774-.5-.946-.95-1.24-1.31-.05-.062-.139-.019-.127.06.134.887.504 2.393 1.105 3.326.485.756.686 1.307 1.799 2.24 1.113.931 1.633 1.779.55 2.379-.96.533-3.05-.558-4.279-1.907-1.106-1.214-1.876-2.712-2.18-3.686-.163-.521-.326-1.418-.49-2.15-.02-.097-.153-.082-.156.017-.054 1.866-.347 3.648-.776 5.558-.308 1.375-1.06 3.05-1.737 4.068-.827 1.24-2.054 1.627-2.966 1.288-.73-.271-.212-1.194 0-1.992s.636-2.467.921-4.296c.258-1.656.327-3.294.212-4.847-.008-.095-.153-.11-.183-.02a33 33 0 0 1-1.012 2.67c-.682 1.532-1.187 2.204-2.585 3.814-1.258 1.448-4.875 3.496-5.34 1.483-.126-.55.54-.792 1.154-1.271.923-.72 1.695-1.999 2.426-3.56.657-1.401.99-2.757 1.042-3.622.005-.084-.1-.115-.147-.046-.304.446-.752 1.05-1.245 1.55-.824.836-1.737 1.697-2.797 2.118-1.703.678-3.44.212-3.314-1.017.107-1.026 1.252-.813 2.679-2.37 1.398-1.525 1.864-2.712 1.949-4.025.068-1.051-.96-3.545-1.483-4.661-.833-1.78-1.45-6.83 1.06-10.085 3.135-4.067 6.906-3.983 8.008-4.025M14.25 10.25c-1.166 0-1.75.895-1.75 2s.648 2 1.75 2 1.75-.896 1.75-2-.583-2-1.75-2m9.5 0c-1.166 0-1.75.895-1.75 2s.648 2 1.75 2 1.75-.896 1.75-2-.583-2-1.75-2"/></svg>'
const icons = {
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back: '<path d="m14 6-6 6 6 6"/>',
  desktop: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 20h8m-4-3v3"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 19h2"/>',
  branch: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v10m12 0v-7a5 5 0 0 0-5-5h-2m3-3-3 3 3 3"/>',
  globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>'
}

function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
}

function version(entry) {
  if (entry.version === 'local') return '本地稿'
  const label = entry.number ? `PR #${entry.number}` : 'main'
  return `${icon('branch')}${label} <code>${escape(entry.version.slice(0, 7))}</code>`
}

function shell(title, root, content) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
<title>${escape(title)} · ZenMux 原稿预览</title>
<link rel="stylesheet" href="${root}style.css">
</head>
<body>
<header><div class="wrap bar">
<a class="brand" href="${root}index.html">${logo}ZenMux</a>
<span class="section-name">博客预览</span>
<span class="scope">${icon('globe')} 公开预览</span>
</div></header>
<main class="wrap">${content}</main>
<footer class="wrap"><span>ZenMux · 博客原稿</span><a href="#top">回到顶部 ↑</a></footer>
</body>
</html>\n`
}

function source(entry) {
  return `<span class="source ${entry.source}">${entry.source.toUpperCase()}</span>`
}

function row(entry, base) {
  const href = entry.path.slice(base.length) + 'index.html'
  return `<li><a class="entry" href="${href}">
    <div class="byline">${source(entry)}<span class="revision">${version(entry)}</span></div>
    <div class="teaser">
      <h3 lang="en">${escape(entry.title || entry.filename)}</h3>
      ${entry.error ? `<p class="error">需修改 · ${escape(entry.error)}</p>` : `<p lang="en">${escape(entry.description)}</p>`}
    </div>
    ${icon('arrow')}
  </a></li>`
}

export function renderList(entries, options = {}) {
  const { number } = options
  const root = number ? '../../' : ''
  const base = number ? `pr/${number}/` : ''
  const group = (title, list) => list.length ? `<section class="group">
    <h2>${title} <span>${list.length} 篇</span></h2>
    <ul>${list.map(entry => row(entry, base)).join('')}</ul>
  </section>` : ''
  const title = number ? `PR #${number}` : '原稿预览'
  let groups
  let intro = '这里展示 GitHub 中的英文原稿。正式文章和译文请以 ZenMux 官网为准。'
  if (entries.length === 0) {
    intro = '暂无稿件。请在对应目录直接添加 Markdown 文件，有原稿编号时保留数字前缀。'
    groups = `<section class="empty" aria-label="投稿路径">
      <p>${source({ source: 'seo' })}<code>articles/seo/&lt;slug&gt;.md</code></p>
      <p>${source({ source: 'geo' })}<code>articles/geo/&lt;编号&gt;-&lt;slug&gt;.md</code></p>
      <p>按仓库 README 填写稿件，向 main 提交 PR 后即可预览。<br>本地预览请在 preview 目录运行 <code>npm run preview</code>。</p>
    </section>`
  } else if (number) {
    groups = group('本次提交', entries)
  } else if (entries[0]?.version === 'local') {
    groups = group('本地稿件', entries)
    intro = '当前内容来自本机 articles 目录。修改文件后重新生成预览即可查看更新。'
  } else {
    groups = group('修改中', entries.filter(entry => entry.number)) + group('已合并到 main', entries.filter(entry => !entry.number))
  }
  return shell(title, root, `${number ? back(root) : ''}
    <div class="intro"><h1>${title}</h1><p>${intro}</p></div>
    ${groups}`)
}

function back(root, multi = false) {
  return `<a class="back" href="${multi ? '../../' : root}index.html">${icon('back')}${multi ? '本次提交' : '全部原稿'}</a>`
}

function meta(entry) {
  const suffix = ' | ZenMux AI Model Routing'
  const title = entry.title + (entry.title.length + suffix.length < 50 ? suffix : ' - ZenMux')
  const extra = ' Learn more from ZenMux about AI model routing, unified LLM APIs, and enterprise AI reliability.'
  const description = entry.description + (entry.description.length < 80 ? extra : '')
  const image = entry.cover ? `<figure><img src="${entry.cover}" alt="封面预览"><figcaption>分享封面 · ${entry.cover}</figcaption></figure>` : ''
  return `<details lang="zh-CN">
    <summary>搜索标题与摘要${entry.cover ? '、分享封面' : ''} ${icon('chevron')}</summary>
    <div class="metadata" lang="en"><p>https://zenmux.ai/blog/${entry.slug}</p>
    <h2>${escape(title)}</h2><p>${escape(description)}</p>${image}</div>
    <small>按官网规则生成的参考文案，实际搜索结果可能不同。</small>
  </details>`
}

export function renderArticle(entry, multi) {
  const root = '../'.repeat(entry.path.split('/').length - 1)
  const nav = `<nav>${back(root, multi)}
    <div class="context">${source(entry)}<span class="revision">${version(entry)}</span></div>
    <fieldset><legend class="hidden">预览宽度</legend>
      <label><input name="size" type="radio" value="desktop" checked><span>${icon('desktop')}桌面</span></label>
      <label><input name="size" type="radio" value="mobile"><span>${icon('phone')}手机</span></label>
    </fieldset></nav>`
  if (entry.error) return shell(entry.filename, root, `${back(root, multi)}<div class="intro">
    <h1>这篇原稿需要修改</h1><p>${source(entry)} ${version(entry)} · ${escape(entry.filename)}</p>
    <p class="error">${escape(entry.error)}</p><p>请修改原分支，提交后再预览。</p></div>`)
  const category = entry.category ? `<span class="category">${escape(entry.category)}</span>` : ''
  const inner = `${nav}<div class="frame"><div class="paper">
    <article lang="en">${category}
      <h1>${escape(entry.title)}</h1>
      <div class="author"><span>ZenMux</span> <span>${entry.minutes} min read</span> <span lang="zh-CN">英文原稿</span></div>
      ${meta(entry)}
      <hr><div class="body">${entry.html}</div>
    </article>
  </div></div>`
  return shell(entry.title, root, inner)
}

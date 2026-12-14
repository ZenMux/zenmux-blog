import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { githubReader, InvalidArticle, localArticles, pullArticles, requireArticle } from './source.mjs'
import { readArticle } from './article.mjs'
import { renderList, renderArticle, renderRedirect } from './render.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const css = readFileSync(join(here, 'style.css'))

export async function build(entries, output) {
  if (existsSync(output)) throw new Error('Build into an empty destination')
  const pulls = new Map()
  const slugs = new Set()
  const rows = []
  for (const entry of entries) {
    if (entry.number) pulls.set(entry.number, (pulls.get(entry.number) || 0) + 1)
  }

  let total = 0
  function write(path, data) {
    total += Buffer.byteLength(data)
    if (total > 850 * 1024 * 1024) throw new Error('Site exceeds 850 MiB. Reduce the archive before deploying.')
    const target = join(output, path)
    mkdirSync(dirname(target), { recursive: true })
    writeFileSync(target, data, { flag: 'wx' })
  }

  write('style.css', css)
  for (const entry of entries) {
    const { number, source, filename, version } = entry
    const multi = pulls.get(number) > 1
    const base = number ? `pr/${number}/` : 'articles/'
    const single = number && !multi
    const row = { number, source, filename, version }
    try {
      const article = await readArticle(entry)
      const key = base + article.slug
      requireArticle(!slugs.has(key), `slug「${article.slug}」重复，请检查同批稿件的文件名和 slug。`)
      slugs.add(key)
      row.slug = article.slug
      row.path = single ? base : `${base}${article.slug}/`
      for (const [name, bytes] of article.images) write(row.path + name, bytes)
      write(row.path + 'index.html', renderArticle({ ...row, ...article }, multi))
      // Keep links to the original collection working without listing old URLs.
      if (!number && source === 'guides') {
        write(`main/geo/${article.slug}/index.html`, renderRedirect(row.path))
      }
      row.title = article.title
      row.description = article.description
      row.category = article.category
      row.minutes = article.minutes
    } catch (error) {
      if (!(error instanceof InvalidArticle)) throw error
      row.error = error.message
      row.path = single ? base : `${base}errors/${source}-${filename.slice(0, -3)}/`
      write(row.path + 'index.html', renderArticle(row, multi))
    }
    rows.push(row)
  }

  for (const [number, count] of pulls) {
    if (count > 1) {
      const articles = rows.filter(row => row.number === number)
      write(`pr/${number}/index.html`, renderList(articles, { number }))
    }
  }
  write('index.html', renderList(rows.filter(row => !row.number && !row.error)))
  return rows
}

export function githubSummary(rows, repository) {
  if (rows.length === 0) {
    return 'No articles yet. See CONTRIBUTING.md for the article format.\n\n'
  }
  const issues = rows.filter(row => row.error)
  const summary = [`Articles checked: ${rows.length}. Issues: ${issues.length}.`, '']
  for (const row of rows) {
    if (!row.number && !row.error) continue
    const ref = row.number ? `PR #${row.number}` : 'main'
    const file = `articles/${row.source}/${row.filename}`
    const href = `https://github.com/${repository}/blob/${row.version}/${file}`
    const problem = row.error ? ` · ${row.error}` : ''
    summary.push(`- ${ref} · [${row.filename}](${href}) · ${row.version.slice(0, 7)}${problem}`)
  }
  const merged = rows.find(row => !row.number)
  if (merged) summary.push(`- [Article sources](https://github.com/${repository}/tree/${merged.version}/articles)`)
  return summary.join('\n') + '\n\n'
}

async function run() {
  const remote = process.argv.includes('--github')
  const articles = join(root, 'articles')
  let entries
  if (remote) {
    const { GITHUB_REPOSITORY, GITHUB_TOKEN, GITHUB_OUTPUT, GITHUB_STEP_SUMMARY } = process.env
    if (!GITHUB_OUTPUT || !GITHUB_STEP_SUMMARY) throw new Error('Run inside the trusted workflow')
    const get = githubReader(GITHUB_REPOSITORY, GITHUB_TOKEN)
    const repo = await get('')
    if (repo.visibility !== 'public' || repo.private !== false || repo.default_branch !== 'main') {
      throw new Error('Publishing requires a public repository with main as the default branch')
    }
    const mainSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
    const pulls = await pullArticles(get, GITHUB_REPOSITORY)
    entries = [...pulls, ...localArticles(articles, mainSha)]
  } else {
    entries = localArticles(articles, 'local')
  }

  const output = join(here, 'dist')
  // Clear only the dedicated output of a previous local build. CI always starts fresh.
  if (!remote && existsSync(join(output, '.generated-by-blog'))) rmSync(output, { recursive: true })
  const rows = await build(entries, output)
  if (!remote) writeFileSync(join(output, '.generated-by-blog'), '')
  const issues = rows.filter(row => row.error)
  console.info(`${rows.length} article(s), ${issues.length} need attention. Open site/dist/index.html`)
  for (const row of issues) console.info(`${row.path}  ${row.error}`)
  if (remote) {
    const links = [...new Set(rows.filter(row => row.number).map(row => row.number))]
    appendFileSync(process.env.GITHUB_OUTPUT, `pulls=${links.join(' ')}\n`)
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, githubSummary(rows, process.env.GITHUB_REPOSITORY))
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await run()

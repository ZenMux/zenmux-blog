import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'
import { build, githubSummary } from './build.mjs'
import { readArticle } from './article.mjs'
import { InvalidArticle, localArticles, pullArticles } from './source.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const repository = 'sample/blogs'
const revision = 'a'.repeat(40)
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/a5kAAAAASUVORK5CYII=', 'base64')
const getText = path => readFileSync(path, 'utf8')
const temp = t => {
  const dir = mkdtempSync(join(tmpdir(), 'zenmux-site-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}
const text = (body, extra = '', slug = 'test') => Buffer.from(`---\ntitle: "Example"\nslug: ${slug}\ndescription: "One paragraph."\n${extra}---\n${body}\n`)
function submissions(t) {
  const articles = join(temp(t), 'articles')
  for (const [source, slug, body] of [
    ['insights', 'api-costs', '[Models](/models)\n\n| Plan | Cost |\n| --- | ---: |\n| A | $1 |'],
    ['guides', 'prompt-cache', '## FAQ\n\n### Does a cache hit reuse an answer?\n\nNo.']
  ]) {
    const dir = join(articles, source)
    mkdirSync(dir, { recursive: true })
    const filename = source === 'guides' ? `1610-${slug}.md` : `${slug}.md`
    writeFileSync(join(dir, filename), text(body, '', slug))
  }
  return localArticles(articles, revision)
}
function draft(body, extra = '', image = png) {
  return {
    source: 'insights', filename: '1610-test.md', version: revision, number: 12,
    read(path) { return path === this.filename ? text(body, extra) : image }
  }
}

test('Both article formats render without scripts or external resources', async t => {
  const output = join(temp(t), 'site')
  const rows = await build(submissions(t), output)
  assert.equal(rows.length, 2)
  assert.ok(rows.every(row => !row.error))
  const page = getText(join(output, rows[0].path, 'index.html'))
  assert.match(page, /<table>/)
  assert.match(page, /href="https:\/\/zenmux.ai\/models"/)
  assert.match(page, /noindex,nofollow,noarchive/)
  assert.doesNotMatch(page, /<script|src="https?:|href="\/style/)
  const version = createHash('sha256').update(readFileSync(join(output, 'style.css'))).digest('hex').slice(0, 12)
  assert.ok(page.includes(`href="../../style.css?v=${version}"`))
  const guides = getText(join(output, rows[1].path, 'index.html'))
  assert.match(guides, /<h3>Does a cache hit/)
  assert.match(guides, /<title>Example · ZenMux Blog<\/title>/)
  assert.match(guides, /<meta name="description" content="One paragraph\.">/)
  assert.match(guides, /<span>1 min read<\/span>/)
  const home = getText(join(output, 'index.html'))
  assert.ok(home.includes(`href="style.css?v=${version}"`))
  assert.match(home, /<h1>ZenMux Blog<\/h1>/)
  for (const row of rows) assert.ok(home.includes(`href="${row.path}index.html"`))
})

test('An empty articles directory generates only an empty list and the stylesheet', async t => {
  const dir = temp(t)
  const articles = join(dir, 'articles')
  mkdirSync(join(articles, 'insights', 'unfinished'), { recursive: true })
  writeFileSync(join(articles, 'insights', 'README.md'), 'Submission instructions')
  writeFileSync(join(articles, 'insights', 'unfinished', 'notes.md'), 'Notes')
  const site = join(dir, 'site')
  const entries = await build(localArticles(articles, revision), site)
  assert.deepEqual(entries, [])
  assert.deepEqual(readdirSync(site).sort(), ['index.html', 'style.css'])
  const html = getText(join(site, 'index.html'))
  assert.match(html, /Our first article is coming soon/)
  assert.doesNotMatch(html, /class="entry"|<article|CONTRIBUTING|\.md/)
  const links = githubSummary(entries, repository)
  assert.match(links, /No articles yet/)
  assert.doesNotMatch(links, /\/blob\/|PR #/)
})

test('Repeated file numbers keep distinct slugs and article links', async t => {
  const dir = temp(t)
  const guides = join(dir, 'articles/guides')
  mkdirSync(guides, { recursive: true })
  const files = [
    ['1610-ai-gateway-rate-limit.md', 'ai-gateway-rate-limit'],
    ['1610-api-key-rate-limits.md', 'api-key-rate-limits'],
    ['2026-model-costs.md', '2026-model-costs']
  ]
  for (const [filename, slug] of files) writeFileSync(join(guides, filename), text(filename, '', slug))
  const output = join(dir, 'site')
  const rows = await build(localArticles(join(dir, 'articles'), 'local'), output)
  assert.equal(rows.length, files.length)
  for (const [filename, slug] of files) {
    const row = rows.find(item => item.filename === filename)
    assert.equal(row.path, `articles/${slug}/`)
    const html = getText(join(output, row.path, 'index.html'))
    assert.ok(getText(join(output, 'index.html')).includes(`href="articles/${slug}/index.html"`))
    assert.ok(html.includes(`<p>${filename}</p>`))
  }
})

test('A second filename for the same slug reports a conflict without overwriting the first article', async t => {
  const site = join(temp(t), 'site')
  const rows = await build([draft('First'), { ...draft('Second'), filename: '1611-test.md' }], site)
  assert.match(rows[1].error, /重复/)
  assert.match(getText(join(site, rows[0].path, 'index.html')), /First/)
  const failure = getText(join(site, rows[1].path, 'index.html'))
  assert.match(failure, /Article unavailable/)
  assert.match(failure, /href="\.\.\/\.\.\/index.html".*Back to collection/)
  assert.doesNotMatch(failure, /1611-test\.md|重复/)
  assert.match(githubSummary(rows, repository), /1611-test\.md.*重复/)
})

test('Local and published pages use the same presentation', async t => {
  const dir = temp(t)
  const path = join(dir, 'articles/insights')
  mkdirSync(path, { recursive: true })
  writeFileSync(join(path, 'test.md'), text('Local copy only'))
  const destination = join(dir, 'site')
  const entries = localArticles(join(dir, 'articles'), 'local')
  await build(entries, destination)
  const list = getText(join(destination, 'index.html'))
  const remote = join(dir, 'remote')
  await build(localArticles(join(dir, 'articles'), revision), remote)
  assert.equal(list, getText(join(remote, 'index.html')))
  assert.match(list, /articles\/test\/index.html/)
  const article = getText(join(destination, 'articles/test/index.html'))
  assert.equal(article, getText(join(remote, 'articles/test/index.html')))
  assert.match(article, /Local copy only/)
})

test('Actions links point to the pinned PR files and distinguish the main snapshot', async t => {
  const mainVersion = 'f'.repeat(40)
  const rows = await build([
    draft('Review me'), { ...draft('# Fix my title'), number: 91, source: 'guides' },
    { ...draft('Merged'), number: undefined, version: mainVersion }
  ], join(temp(t), 'site'))
  const summary = githubSummary(rows, repository)
  assert.match(summary, /PR #12 · \[1610-test\.md\]/)
  assert.match(summary, /PR #91 · .*H1/)
  assert.ok(summary.includes(`https://github.com/${repository}/blob/${revision}/articles/insights/1610-test.md`))
  assert.ok(summary.includes(`https://github.com/${repository}/blob/${revision}/articles/guides/1610-test.md`))
  assert.ok(summary.includes(`https://github.com/${repository}/tree/${mainVersion}/articles`))
  assert.doesNotMatch(summary, /No articles yet|Review me/)
})

test('Front matter, title, body and Markdown validation', async () => {
  const article = await readArticle(draft('```html\n<div>text</div>\n```'))
  assert.match(article.html, /&lt;div&gt;/)
  for (const bad of [
    draft(''), draft('# Duplicate title'), draft('x'.repeat(65536)), draft('<div>HTML</div>'),
    draft('Hello', 'inList: true\n'), draft('Hello', 'title: T\n'), draft('[site](http://example.com)'),
    draft('![image](https://example.com/a.png)'), draft('![image](assets/../a.png)'),
    draft('![image](assets/demo.svg)'), draft('![image](assets/cover.jpg)'),
    { ...draft('Hello'), filename: '1610-wrong-name.md' },
    { ...draft('Hello'), read: () => Buffer.from([0xff, 0xfe]) }
  ]) await assert.rejects(readArticle(bad), InvalidArticle)
})

test('Duplicate cover/inline images are read once, limits apply across a whole article', async () => {
  const entry = draft('![Test](assets/chart.png)', 'cover: assets/chart.png\n')
  const article = await readArticle(entry)
  assert.equal(article.images.size, 1)
  assert.deepEqual(article.images.get('assets/chart.png'), png)
  const imgs = Array.from({ length: 9 }, (_, i) => `![Image](assets/${i}.png)`)
  await assert.rejects(readArticle(draft(imgs.join('\n'))), /8 张/)
  const large = Buffer.alloc(5 * 1024 * 1024)
  png.copy(large)
  await assert.rejects(readArticle(draft(imgs.slice(0, 5).join('\n'), '', large)), /20 MiB/)
})

test('Local input uses regular files and only includes images referenced by a post', async t => {
  const tempDir = temp(t)
  const dir = join(tempDir, 'articles/insights')
  mkdirSync(join(dir, 'assets'), { recursive: true })
  writeFileSync(join(dir, '1326-test.md'), text('![photo](assets/photo.png)'))
  writeFileSync(join(dir, 'assets/photo.png'), png)
  writeFileSync(join(dir, 'assets/unrelated.png'), png)
  const [entry] = localArticles(join(tempDir, 'articles'), revision)
  assert.throws(() => entry.read('another-article.md'), InvalidArticle)
  const out = join(tempDir, 'site')
  await build([entry], out)
  assert.deepEqual(readFileSync(join(out, 'articles/test/assets/photo.png')), png)
  assert.ok(!existsSync(join(out, 'articles/test/assets/unrelated.png')))
  symlinkSync(join(dir, 'assets/photo.png'), join(dir, 'assets/linked.png'))
  assert.throws(() => entry.read('assets/linked.png'), InvalidArticle)
  writeFileSync(join(dir, 'assets/large.png'), Buffer.alloc(5 * 1024 * 1024 + 1))
  assert.throws(() => entry.read('assets/large.png'), InvalidArticle)
})

test('One stable URL per PR, including multi-article PRs and incomplete drafts', async t => {
  const dir = temp(t)
  const [insights, guides] = submissions(t)
  const live = join(dir, 'first')
  const rows = await build([
    { ...insights, number: 71 }, { ...guides, number: 72 }, { ...insights, number: 72 },
    { ...draft('![bad](assets/a.jpg)'), number: 73 }, guides
  ], live)
  assert.equal(rows.filter(entry => entry.error).length, 1)
  assert.match(getText(join(live, 'pr/71/index.html')), /<article/)
  assert.match(getText(join(live, 'pr/72/index.html')), /href="prompt-cache\/index.html"/)
  assert.match(getText(join(live, 'pr/72/prompt-cache/index.html')), /href="\.\.\/index.html".*Back to collection/)
  assert.match(getText(join(live, 'pr/73/index.html')), /Article unavailable/)
  const homepage = getText(join(live, 'index.html'))
  assert.doesNotMatch(homepage, /pr\/|api-costs|Article unavailable/)
  assert.match(homepage, /articles\/prompt-cache\/index.html/)
  assert.match(getText(join(live, 'pr/71/index.html')), /All articles/)
  assert.match(getText(join(live, 'articles/prompt-cache/index.html')), /<article>/)
  const next = join(dir, 'second')
  const updates = await build([{ ...guides, number: 72, version: 'b'.repeat(40) }, insights], next)
  assert.ok(!existsSync(join(next, 'pr/71')))
  assert.ok(!existsSync(join(next, 'pr/73')))
  assert.match(githubSummary(updates, repository), /bbbbbbb/)
  assert.doesNotMatch(getText(join(next, 'pr/72/index.html')), /bbbbbbb|Back to collection/)
  assert.match(getText(join(next, 'articles/api-costs/index.html')), /<article/)
})

function mockRepository(overrides = {}) {
  const pr = { number: 12, head: { sha: revision, repo: { full_name: repository } }, base: { ref: 'main' } }
  const path = 'articles/insights/1610-test.md'
  const bytes = text('Hello world.')
  const file = { filename: path, status: 'added' }
  const blob = { path, size: bytes.length, type: 'blob', mode: '100644', sha: 'd'.repeat(40) }
  const treeSha = 'e'.repeat(40)
  const replies = {
    'pulls?state=open&base=main&per_page=100&page=1': [pr, { ...pr, number: 14, head: { repo: { full_name: 'other/repo' } } }],
    'pulls/12/files?per_page=100&page=1': [file, { filename: 'site/build.mjs', status: 'modified' }],
    'pulls/12': { ...pr, changed_files: 2, state: 'open' },
    [`git/commits/${revision}`]: { tree: { sha: treeSha } },
    [`git/trees/${treeSha}?recursive=1`]: { tree: [{ ...blob, ...overrides.blob }], truncated: false },
    [`git/blobs/${blob.sha}`]: { sha: blob.sha, content: bytes.toString('base64'), encoding: 'base64' },
    ...overrides.replies
  }
  return async path => {
    assert.ok(Object.hasOwn(replies, path), `Unexpected API request: ${path}`)
    return replies[path]
  }
}

test('Only the selected main-targeting PR snapshot supplies Markdown data', async () => {
  const rows = await pullArticles(mockRepository(), repository)
  assert.equal(rows.length, 1)
  assert.equal(rows[0].version, revision)
  assert.equal(rows[0].filename, '1610-test.md')
  assert.equal((await readArticle(rows[0])).body, 'Hello world.')
  for (const blob of [{ mode: '120000' }, { size: 100 * 1024 }]) {
    const [invalid] = await pullArticles(mockRepository({ blob }), repository)
    await assert.rejects(readArticle(invalid), InvalidArticle)
  }
})

test('PR articles use flat files and images from the same folder', async t => {
  const md = text('![Photo](assets/test-photo.png)')
  const files = ['articles/guides/1326-test.md', 'articles/guides/assets/test-photo.png', 'articles/guides/README.md', 'articles/guides/notes/draft.md']
  const blobs = [md, png].map((bytes, i) => ({
    path: files[i], type: 'blob', mode: '100644', size: bytes.length, sha: String(i).repeat(40)
  }))
  const replies = {
    'pulls/12/files?per_page=100&page=1': files.map(filename => ({ filename, status: 'added' })),
    'pulls/12': { state: 'open', head: { sha: revision }, base: { ref: 'main' }, changed_files: files.length },
    [`git/trees/${'e'.repeat(40)}?recursive=1`]: { tree: blobs, truncated: false }
  }
  for (const [i, bytes] of [md, png].entries()) {
    const { sha } = blobs[i]
    replies[`git/blobs/${sha}`] = { sha, content: bytes.toString('base64'), encoding: 'base64' }
  }
  const entries = await pullArticles(mockRepository({ replies }), repository)
  const site = join(temp(t), 'site')
  const rows = await build(entries, site)
  assert.equal(rows.length, 1)
  assert.equal(rows[0].slug, 'test')
  assert.deepEqual(readFileSync(join(site, 'pr/12/assets/test-photo.png')), png)
  assert.ok(githubSummary(rows, repository).includes(`/blob/${revision}/${files[0]}`))
})

test('Racing updates and closed PRs are omitted, incomplete listings abort a deployment', async () => {
  for (const detail of [{ state: 'closed' }, { state: 'open', head: { sha: 'b'.repeat(40) } }]) {
    const get = mockRepository({ replies: { 'pulls/12': detail } })
    assert.deepEqual(await pullArticles(get, repository), [])
  }
  const replies = { 'pulls/12': { state: 'open', head: { sha: revision }, base: { ref: 'main' }, changed_files: 3 } }
  await assert.rejects(pullArticles(mockRepository({ replies }), repository), /Incomplete file list/)
})

test('A PR with the Markdown file in its second page still appears', async () => {
  const replies = {
    'pulls/12/files?per_page=100&page=1': Array(100).fill({ filename: 'ignore.txt', status: 'modified' }),
    'pulls/12/files?per_page=100&page=2': [{ filename: 'articles/insights/1610-test.md', status: 'added' }],
    'pulls/12': { state: 'open', head: { sha: revision }, base: { ref: 'main' }, changed_files: 101 }
  }
  const rows = await pullArticles(mockRepository({ replies }), repository)
  assert.equal(rows.length, 1)
})

test('Lists, articles and error pages omit publishing metadata and restrict indexing', async t => {
  const site = join(temp(t), 'site')
  const rows = await build([draft('Draft'), { ...draft('# Error'), filename: '1611-test.md' }, ...submissions(t)], site)
  const paths = ['index.html', 'pr/12/index.html', ...rows.map(row => row.path + 'index.html')]
  for (const path of paths) {
    const html = getText(join(site, path))
    assert.match(html, /<html lang="en">/)
    assert.match(html, /ZenMux Blog/)
    assert.equal(html.match(/<h1>/g).length, 1)
    assert.match(html, /name="robots" content="noindex,nofollow,noarchive"/)
    assert.doesNotMatch(html, /PR #|aaaaaaa|<fieldset|<details|\.md\b|class="(?:source|revision)"|<script|github\.com/)
  }
})

test('Article URLs are independent of the collection and old links lead to the new address', async t => {
  const site = join(temp(t), 'site')
  const [insights, guides] = submissions(t)
  const rows = await build([guides, { ...guides, source: insights.source }], site)
  assert.equal(rows[0].path, 'articles/prompt-cache/')
  assert.match(rows[1].error, /重复/)
  const home = getText(join(site, 'index.html'))
  assert.equal(home.match(/class="entry"/g).length, 1)
  assert.doesNotMatch(home, /main\/|guides\/|insights\/|Article unavailable/)
  const old = getText(join(site, 'main/geo/prompt-cache/index.html'))
  assert.ok(old.includes('http-equiv="refresh" content="0; url=../../../articles/prompt-cache/index.html"'))
  assert.doesNotMatch(old, /<script|<article>/)
})

test('Article metadata is escaped, and optional illustrations stay with the article', async t => {
  const site = join(temp(t), 'site')
  const entry = draft('The article.', 'category: "Tips & Tools"\ncover: assets/chart.png\n')
  const rows = await build([{ ...entry, number: undefined }], site)
  const page = getText(join(site, rows[0].path, 'index.html'))
  const home = getText(join(site, 'index.html'))
  for (const html of [page, home]) {
    assert.match(html, /<span>Tips &amp; Tools<\/span>/)
    assert.match(html, /1 min read/)
  }
  assert.match(page, /<img src="assets\/chart.png" alt="">/)
  assert.deepEqual(readFileSync(join(site, rows[0].path, 'assets/chart.png')), png)
})

test('The repository front page directs readers to articles', () => {
  const readme = getText(join(root, 'README.md'))
  assert.match(readme, /^# ZenMux Blog\n/)
  assert.ok(readme.includes('[Read the blog](https://zenmux.github.io/zenmux-blog/)'))
  assert.ok(readme.includes('https://zenmux.github.io/zenmux-blog/articles/'))
  assert.doesNotMatch(readme, /pull request|workflow|\.md\b|\bmain\b|\/pr\//i)
  for (const file of ['README.md', 'site/README.md', 'articles/insights/README.md', 'articles/guides/README.md']) {
    assert.ok(getText(join(root, file)).includes('https://zenmux.github.io/zenmux-blog/'))
  }
})

test('Public Pages requires main, ignores forks, and separates build and deployment permissions', () => {
  const workflow = parse(getText(join(root, '.github/workflows/publish.yml')))
  const { build, deploy } = workflow.jobs
  assert.ok(workflow.on.pull_request_target.types.includes('closed'))
  assert.match(build.if, /github\.event\.repository\.visibility == 'public'/)
  assert.match(build.if, /github\.event\.repository\.default_branch == 'main'/)
  assert.match(build.if, /github\.ref == 'refs\/heads\/main'/)
  assert.match(build.if, /github\.event\.pull_request\.head\.repo\.full_name == github\.repository/)
  assert.equal(build.steps[0].with.ref, 'refs/heads/main')
  assert.equal(build.steps[0].with['persist-credentials'], false)
  assert.ok(Object.values(build.permissions).every(value => value === 'read'))
  assert.equal(deploy.permissions.pages, 'write')
  assert.equal(deploy.if, "needs.build.outputs.pages == 'true'")
  assert.doesNotMatch(JSON.stringify(workflow), /ENABLE_PRIVATE_BLOG_PAGES/)
  assert.ok(build.steps.findIndex(s => s.id === 'offline') < build.steps.findIndex(s => s.id === 'access'))
  for (const step of [build.steps.find(s => s.id === 'access'), deploy.steps[0]]) {
    assert.match(step.run, /\.public == true and \.build_type == "workflow"/)
  }
  assert.match(deploy.steps[0].run, /\.visibility == "public" and \.private == false and \.default_branch == "main"/)
  assert.equal(deploy.steps[1].id, 'deployment')
  for (const step of [...build.steps, ...deploy.steps]) {
    if (step.uses) assert.match(step.uses, /^actions\/[a-z-]+@[a-f0-9]{40}$/)
  }
})

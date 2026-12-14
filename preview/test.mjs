import test from 'node:test'
import assert from 'node:assert/strict'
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
  const dir = mkdtempSync(join(tmpdir(), 'blog-preview-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}
const text = (body, extra = '', slug = 'test') => Buffer.from(`---\ntitle: "Example"\nslug: ${slug}\ndescription: "One paragraph."\n${extra}---\n${body}\n`)
function submissions(t) {
  const articles = join(temp(t), 'articles')
  for (const [source, slug, body] of [
    ['seo', 'api-costs', '[Models](/models)\n\n| Plan | Cost |\n| --- | ---: |\n| A | $1 |'],
    ['geo', 'prompt-cache', '## FAQ\n\n### Does a cache hit reuse an answer?\n\nNo.']
  ]) {
    const dir = join(articles, source)
    mkdirSync(dir, { recursive: true })
    const filename = source === 'geo' ? `1610-${slug}.md` : `${slug}.md`
    writeFileSync(join(dir, filename), text(body, '', slug))
  }
  return localArticles(articles, revision)
}
function draft(body, extra = '', image = png) {
  return {
    source: 'seo', filename: '1610-test.md', version: revision, number: 12,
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
  assert.match(page, /href="\.\.\/\.\.\/\.\.\/style.css"/)
  const geo = getText(join(output, rows[1].path, 'index.html'))
  assert.match(geo, /<h3>Does a cache hit/)
  assert.match(geo, /ZenMux AI Model Routing/)
})

test('An empty articles directory generates only an empty list and the stylesheet', async t => {
  const dir = temp(t)
  const articles = join(dir, 'articles')
  mkdirSync(join(articles, 'seo', 'unfinished'), { recursive: true })
  writeFileSync(join(articles, 'seo', 'README.md'), 'Submission instructions')
  writeFileSync(join(articles, 'seo', 'unfinished', 'notes.md'), 'Notes')
  const site = join(dir, 'site')
  const entries = await build(localArticles(articles, revision), site)
  assert.deepEqual(entries, [])
  assert.deepEqual(readdirSync(site).sort(), ['index.html', 'style.css'])
  const html = getText(join(site, 'index.html'))
  assert.match(html, /暂无稿件/)
  assert.doesNotMatch(html, /class="entry"|已合并到 main|<article/)
  const links = githubSummary(entries, repository)
  assert.match(links, /暂无稿件/)
  assert.doesNotMatch(links, /\/blob\/|PR #/)
  assert.ok(html.includes('articles/seo/&lt;slug&gt;.md'))
  assert.ok(html.includes('articles/geo/&lt;编号&gt;-&lt;slug&gt;.md'))
  assert.ok(links.includes('<编号>-<slug>.md'))
  assert.ok(links.includes('<slug>.md'))
})

test('Repeated supply numbers keep distinct files, public slugs and preview links', async t => {
  const dir = temp(t)
  const geo = join(dir, 'articles/geo')
  mkdirSync(geo, { recursive: true })
  const files = [
    ['1610-ai-gateway-rate-limit.md', 'ai-gateway-rate-limit'],
    ['1610-api-key-rate-limits.md', 'api-key-rate-limits'],
    ['2026-model-costs.md', '2026-model-costs']
  ]
  for (const [filename, slug] of files) writeFileSync(join(geo, filename), text(filename, '', slug))
  const output = join(dir, 'site')
  const rows = await build(localArticles(join(dir, 'articles'), 'local'), output)
  assert.equal(rows.length, files.length)
  for (const [filename, slug] of files) {
    const row = rows.find(item => item.filename === filename)
    assert.equal(row.path, `main/geo/${slug}/`)
    const html = getText(join(output, row.path, 'index.html'))
    assert.ok(html.includes(`https://zenmux.ai/blog/${slug}</p>`))
    assert.ok(html.includes(`<p>${filename}</p>`))
  }
})

test('A second filename for the same slug reports a conflict without overwriting the first article', async t => {
  const site = join(temp(t), 'site')
  const rows = await build([draft('First'), { ...draft('Second'), filename: '1611-test.md' }], site)
  assert.match(rows[1].error, /重复/)
  assert.match(getText(join(site, rows[0].path, 'index.html')), /First/)
  assert.match(getText(join(site, rows[1].path, 'index.html')), /1611-test\.md/)
  assert.match(githubSummary(rows, repository), /1611-test\.md.*需修改/)
})

test('An unpublished file on a workstation never appears as a merged article', async t => {
  const dir = temp(t)
  const path = join(dir, 'articles/seo')
  mkdirSync(path, { recursive: true })
  writeFileSync(join(path, 'test.md'), text('Local copy only'))
  const destination = join(dir, 'site')
  const entries = localArticles(join(dir, 'articles'), 'local')
  await build(entries, destination)
  const list = getText(join(destination, 'index.html'))
  assert.match(list, /本地稿件/)
  assert.doesNotMatch(list, /已合并到 main|暂无稿件/)
  const article = getText(join(destination, 'main/seo/test/index.html'))
  assert.match(article, /本地稿/)
  assert.match(article, /Local copy only/)
})

test('Actions links point to the pinned PR files and distinguish the main snapshot', async t => {
  const mainVersion = 'f'.repeat(40)
  const rows = await build([
    draft('Review me'), { ...draft('# Fix my title'), number: 91, source: 'geo' },
    { ...draft('Merged'), number: undefined, version: mainVersion }
  ], join(temp(t), 'preview'))
  const summary = githubSummary(rows, repository)
  assert.match(summary, /PR #12 · SEO/)
  assert.match(summary, /PR #91 · GEO.*需修改/)
  assert.ok(summary.includes(`https://github.com/${repository}/blob/${revision}/articles/seo/1610-test.md`))
  assert.ok(summary.includes(`https://github.com/${repository}/blob/${revision}/articles/geo/1610-test.md`))
  assert.ok(summary.includes(`https://github.com/${repository}/tree/${mainVersion}/articles`))
  assert.doesNotMatch(summary, /暂无稿件|Review me/)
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
  const dir = join(tempDir, 'articles/seo')
  mkdirSync(join(dir, 'assets'), { recursive: true })
  writeFileSync(join(dir, '1326-test.md'), text('![photo](assets/photo.png)'))
  writeFileSync(join(dir, 'assets/photo.png'), png)
  writeFileSync(join(dir, 'assets/unrelated.png'), png)
  const [entry] = localArticles(join(tempDir, 'articles'), revision)
  assert.throws(() => entry.read('another-article.md'), InvalidArticle)
  const out = join(tempDir, 'site')
  await build([entry], out)
  assert.deepEqual(readFileSync(join(out, 'main/seo/test/assets/photo.png')), png)
  assert.ok(!existsSync(join(out, 'main/seo/test/assets/unrelated.png')))
  symlinkSync(join(dir, 'assets/photo.png'), join(dir, 'assets/linked.png'))
  assert.throws(() => entry.read('assets/linked.png'), InvalidArticle)
  writeFileSync(join(dir, 'assets/large.png'), Buffer.alloc(5 * 1024 * 1024 + 1))
  assert.throws(() => entry.read('assets/large.png'), InvalidArticle)
})

test('One stable URL per PR, including multi-article PRs and incomplete drafts', async t => {
  const dir = temp(t)
  const [seo, geo] = submissions(t)
  const live = join(dir, 'first')
  const rows = await build([
    { ...seo, number: 71 }, { ...geo, number: 72 }, { ...seo, number: 72 },
    { ...draft('![bad](assets/a.jpg)'), number: 73 }, geo
  ], live)
  assert.equal(rows.filter(entry => entry.error).length, 1)
  assert.match(getText(join(live, 'pr/71/index.html')), /<article/)
  assert.match(getText(join(live, 'pr/72/index.html')), /href="geo\/prompt-cache\/index.html"/)
  assert.match(getText(join(live, 'pr/72/geo/prompt-cache/index.html')), /href="\.\.\/\.\.\/index.html"/)
  assert.match(getText(join(live, 'pr/73/index.html')), /图片格式/)
  assert.match(getText(join(live, 'main/geo/prompt-cache/index.html')), /main/)
  const next = join(dir, 'second')
  await build([{ ...geo, number: 72, version: 'b'.repeat(40) }, seo], next)
  assert.ok(!existsSync(join(next, 'pr/71')))
  assert.ok(!existsSync(join(next, 'pr/73')))
  assert.match(getText(join(next, 'pr/72/index.html')), /bbbbbbb/)
  assert.match(getText(join(next, 'main/seo/api-costs/index.html')), /<article/)
})

function mockRepository(overrides = {}) {
  const pr = { number: 12, head: { sha: revision, repo: { full_name: repository } }, base: { ref: 'main' } }
  const path = 'articles/seo/1610-test.md'
  const bytes = text('Hello world.')
  const file = { filename: path, status: 'added' }
  const blob = { path, size: bytes.length, type: 'blob', mode: '100644', sha: 'd'.repeat(40) }
  const treeSha = 'e'.repeat(40)
  const replies = {
    'pulls?state=open&base=main&per_page=100&page=1': [pr, { ...pr, number: 14, head: { repo: { full_name: 'other/repo' } } }],
    'pulls/12/files?per_page=100&page=1': [file, { filename: 'preview/build.mjs', status: 'modified' }],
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

test('PR previews read flat files and referenced images from the same supplier', async t => {
  const md = text('![Photo](assets/test-photo.png)')
  const files = ['articles/geo/1326-test.md', 'articles/geo/assets/test-photo.png', 'articles/geo/README.md', 'articles/geo/notes/draft.md']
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
    'pulls/12/files?per_page=100&page=2': [{ filename: 'articles/seo/1610-test.md', status: 'added' }],
    'pulls/12': { state: 'open', head: { sha: revision }, base: { ref: 'main' }, changed_files: 101 }
  }
  const rows = await pullArticles(mockRepository({ replies }), repository)
  assert.equal(rows.length, 1)
})

test('Public preview labels and noindex apply to the main list, PRs, articles and errors', async t => {
  const site = join(temp(t), 'site')
  const rows = await build([draft('Draft'), { ...draft('# Error'), filename: '1611-test.md' }, ...submissions(t)], site)
  const paths = ['index.html', 'pr/12/index.html', ...rows.map(row => row.path + 'index.html')]
  for (const path of paths) {
    const html = getText(join(site, path))
    assert.match(html, /公开预览/)
    assert.match(html, /name="robots" content="noindex,nofollow,noarchive"/)
    assert.doesNotMatch(html, /内部预览/)
  }
})

test('Public Pages requires main, ignores forks, and separates build and deployment permissions', () => {
  const workflow = parse(getText(join(root, '.github/workflows/blog-preview.yml')))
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

import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const articlePath = /^articles\/(insights|guides)\/([a-z0-9]+(?:-[a-z0-9]+)*\.md)$/
const shaPattern = /^[a-f0-9]{40}$/
const imagePath = /^assets\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.(png|jpe?g|webp)$/i

export class InvalidArticle extends Error {}

export function requireArticle(condition, message) {
  if (!condition) throw new InvalidArticle(message)
}

export function checkImagePath(path) {
  requireArticle(imagePath.test(path), '图片请使用 assets/ 下的 PNG、JPEG 或 WebP 文件，文件名只用英文、数字、点、连字符和下划线。')
}

function limit(path, filename) {
  if (path === filename) return 96 * 1024
  checkImagePath(path)
  return 5 * 1024 * 1024
}

function directory(path) {
  return lstatSync(path, { throwIfNoEntry: false })?.isDirectory()
}

export function localArticles(folder, version) {
  const list = []
  if (!directory(folder)) return list
  for (const source of ['insights', 'guides']) {
    const group = join(folder, source)
    if (!directory(group)) continue
    for (const entry of readdirSync(group, { withFileTypes: true })) {
      const filename = entry.name
      if (!entry.isFile() || !articlePath.test(`articles/${source}/${filename}`)) continue
      list.push({ source, filename, version, read(path) {
        const maxSize = limit(path, filename)
        if (path !== filename) requireArticle(directory(join(group, 'assets')), '未找到 assets 图片目录。')
        const target = join(group, path)
        const stat = lstatSync(target, { throwIfNoEntry: false })
        requireArticle(stat?.isFile() && stat.size > 0 && stat.size <= maxSize, `请核对 ${path} 的路径、类型和文件大小。`)
        return readFileSync(target)
      } })
    }
  }
  return list
}

// Only the protected default branch supplies the generator. PR files are read as data by object ID.
export function githubReader(repository, token) {
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repository) || !token) throw new Error('Missing repository context')
  return async path => {
    const suffix = path ? '/' + path : ''
    const response = await fetch(`https://api.github.com/repos/${repository}${suffix}`, {
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(30000), redirect: 'error'
    })
    if (!response.ok) throw new Error(`GitHub API returned HTTP ${response.status}`)
    return response.json()
  }
}

async function pages(get, path) {
  const result = []
  const joiner = path.includes('?') ? '&' : '?'
  for (let page = 1; ; page++) {
    const items = await get(`${path}${joiner}per_page=100&page=${page}`)
    if (!Array.isArray(items)) throw new Error('Incomplete GitHub response')
    result.push(...items)
    if (items.length < 100) return result
  }
}

export async function pullArticles(get, repository) {
  const list = []
  const pulls = await pages(get, 'pulls?state=open&base=main')
  for (const pr of pulls) {
    if (pr.head?.repo?.full_name !== repository || pr.base?.ref !== 'main') continue
    const number = pr.number
    const version = pr.head.sha
    if (!Number.isSafeInteger(number) || number < 1 || !shaPattern.test(version)) throw new Error('Invalid PR reference')
    const files = await pages(get, `pulls/${number}/files`)
    const names = files.filter(file => file.status !== 'removed' && articlePath.test(file.filename))
    if (!names.length) continue
    const detail = await get(`pulls/${number}`)
    if (detail.state !== 'open' || detail.head?.sha !== version || detail.base?.ref !== 'main') continue
    if (detail.changed_files !== files.length) throw new Error(`Incomplete file list for PR #${number}`)
    const commit = await get(`git/commits/${version}`)
    if (!shaPattern.test(commit.tree?.sha)) throw new Error('Missing PR tree')
    const tree = await get(`git/trees/${commit.tree.sha}?recursive=1`)
    if (tree.truncated || !Array.isArray(tree.tree)) throw new Error(`Incomplete tree for PR #${number}`)
    const blobs = new Map(tree.tree.map(entry => [entry.path, entry]))
    for (const file of names) {
      const [, source, filename] = file.filename.match(articlePath)
      list.push({ source, filename, version, number, async read(path) {
        const maxSize = limit(path, filename)
        const blob = blobs.get(`articles/${source}/${path}`)
        requireArticle(blob?.type === 'blob' && blob.mode === '100644' && shaPattern.test(blob.sha), `未找到普通文件 ${path}。`)
        requireArticle(blob.size > 0 && blob.size <= maxSize, `请检查文件大小 ${path}。`)
        const data = await get(`git/blobs/${blob.sha}`)
        if (data.sha !== blob.sha || data.encoding !== 'base64') throw new Error('Unexpected GitHub blob')
        const bytes = Buffer.from(data.content, 'base64')
        if (bytes.length !== blob.size) throw new Error('Incomplete GitHub blob')
        return bytes
      } })
    }
  }
  return list
}

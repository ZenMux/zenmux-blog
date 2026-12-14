import MarkdownIt from 'markdown-it'
import { parseDocument } from 'yaml'
import { InvalidArticle, checkImagePath, requireArticle } from './source.mjs'

const markdown = new MarkdownIt({ html: false, linkify: false })
const inspectHtml = new MarkdownIt({ html: true, linkify: false })
const lengths = new Map([['title', 2048], ['slug', 2048], ['description', 4096], ['category', 128], ['cover', 512]])
const titlePattern = /^[A-Za-z0-9\s.,!?;:()'"&/+%$#@[\]_~—–’‘“”-]+$/
export const escape = markdown.utils.escapeHtml

function frontMatter(bytes, filename) {
  let raw
  try {
    raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/\r\n?/g, '\n')
  } catch {
    throw new InvalidArticle('请将 Markdown 文件保存为 UTF-8。')
  }
  const match = raw.match(/^---\n([\s\S]+?)\n---\n([\s\S]*)$/)
  requireArticle(match, '请用单独的两行 --- 包住文件开头的 YAML 元数据。')
  const body = match[2].trim()
  requireArticle(body && Buffer.byteLength(body) <= 65535, '正文不能为空，且不能超过 65,535 个 UTF-8 字节。')
  let metadata
  try {
    const doc = parseDocument(match[1], { uniqueKeys: true, strict: true })
    if (doc.errors.length || doc.warnings.length) throw new Error()
    metadata = doc.toJS({ maxAliasCount: 0, mapAsMap: true })
  } catch {
    throw new InvalidArticle('请检查 YAML 格式、引号和重复字段。')
  }
  requireArticle(metadata instanceof Map, '元数据应为字段和值。')
  const fields = {}
  for (const [key, value] of metadata) {
    requireArticle(lengths.has(key), '只支持 title、slug、description、category 和 cover。')
    requireArticle(typeof value === 'string' && value.trim() && value.trim().length <= lengths.get(key), `请检查 ${key} 的内容和长度。`)
    fields[key] = value.trim()
  }
  const stem = filename.slice(0, -3)
  requireArticle(fields.slug === stem || fields.slug === stem.replace(/^\d+-/, ''), '文件名应为 <编号>-<slug>.md 或 <slug>.md，请核对 slug。')
  requireArticle(fields.title && titlePattern.test(fields.title) && !fields.title.includes('\n'), '请填写单行英文标题，仅使用普通标点。')
  requireArticle(fields.description, '请填写 description 摘要。')
  return { ...fields, body }
}

function imageType(bytes) {
  if (bytes.length >= 33 && bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a' &&
      bytes.toString('latin1', 12, 16) === 'IHDR') return 'png'
  if (bytes.length >= 12 && bytes.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpg'
  if (bytes.length >= 20 && bytes.toString('latin1', 0, 4) === 'RIFF' &&
      bytes.toString('latin1', 8, 12) === 'WEBP' && ['VP8 ', 'VP8L', 'VP8X'].includes(bytes.toString('latin1', 12, 16))) return 'webp'
  return ''
}

function externalLink(href) {
  if (href.startsWith('#')) return href
  if (/^\/(?![\/\\])/.test(href)) return `https://zenmux.ai${href}`
  requireArticle(/^https:\/\//i.test(href) && URL.canParse(href), '引用请写完整的 HTTPS 地址，站内链接请使用 / 开头的路径。')
  return href
}

function visit(tokens, handle) {
  for (const token of tokens) {
    handle(token)
    if (token.children) visit(token.children, handle)
  }
}

export async function readArticle(entry) {
  const fields = frontMatter(await entry.read(entry.filename), entry.filename)
  visit(inspectHtml.parse(fields.body, {}), token => {
    requireArticle(!token.type.startsWith('html_'), '请删除原始 HTML。展示 HTML 示例时请使用围栏代码块。')
  })
  const paths = new Set()
  const addImage = path => {
    requireArticle(path?.startsWith('assets/'), '封面和正文图片必须来自当前投稿目录的 assets/。')
    checkImagePath(path)
    paths.add(path)
    requireArticle(paths.size <= 8, '每篇含封面最多使用 8 张图片。')
  }
  if (fields.cover) addImage(fields.cover)
  const tokens = markdown.parse(fields.body, {})
  visit(tokens, token => {
    requireArticle(token.tag !== 'h1', '页面使用 title 生成 H1，正文章节请从 ## 开始。')
    if (token.type === 'image') addImage(token.attrGet('src'))
    if (token.type === 'link_open') {
      token.attrSet('href', externalLink(token.attrGet('href')))
      token.attrSet('rel', 'noreferrer noopener nofollow')
    }
    if (token.tag === 'th' || token.tag === 'td') {
      const align = token.attrGet('style')?.match(/^text-align:(left|center|right)$/)
      if (align) token.attrs = [['class', align[1]]]
    }
  })
  const images = new Map()
  let total = 0
  for (const path of paths) {
    const bytes = await entry.read(path)
    total += bytes.length
    requireArticle(total <= 20 * 1024 * 1024, '封面与正文图片合计不得超过 20 MiB。')
    const extension = path.split('.').at(-1).toLowerCase().replace('jpeg', 'jpg')
    requireArticle(imageType(bytes) === extension, `图片格式与扩展名不符，请核对 ${path}。`)
    images.set(path, bytes)
  }
  const html = markdown.renderer.render(tokens, markdown.options, {})
  const minutes = Math.max(1, Math.ceil(fields.body.split(/\s+/).length / 200))
  return { ...fields, html, images, minutes }
}

markdown.renderer.rules.table_open = () => '<div class="table-scroll" tabindex="0" role="region" aria-label="Scrollable table"><table>\n'
markdown.renderer.rules.table_close = () => '</table></div>\n'

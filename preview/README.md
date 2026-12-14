# 维护者如何启用原稿预览

**默认提供 GitHub Markdown 链接与离线排版预览。** 私有仓库的 Pages 仍可能公开。要使用私有 Pages 预览未发布文章，需要组织使用 GitHub Enterprise Cloud，并且这个私有项目仓库的 Pages 允许选择 Private。无法确认时保持默认配置。

## 首次启用

1. 本仓库为 [ZenMux/zenmux-blog](https://github.com/ZenMux/zenmux-blog)，预览工作流要求默认分支为 `main`。只读取主分支和同仓 PR 中直接放在 `articles/seo/` 或 `articles/geo/` 下的 `<编号>-<slug>.md`、`<slug>.md` 及其引用的同级 `assets/` 图片。编号可重复，预览地址使用元数据中的 slug。没有稿件时，首页显示投稿路径。预览不依赖 Portal 或翻译服务。
2. 保护 `main`，仅允许内部维护者合并。限制供应商只能在同仓分支提交分配目录下的稿件与图片。通过组织规则保护 `.github/`、`preview/` 及仓库设置，避免外部供稿人修改或运行自定义工作流。若组织不支持相应路径限制，先由维护者核实协作权限及平台规则。仓库不得存放业务凭据。
3. 在 [Settings → Pages](https://github.com/ZenMux/zenmux-blog/settings/pages) 中选 **GitHub Actions** 作为发布源，确认 **Visibility → Private**。在 **Settings → Environments → github-pages** 限制仅 `main` 可部署。若没有 Private 选项，保留 GitHub 原稿链接和离线包，不要用公开域名发布初稿。
4. 在 **Settings → Secrets and variables → Actions → Variables** 添加仓库变量 `ENABLE_PRIVATE_BLOG_PAGES`，值为 `true`。在 **Actions → Blog preview → Run workflow** 选择 `main` 运行一次。不要配置个人访问令牌。
5. 在测试分支将 [SEO 示例](../README.md#seo) 或 [GEO 示例](../README.md#geo) 复制到对应投稿目录后提 PR。验证仓库成员能打开 Summary 中的地址，无权账号和未登录浏览器不能读到正文或图片。验证完关闭测试 PR，避免将示例合入正式供稿。私有站点由 GitHub 分配域名，可收藏部署结果中的首页地址。

## 地址与刷新

| 入口 | 内容 |
| --- | --- |
| `<站点地址>/` | 正在修改的投稿和已合并原稿 |
| `<站点地址>/pr/42/` | 单篇直接显示文章，多篇显示本次投稿目录。重复提交保留这个入口 |
| `<站点地址>/main/geo/what-is-prompt-caching/` | 主分支的英文原稿，实际发布情况以 Admin 为准 |

[工作流](../.github/workflows/blog-preview.yml) 在 PR 创建、追加提交、重新打开、编辑及关闭时运行。合并到 `main` 或手动运行也会更新站点。每轮从受保护的 `main` 加载生成器、依赖锁和已合并原稿，再按提交号读取以 `main` 为目标的开放同仓 PR。每个 PR 只展示变更列表中新增或修改的稿件，忽略 `README.md` 和子目录中的 Markdown。请通过同一 PR 完成所有修订，外部 fork 不生成预览。

每轮重建完整站点，串行部署。PR 关闭后在下一次成功部署时移除预览，合并后从 `main` 目录查看。每次运行另提供一个保留一天的离线包，已下载的副本无法收回。只有新部署成功才会替换旧站。若稿件仍显示旧版，对照短提交号和工作流日志，在 `main` 上手动重跑。

## 异常与停用

- 只有显式开启变量且 Pages 返回布尔值 `public=false` 和 `build_type=workflow` 时才部署，否则保留原稿链接和离线包。部署前再次检查仓库与站点，复核失败会阻止部署。工作流不自动修改站点可见性。
- 打包时只接受 Markdown 与文中实际引用的本地配图。单篇格式错误时，保留对应入口并显示原因。预览不替代合并前的人审和 Portal 的正式导入校验。超过 850 MiB 或 GitHub 数据读取不完整时停止部署，先检查图片体积、历史稿规模及 API 错误。
- 若需要停用在线预览，先关闭变量并停止待执行的部署，再到 Pages 设置中取消发布，验证旧地址已不可访问。关闭变量本身不会移除已发布页面。不得把包含未发布内容的仓库或站点切换为公开。

## 本地验证

使用 Node.js 22 的最新补丁版本。在可信的仓库根目录执行以下命令，无需启动服务。

```bash
cd preview
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run preview
```

用浏览器打开仓库内的 `preview/site/index.html`。没有稿件时，页面显示「暂无稿件」。在 `articles/` 下添加、修改或移除稿件后，在 `preview/` 下重新运行 `npm run preview` 并刷新页面即可。`preview/site/` 由构建生成，已被 Git 忽略，重新构建会替换其中的文件。

[GitHub Pages 可见性](https://docs.github.com/en/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site) · [私有站点权限](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/about-privately-published-github-pages-sites) · [自定义发布工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

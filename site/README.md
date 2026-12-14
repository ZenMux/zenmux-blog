# ZenMux Blog site

The [blog](https://zenmux.github.io/zenmux-blog/) is a static site built with Node.js, MarkdownIt, and YAML. See [Writing for ZenMux Blog](../CONTRIBUTING.md) for article examples and image requirements.

## Local setup

Use Node.js 22. From the repository root, run the following commands.

```bash
cd site
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run generate
```

Open `site/dist/index.html` in a browser. Run `npm run generate` again from `site/` after editing. Each run replaces the generated files in `dist/`.

## Publishing

The [publishing workflow](../.github/workflows/publish.yml) builds from `main` and deploys to GitHub Pages. In [Pages settings](https://github.com/ZenMux/zenmux-blog/settings/pages), set the source to **GitHub Actions**. Protect `main`, workflow files, and the site generator. Restrict the `github-pages` environment to `main`.

| Path | Contents |
| --- | --- |
| `/` | All valid articles on `main` |
| `/articles/<slug>/` | One article, independent of its folder and file number |
| `/pr/<number>/` | Articles changed in an open pull request from this repository |

The workflow reads Markdown and referenced images from same-repository pull requests targeting `main`. Forks are excluded. All generated pages are public. The homepage omits open pull requests. Closing one removes its pages on the next successful deployment. The site asks search engines to skip indexing through a robots meta tag.

To refresh the site, open [Publish ZenMux Blog](https://github.com/ZenMux/zenmux-blog/actions/workflows/publish.yml) and run the workflow on `main`. Check the summary for file errors, links to each collection, and a downloadable archive that expires after one day. Extract the archive and open `index.html` or `pr/<number>/index.html`.

Deployment requires a public repository with `main` as the default branch and public Pages configured for GitHub Actions. If the build fails or deployment is skipped, the last successful site remains available. Check the run logs for incomplete repository data, an archive over 850 MiB, or Pages settings. To take down the site, disable the workflow, cancel outstanding deployments, and unpublish it in Pages settings.

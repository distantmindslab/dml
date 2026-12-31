# Distant Minds Lab

Static copy of https://supervoid-code.fope-arcano.chatgpt.site/.
The original HTML, CSS, JavaScript, fonts, images, and video are preserved.
Internal paths and social metadata point to this repository's GitHub Pages address.
The Videogames page links to the ALMOST-C race guide and the external
SUPERVILLAINED site. Relativity Render and Antistasis have dedicated pages.

Public site: https://distantmindslab.github.io/dml/

## Local development

No package installation or build is required. With the checkout at `/workspace/dml`:

```sh
python3 -m http.server 3000 --bind 0.0.0.0 --directory /workspace
```

Visit `/dml/` on the local server. Serving the parent directory preserves the
same `/dml/` base path used by GitHub Pages. The pages are `/dml/`,
`/dml/videogames/`, `/dml/almost-c/`, `/dml/relativity-render/`,
`/dml/antistasis/`, `/dml/distant-stories/`,
`/dml/mag/`, and `/dml/ethos/`.

## Deployment

Pushes to `main` run `.github/workflows/pages.yml`. The workflow uploads only
the public website files and deploys them to GitHub Pages. In repository
Settings → Pages, the build source is **GitHub Actions**.

## Smoke checks

With Playwright and Chromium available and the local server running:

```sh
node tests/smoke.cjs
```

Use `SITE_URL` to test another deployment and `CHROMIUM_PATH` to select a
Chromium binary. The default executable is `/usr/bin/chromium`.

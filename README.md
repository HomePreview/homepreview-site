# HomePreview website

Static landing page for HomePreview, in English (site root) and German (`de/`).

## Pages

| Page | English | German |
|---|---|---|
| Home | `index.html` | `de/index.html` |
| Press | `press.html` | `de/presse.html` |
| Imprint | `imprint.html` | `de/impressum.html` |
| Terms | `terms.html` | `de/nutzungsbedingungen.html` |
| Privacy | `privacy.html` | `de/datenschutz.html` |

`404.html` is shown by GitHub Pages for unknown addresses. The press kit download is `press/homepreview-press-kit.zip`.

The site is plain HTML, CSS and a small script for the mobile menu. It uses no cookies, analytics or third-party requests; the Afacad font is served from `assets/fonts/`. All links are relative, so it works both under the project path `https://homepreview.github.io/homepreview-site/` and on a custom domain at the root.

## GitHub Pages

The site is served directly from the repository root on the `main` branch:

1. Open the repository on GitHub and go to **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Choose branch **main** and folder **/ (root)**, then click **Save**.
4. After the build finishes, the site is at `https://homepreview.github.io/homepreview-site/`.

On GitHub's free plan, Pages only works for public repositories. This repository is public.

For a custom domain, add it under **Settings → Pages → Custom domain** (this creates a `CNAME` file) and point the domain's DNS to GitHub Pages.

## Local preview

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000/`. To test the project subpath, serve the parent folder and open `http://localhost:8000/homepreview-site/`.

# Personal Website

Plain HTML + CSS, no build step. Open `index.html` in a browser to view it.

## Customize
- **Your photo:** save it as `images/me.jpg` (square crops look best).
- **Project images:** put them in `images/projects/` using the file names in `index.html`, or change the `src` paths.
- **LinkedIn:** search `YOUR-PROFILE` in `index.html` and replace all 3 with your profile URL.
- **Add a project:** copy one `<article class="card">` block in `index.html` and edit it.
- **Colors:** change `--accent` at the top of `style.css`.

## Publish for free (GitHub Pages)
Push this repo to GitHub → Settings → Pages → deploy from the `main` branch, root folder.

## Project pages
Each project has its own page in `projects/` (e.g. `projects/warsouls.html`).
- Edit the Overview / What I Built / Challenges / Gallery / Links sections; delete any you don't need.
- Gallery images go in `images/projects/<project-name>/` as `1.png`, `2.png`, `3.png`.
- **New project:** copy an existing page in `projects/`, rename it, edit it, then add a matching
  `<a class="card" href="projects/your-page.html">` card in `index.html`.

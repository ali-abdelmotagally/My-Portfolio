Welcome to my portfolio :)

## Make a change

```
npm install      (first time only)
npm run dev      (updates output.css every time you save)
```

Run `npm run build` to update `output.css` once. It prints warnings about `scroll-button` and `scroll-marker`. These are the carousel's arrows and dots, which Tailwind doesn't recognize yet, and they still work.

Don't edit `output.css` by hand. Tailwind rewrites it on every build.

## Where things are

| To change | Open |
| --- | --- |
| Text on the home page | `index.html` |
| The list of all projects | `projects.html` |
| Colors, fonts, page width | `src/styles/theme.css` |
| Page defaults, section headings, fade-ins | `src/styles/base.css` |
| Top menu | `src/styles/nav.css` |
| Buttons and icons | `src/styles/buttons.css` |
| Hero, About, Skills, Projects, Contact | the file with that name in `src/styles` |
| Clicks, tabs, filters, scrolling | `script.js` |

The menu and the Contact card are in both HTML pages, so change them in both.

## Add a project

1. Put a `.webp` image in `assets`.
2. In `projects.html`, copy one `<article class="project">` and change its content.
3. Set its `project-category`. The filter buttons and their counts update on their own.

## Add a skill

Add an `<li>` to the right list in `index.html`. The skill count updates on its own.

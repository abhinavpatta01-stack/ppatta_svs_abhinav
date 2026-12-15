# Abhinav Patta | Portfolio

A minimal portfolio with a Grainient (Dusk) hero, meteors, day and night modes, and five pages: Home, Work, About, Journey and Contact. It is plain HTML, CSS and JavaScript. There is nothing to install or build.

## Open it

Double-click `index.html`. It works straight from your computer.
For a local server instead, run `npx serve` in this folder.

## Files

```
index.html        All the page content (text, projects, links)
css/style.css     Colours (day and night), layout, animations
js/grainient.js   The Grainient WebGL background (React Bits port)
js/main.js        Theme toggle, page switching, transitions, interactions
assets/photo.jpg  Your portrait
```

## Common edits

- **Change text, projects or links:** edit `index.html`. Each project is a `<div class="row rv" data-c="...">` block in the Work page.
- **Add a project filter category:** set `data-c` on the project (for example `data-c="web ai"`) and add a button in the `#fc` list.
- **Change colours:** edit the variables at the top of `css/style.css` (`--acc` is the accent colour; the dark theme is the second block).
- **Change the hero background:** edit the `Grainient(...)` call near the top of `js/main.js`. The Dusk palette and settings are there.
- **Change the photo:** replace `assets/photo.jpg` with a square image.
- **Change the rotating words:** edit the `rw` array in `js/main.js`.

## Put it online

Upload the whole folder to GitHub Pages, Vercel or Netlify. `index.html` is the entry point.

## Keyboard

Press 1 to 5 to switch pages. Press Esc to close the contact menu.

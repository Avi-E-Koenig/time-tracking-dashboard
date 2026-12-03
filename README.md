# Frontend Mentor - Time tracking dashboard solution

This is a solution to the [Time tracking dashboard challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/time-tracking-dashboard-UIQ7167Jw). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [Running it locally](#running-it-locally)
  - [What I learned](#what-i-learned)
  - [What tripped me up](#what-tripped-me-up)
  - [Known trade-offs](#known-trade-offs)
  - [Continued development](#continued-development)
  - [AI Collaboration](#ai-collaboration)
- [Author](#author)

## Overview

A dashboard of hours spent on six activities. The cards are built from `data.json`, and Daily, Weekly and Monthly buttons switch every card between timeframes.

### The challenge

Users should be able to:

- View the optimal layout for the site depending on their device's screen size
- See hover states for all interactive elements on the page
- Switch between viewing Daily, Weekly, and Monthly stats

### Screenshot

![Time tracking dashboard at desktop width, weekly view](./screenshot.jpg)

### Links

- Solution URL: [Time tracking dashboard on Frontend Mentor](https://www.frontendmentor.io/solutions/time-tracking-dashboard-with-sass-typescript-and-css-view-switching-JkTdFapDTn)
- Repository URL: [github.com/Avi-E-Koenig/time-tracking-dashboard](https://github.com/Avi-E-Koenig/time-tracking-dashboard)
- Live Site URL: [avi-e-koenig.github.io/time-tracking-dashboard](https://avi-e-koenig.github.io/time-tracking-dashboard/)

## My process

Colours, type, spacing and the tablet layout come from the Figma file. Weekly is the default view, as in the designs.

### Built with

- Semantic HTML5 markup and a `<template>` for the cards
- Sass (modules and tokens)
- TypeScript in strict mode, compiled to one ES module, with no framework
- `fetch` with `async`/`await`
- CSS Grid, Flexbox and container query units
- Mobile-first layout with `em` breakpoints
- GitHub Actions to build and deploy to GitHub Pages

### Running it locally

The compiled CSS and JS are not committed, so build them first. The page fetches `data.json` and loads an ES module, and browsers block both on `file://`, so it needs a local server:

```bash
npm ci
npm run build
npm run serve
```

`npm run build` compiles `scss/main.scss` to `css/main.css` and `src/main.ts` to `js/main.js`, the two files `index.html` loads. `tsconfig.json` targets ES2022 (with the ES2022 and DOM libraries), in strict mode, and the npm scripts repeat the target so the build command shows it. `npm run watch:css` and `npm run watch:js` rebuild on change.

### What I learned

**CSS can do the switching.** Each card gets one stats block per timeframe when it's built. After that, the buttons only change one attribute, and CSS shows the matching block:

```ts
function selectTimeframe(timeframe: Timeframe): void {
  dashboard.dataset.timeframe = timeframe;
  for (const button of timeframeButtons) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.timeframe === timeframe),
    );
  }
}
```

```scss
@each $timeframe in daily, weekly, monthly {
  .dashboard[data-timeframe="#{$timeframe}"] &[data-timeframe="#{$timeframe}"] {
    display: flex;
  }
}
```

Nothing is re-rendered, and the fetched data never has to be kept in a variable outside the `fetch`.

**A fade with no script.** Beyond the design, the figures fade in after a switch (0.25s). A CSS animation restarts each time `display: none` is lifted, so the stats block only needs `animation: fade-in`. It is inside `prefers-reduced-motion: no-preference`, so it is skipped for people who turn motion off.

**Toggle buttons, not tabs.** The three buttons filter one shared grid rather than switching between panels, so they are buttons with `aria-pressed` in a labelled group. The pressed one is white. A visually hidden `role="status"` paragraph then announces the change ("Showing daily hours, compared with yesterday"), because the figures change silently otherwise.

**The data drives the classes.** "Self Care" becomes `self-care`, which picks both the card colour and `icon-self-care.svg` from one Sass map.

**The data needed a singular.** Daily values include 1, so the script writes "1hr" and "Yesterday - 1hr"; everything else, 0 included, uses "hrs".

**A failed fetch says so.** If `data.json` doesn't load, an alert paragraph that is already in the HTML is shown instead of an empty grid.

### What tripped me up

- **`cqi` measures the content box.** I capped the hours at `25cqi`, expecting 56px, and got about 48px: the units measure the card's width inside its padding (191px at 1440px), not the 255px card. Comparing a screenshot with the Figma render caught it, and `30cqi` reaches the 56px cap.
- **The 768px design doesn't fit the data.** "103hrs" at the design's 56px is wider than a tablet card, which is why the hours are capped by the card's width.
- **200% text on phones.** The profile and the three timeframe buttons overflowed a 320px screen, and "Exercise" broke as "Exercis / e". The buttons now stack, the name moves under the avatar, and titles use `hyphens: auto`.
- **A deploy that failed with nothing wrong.** The Pages deploy twice reported no artifact right after a successful upload. A fresh workflow run, not a re-run, went through.

### Known trade-offs

- The ••• buttons have hover and focus states, as the design asks, but there is no menu behind them yet. Each one is named for its card ("Work options").
- The cards have the design's hover colour even though they aren't links.
- Two text colours from the design are below the 4.5:1 contrast minimum: the unselected timeframes (3.84:1 on the card) and "Report for" (3.46:1 on purple). I kept them.
- In the 768px design the hours are 56px, which leaves no room for "103hrs" in the monthly view. The size is capped by the card's width (`min(3.5rem, 30cqi)`), so it is 56px at desktop and smaller on tablets.
- With 200% text on narrow phones, the timeframe buttons stack and the name moves below the avatar.

### Continued development

- Give the ••• buttons a real menu, or remove them.
- Test the switch with a real screen reader (NVDA and VoiceOver), not only in scripted checks.

### AI Collaboration

I used [Claude Code](https://claude.com/claude-code) as a pair programmer:

- I chose Sass and TypeScript, toggle buttons over tabs, real ••• buttons, the Figma card hover and the "1hr" singular. Claude read the values from the Figma file and drafted the markup, Sass, TypeScript, workflow and this README.
- Scripted checks covered switching by keyboard, the "1hr" labels, the monthly figures at tablet width and a failed fetch. A sweep in Chromium, WebKit and Firefox from 320px to 1920px, with page zoom, landscape phones and 200% text, caught the profile and timeframe row overflowing phones at 200% text.

## Author

- Frontend Mentor - [@Avi-E-Koenig](https://www.frontendmentor.io/profile/Avi-E-Koenig)
- GitHub - [@Avi-E-Koenig](https://github.com/Avi-E-Koenig)

# Maryna Coazt Development Project

The official website and portfolio for the **Maryna Coazt Development Project (MCDP)**. The site presents the project, its people, history, community links, development work, and visitor-facing preferences.

**Live website:** https://maryna-coazt-development-project.github.io/Maryna-Coazt-Portfolio/

## Website features

- **Homepage and project showcase** — introduces the project and highlights MCIP, MCWO, and MCDA through branded development cards.
- **People and community profiles** — presents profile imagery, identity details, and community information.
- **Development page** — provides the project development overview and GitHub-related resources.
- **History page** — organizes the project's documented history into chapters.
- **Discord and community access** — provides routes to the project's community spaces.
- **Appearance settings** — offers selectable visual palettes and a shared preference system so appearance choices can be saved, restored, and applied across supported pages.
- **Responsive navigation** — adapts navigation controls for different viewport sizes and device layouts.
- **Localization** — includes translated page content and automated checks for supported localized rendering.
- **Standalone Coazt Defenze game** — served from the public assets directory.

## Recent development highlights

Recent work has focused on improving the site's visual consistency, usability, and reliability:

### Design and presentation
- Refined the MCIP, MCWO, and MCDA development cards and carried their visual identity into the homepage showcase.
- Improved project and GitHub branding, including logo placement and consistent presentation across relevant pages.
- Reordered homepage content to give project information priority over people content.
- Refined profile-card presentation and flag-inspired card treatments.
- Corrected logo and emblem behavior so text reveal effects do not unintentionally expand or alter the emblem/background.

### Navigation and responsive behavior
- Reviewed the horizontal navigation and hamburger-menu behavior across screen sizes and device orientations.
- Adjusted navigation presentation to better support compact/mobile layouts and wider desktop-style layouts.

### Appearance preferences
- Built the shared background and appearance system.
- Added the Settings interface and selectable appearance palettes.
- Implemented preference persistence and restoration.
- Integrated appearance preferences across supported pages while preserving official project branding.
- Added verification for palette rendering and cross-page preference behavior.

### Quality assurance and maintenance
- Added automated checks for appearance integration and service-worker behavior to the CI workflow.
- Updated localized homepage and history checks to match the current rendered content.
- Improved CSS delimiter verification.
- Updated profile assets and synchronized current identity details across relevant site metadata.

These highlights summarize the recent development work; the repository history remains the source of truth for individual changes.

## Technology

- **Astro** — static site generation
- **TypeScript** — interactive modules
- **CSS** — shared styling, visual systems, and responsive layouts
- **JavaScript** — client-side interactions and standalone features
- **GitHub Actions** — automated checks, build, and deployment
- **GitHub Pages** — website hosting

## Repository structure

```text
.github/
  workflows/
    astro-build.yml
    link-checker.yml
  dependabot.yml
public/
  assets/
    profiles/
  coazt-defenze.html
  coazt-defenze.css
  coazt-defenze.js
  responsive.css
  script.js
  style.css
src/
  layouts/
    SiteLayout.astro
  pages/
    index.astro
    about.html.astro
    discord.html.astro
    github.html.astro
    history.html.astro
    settings.html.astro
  scripts/
    navigation.ts
  env.d.ts
astro.config.mjs
package.json
tsconfig.json
```

## Local development

Install dependencies and start the Astro development server:

```bash
npm install
npm run dev
```

Create and preview a production build:

```bash
npm run build
npm run preview
```

## Deployment

Pushes to the `main` branch trigger the GitHub Actions workflow in `.github/workflows/astro-build.yml`. The workflow builds the site and deploys the generated `dist/` directory to GitHub Pages.

## Static project content

Files in `public/` are copied directly into the generated site. This includes shared styles and scripts, profile images, responsive styling, and the standalone Coazt Defenze game.

## Repository

https://github.com/Maryna-Coazt-Development-Project/Maryna-Coazt-Portfolio

© Maryna Coazt Development Project.

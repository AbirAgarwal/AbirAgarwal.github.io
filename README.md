# ABIR.OS

Personal developer portfolio of **Abir Agarwal**: software developer, AI/ML enthusiast, and founder of TantraYantra.

**Live site:** https://abiragarwal.github.io/

ABIR.OS is a personal website. It is not a company, a registered business, or a TantraYantra product. TantraYantra is a separate studio with its own site at https://tantrayantra.vercel.app/.

## What the site contains

- **Hero and about:** who I am, what I work on, and how to reach me.
- **Work:** featured projects, including DrishtiX, a free, open-source Windows photo library with on-device face recognition, and NOVA, a personal AI operating companion.
- **Credentials:** online courses and certifications, listed with issuer and date. Credential IDs are shown only where they were provided.
- **GitHub:** the most recently updated public repositories, loaded from the GitHub API. If the API cannot be reached, a saved list is shown.
- **Contact:** a form that checks your input and then opens your own email application with the message ready to send. Nothing is stored or sent by the site itself.
- **Privacy policy:** [privacy.html](privacy.html), which describes exactly what the site does and does not do.

## Technology

- Plain HTML, CSS and JavaScript. There is no build step, no framework and no npm dependency.
- Fonts are self-hosted from `assets/fonts/` under the SIL Open Font License. The licence texts are included in that folder.
- No analytics, advertising, cookies, or third-party scripts.

## Repository structure

| Path | Purpose |
|---|---|
| `index.html` | All page content, metadata and structured data (JSON-LD) |
| `privacy.html` | Privacy policy |
| `styles.css` | Design system and responsive layout |
| `script.js` | Intro animation, scroll reveals, navigation, contact form, GitHub repository list |
| `assets/fonts/` | Self-hosted Syne, Geist, Geist Mono, Fraunces and Anton fonts, with licences |
| `assets/img/` | Favicon, Apple touch icon, social-share image and the DrishtiX splash image |
| `site.webmanifest` | Web app manifest |
| `robots.txt`, `sitemap.xml` | Search engine crawling and indexing |

## Preview locally

The site is static, so any static server will do. For example:

```
npx serve .
```

Then open the address it prints.

## Deployment

GitHub Pages serves the `main` branch at https://abiragarwal.github.io/. Changes take effect after they are merged into `main` and the Pages build finishes.

## Privacy and data

- The contact form does not transmit messages to any server. It opens your email application with the text filled in.
- The site uses `sessionStorage` (cleared when the tab closes) for two things: a flag so the intro animation plays once per visit, and a 30-minute cache of the GitHub repository list.
- The repository list is requested from the public GitHub API (`api.github.com`). GitHub receives standard request information when that happens.

Full details are in [privacy.html](privacy.html).

## Licence and reuse

The text, design, photographs and original graphics on this site are © 2026 Abir Agarwal. Please ask before reproducing the design or material from the site. Software linked from the site, including DrishtiX, is licensed under the terms in its own repository. The fonts are licensed under the SIL Open Font License.

## Contact

Email: abiragarwal1501@gmail.com

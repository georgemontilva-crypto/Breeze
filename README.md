# Breeze — Botanical Tablets

Brand site for Breeze Botanical Tablets (10 count · 150mg per tablet · five flavors).

- `/` redirects to `/botanical`.
- `/botanical` — Home, About Us, Product (3D viewer), Lab Reports, Contact.
- Lab reports: one certificate of analysis per flavor (`public/coa`), with viewer and PDF download.
- 21+ age gate on first visit.
- The 7-OH line and its `/7oh` addresses were removed from the site; those URLs now show the 404 page.

The 3D bottle is procedural (Three.js) and wraps the label artwork (`public/labels`).
The logo (`public/logo.svg`) is the vector extracted from the label files.

## Stack
React 18 + Vite + TypeScript, Three.js, GSAP ScrollTrigger + Lenis. Express serves `dist/` and `/api/contact`.

## Run
```bash
npm install
npm run dev          # http://localhost:5173 (contact API needs `npm start` in another terminal)
npm run build
npm start            # serves dist on $PORT (default 3000)
```

## Environment variables (contact form, via Resend)
| Var | Example |
|---|---|
| `RESEND_API_KEY` | `re_xxx` |
| `CONTACT_TO` | `info@yourdomain.com` (comma separated allowed) |
| `CONTACT_FROM` | `Breeze <web@yourdomain.com>` (verified domain in Resend) |

Without them the form shows a friendly "not configured yet" error; everything else works.

## Railway
Build: `npm run build` · Start: `npm start`. No database needed.

# Centriz website

The Centriz Corporate Services website and its admin dashboard, built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS 4** and **MongoDB**.

Everything visitors see — pages, sections, menus, blog posts, contact details, colours and fonts — is edited from the dashboard at `/admin`. No code changes are needed for day-to-day content work.

---

## Quick start

You need **Node.js 20.19 or newer** and a **MongoDB** database (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster or a local `mongod`).

```bash
# 1. Install
npm install

# 2. Configure
cp .env.example .env.local
#    then open .env.local and fill in MONGODB_URI, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD

# 3. Run
npm run dev
```

Open <http://localhost:3000>. The first time the site connects to an **empty** database it loads the starting content (42 pages and posts, menus, settings) and creates the admin account from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

Sign in at <http://localhost:3000/admin>.

For production:

```bash
npm run build
npm start
```

### Environment variables

| Variable | Required | What it is |
| --- | --- | --- |
| `MONGODB_URI` | yes | MongoDB connection string, including the database name, e.g. `mongodb+srv://user:pass@cluster.mongodb.net/centriz` |
| `AUTH_SECRET` | yes (production) | Long random string that signs admin sessions. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | first run | The first admin account. Only used while the database has no users. Password must be 8+ characters. |
| `NEXT_PUBLIC_SITE_URL` | yes (production) | Public address without a trailing slash, e.g. `https://www.centriz.ae`. Used for canonical tags, the sitemap and sharing previews. Set it **before** `npm run build`. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | optional | Send an email for every new enquiry. Leave `SMTP_HOST` empty to switch email off; enquiries are always saved in the dashboard. |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` / `npm start` | Production build and server |
| `npm run seed` | Adds any starting pages/posts that are missing. Never overwrites existing content, so it is safe to repeat. |
| `npm run seed:reset` | Wipes pages, posts and settings and loads the starting content again. Admin users, enquiries and uploaded images are kept. |

---

## The dashboard

| Screen | What you do there |
| --- | --- |
| **Dashboard** | New enquiries, enquiries per day, where they came from, latest enquiries |
| **Pages** | Create, edit, duplicate, publish and delete pages. Each page is a stack of sections (see below). |
| **Blog posts** | Write articles with the formatting editor, set cover image, category, publish date and SEO |
| **Media library** | Upload images. Photos are resized (max 2400 px) and converted to WebP automatically. |
| **Enquiries** | Every form submission. Filter by status, search, add notes, call / WhatsApp / email in one click, export CSV. |
| **Menus** | Header menu (three levels, including the wide Services menu), header button, top bar, footer columns |
| **Appearance** | Brand colours, heading and body fonts, corner style, with a live preview |
| **Settings** | Logo and favicon, phones, WhatsApp, addresses, map, social links, SEO defaults, Google Tag Manager / GA4, WhatsApp button, call-back card |
| **Users** | Add team members. **Admins** can do everything; **editors** manage pages, posts, media and enquiries. |

### Building pages from sections

Open a page, press **Add section**, pick a type and fill in the form. Sections can be reordered with the arrows, duplicated, hidden (the eye icon) or removed. Nothing changes on the website until you press **Save**.

| Section | Use it for |
| --- | --- |
| Home hero | The large opening with the interactive licence preview |
| Page header | Title band for inner pages, with breadcrumb and buttons |
| Packages / pricing | Priced packages side by side |
| Service directory | Service groups with their sub-services |
| Feature cards | Benefits, values, licence types (with icons) |
| Process steps | A numbered timeline that fills in on scroll |
| Numbers band | Figures that count up |
| Text with image or checklist | Formatted text beside an image or tick list |
| Text | Long formatted text (policies, descriptions) |
| Comparison table | Compare up to three options; becomes tabs on phones |
| FAQ | Expandable questions (also adds FAQ data for Google) |
| Client reviews | Quotes from clients |
| Team | People with name, role, photo |
| Logo strip | Partner or authority logos |
| Call to action | A bold band with one or two buttons |
| Contact form | Enquiry form beside contact details, optional map |
| Cost calculator | Three-step form that sends setup details as an enquiry |
| Latest articles | Newest blog posts, automatically |
| Custom HTML | Embed codes (video, booking widgets) |

### Links

Anywhere the dashboard asks for a link you can type:

- a page path: `/contact`
- a section on a page: `/#packages` or `#cost-calculator` (set a section's **Section ID** to create the anchor)
- a full address: `https://example.com`
- a WhatsApp chat: `whatsapp:Hello, I would like a quote` — opens a chat with the number from Settings → Contact details and that message filled in
- a phone call: `tel:+971528652718`

### Drafts and preview

A page or post saved as **Draft** returns "not found" to the public. While you are signed in to the dashboard you can open it at its normal address to preview it (a red bar at the top reminds you that you are seeing drafts).

---

## Before you go live

The starting content was written fresh from the facts on the previous centriz.ae site. Please check these in the dashboard:

1. **Logo and favicon** — upload them in Settings → General. Until then the site name is shown as a wordmark.
2. **Client reviews** — the Home page has a hidden "Client reviews" section with placeholders. Paste your real Google reviews into it and press the eye icon to show it.
3. **Partner logos** — same on the Partners page (hidden "Logo strip").
4. **Prices and figures** — packages (AED 6,875 / 13,500 / 15,000, offshore from AED 12,000) and the numbers band (12+ years, 9K+ companies, 5.0 rating, 95% retention) were taken from the old home page. Confirm they are current.
5. **Leadership** — names and roles are on the About page; add photos and bios.
6. **Privacy policy** — a plain-language draft is in place. Replace it with your approved wording.
7. **Blog posts** — the three existing articles keep their titles and addresses, with newly written text. Paste in your original wording if you prefer it.
8. **Tracking** — add your Google Tag Manager ID (the old site used `GTM-5MJKKLMR`) in Settings → SEO and tracking.
9. **Opening hours** and the **map** — Settings → Contact details.
10. **Change the admin password** (your name, bottom left → Your account) and remove `ADMIN_PASSWORD` from the server environment afterwards.

### Addresses are unchanged

Every page keeps the address it had on the old website (for example `/mainland-company-formation-dubai`, `/business-valutation-dubai`, `/privacypolicy`, and blog posts directly under the domain), so existing Google results, adverts and shared links keep working. If you rename a page address later, add a redirect at your host or in `next.config.mjs`.

---

## Deploying

The project is a standard Next.js server app. It needs Node.js 20.19+ and the environment variables above.

**Render / Railway / similar**
- Build command: `npm install && npm run build`
- Start command: `npm start`
- Add the environment variables in the service settings. In MongoDB Atlas, allow the host's outbound IPs (or `0.0.0.0/0`) under Network Access.

**VPS (Ubuntu + Nginx + PM2)**
```bash
npm ci && npm run build
pm2 start npm --name centriz -- start     # serves on port 3000
```
Point Nginx at `http://127.0.0.1:3000` and add HTTPS with Certbot.

**Vercel**
Import the repository and add the environment variables. Uploaded images are stored in MongoDB, so no extra file storage is needed.

Uploaded images live in the database (`media` collection), which is why they survive redeploys on hosts with temporary disks. Back up the MongoDB database regularly; it holds all content, images and enquiries.

---

## For developers

```
src/
  app/
    (site)/            public website: layout, home page, [...slug] (pages + posts), 404
    admin/             dashboard screens
    api/               route handlers (admin/* needs a session; leads and media are public)
    globals.css        design tokens (CSS variables) + component classes
  blocks/registry.js   every section type: label, fields, defaults  ← single source of truth
  components/
    blocks/            one React component per section type
    site/              header, footer, forms, floating widgets, decorative SVGs
    admin/             dashboard UI: page builder, field renderer, editor, media picker
  lib/                 database, auth, validation, sanitising, settings defaults, theme
    seed/              starting content
  models/              Mongoose models: Page, Post, Lead, Media, Setting, User
  proxy.js             protects /admin (Next.js 16 name for middleware)
scripts/seed.js        CLI seeding
```

### Add a new section type

1. Describe it in `src/blocks/registry.js` (label, icon, fields, defaults). The dashboard form is generated from this.
2. Create its component in `src/components/blocks/`.
3. Register the component in `src/components/blocks/index.jsx`.

Field types available: `text`, `textarea`, `richtext`, `number`, `toggle`, `select`, `icon`, `image`, `list` (lists can nest).

### How things work

- **Rendering** — public pages are server-rendered on each request, so dashboard edits appear immediately. There is no cache to clear.
- **Theme** — Admin → Appearance writes CSS variables (`--cz-ink`, `--cz-royal`, `--cz-accent`, fonts, radius) that Tailwind utilities such as `bg-ink` and `rounded-card` read. Defaults are in `globals.css`; options are in `src/lib/theme.js`.
- **Fonts** — bundled through `@fontsource` packages (no calls to Google Fonts). Only the chosen families are downloaded by browsers.
- **Auth** — email + password (bcrypt), a signed JWT in an HTTP-only cookie (7 days). `src/proxy.js` guards `/admin`; every admin API route checks the session and role again and rejects cross-site requests.
- **Forms** — all public forms post to `/api/leads` (validated with Zod, honeypot field, per-IP rate limit).
- **Rich text** — sanitised on the server before saving (`src/lib/sanitize.js`).
- **Custom HTML section** — stored exactly as typed so embeds work. Only give dashboard access to people you trust.
- **SEO** — per-page title, description, sharing image and noindex; canonical tags; `sitemap.xml` and `robots.txt` generated from the database; Organisation, Article and FAQ structured data.
- **Rate limiting** is in memory (fine for one server). If you run several instances, move it to Redis or use your host's limiter.

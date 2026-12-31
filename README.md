<div align="center">

# ✂️ Vero Salon

### Hair & Beauty Unisex Salons · Pasyala & Kaleliya, Sri Lanka 🇱🇰

**A production salon website + booking platform** in English and Sinhala: public site, multi-service booking with race-proof availability, customer accounts (email/password + Google), and dashboards for the owner, front desk and stylists.

🌐 [verosalon.lk](https://verosalon.lk)

<br/>

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)

![Motion](https://img.shields.io/badge/Motion-0055FF?style=for-the-badge&logo=framer&logoColor=white)
![React Hook Form](https://img.shields.io/badge/React_Hook_Form-EC5990?style=for-the-badge&logo=reacthookform&logoColor=white)
![Zod](https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white)
![Resend](https://img.shields.io/badge/Resend-000000?style=for-the-badge&logo=resend&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

<br/>

⭐ **4.9 on Google** · 🕙 **Open daily 10 AM – 12 AM** · 💇 **Unisex — him & her** · 💰 **Prices in LKR**

</div>

---

## ✨ Features

| | Feature |
|---|---|
| 🌏 | **English and Sinhala** — every public page and dashboard, light and dark mode, phone / tablet / PC / TV layouts |
| 📅 | **Booking** (`/book`) — services → day and time → details. Several services make one visit; their total time reserves one slot. Works with or without an account |
| 🔒 | **Race-proof slots** — a Postgres `EXCLUDE` constraint makes double-booking impossible |
| 🗓️ | **Hours and closed days** — opening hours with a daily break, Sri Lankan holidays (synced from Google Calendar), own closed days and blocked times |
| 📍 | **Two salons** — Pasyala takes online bookings, Kaleliya is walk-in |
| 🔑 | **Sign-in pop-up** — email/password or Google, sign-up and forgot password, all over the page you are on |
| 👤 | **Account window** — profile and picture, bookings (move, cancel, rate), password, email, Google, signed-in devices, download my data, delete account |
| ⭐ | **Reviews** — salon reviews from guests and customers (shown after approval), and ratings of completed visits |
| 🛠️ | **Dashboards** — `/admin` for the front desk and web developer, `/owner` for the owner, `/staff` for stylists |
| ⚙️ | **Web settings** — maintenance mode, customer sign-in on/off, booking open / opening soon / paused, and who gets alerts; no redeploy needed |
| 📨 | **Notifications** — emails through Resend, WhatsApp alerts to the salon through the Meta Cloud API |
| 🔏 | **Privacy** — deleting an account cancels coming visits and removes personal details; a monthly job removes them from bookings older than 24 months |

---

## 🧰 Tech Stack

- ⚡ **Next.js 16** — App Router, React 19, Server Actions
- 🟦 **TypeScript** (strict mode)
- 🎨 **Tailwind CSS v4** plus plain CSS files per section, light/dark with no flash
- 🌀 **Motion** and CSS animations, all reduced-motion aware
- 📝 **React Hook Form + Zod** — validated forms
- 🗄️ **Supabase** — Postgres · Auth · RLS · Realtime · Storage, via `@supabase/ssr`
- 📨 **Resend** — email
- 🧪 **Vitest** + **Playwright**
- ▲ **Vercel** — deployment

---

## 🚀 Quick start

### 📋 Prerequisites

- 🟢 Node.js 24 (22.22 or newer also works)
- 🗄️ A Supabase project, **or** Docker to run Supabase on your own computer ([below](#-local-database-docker))
- 📨 *(optional)* A Resend account for email confirmations

### 🔑 Environment variables

Copy `.env.example` → `.env` (or `.env.local`) and fill in:

| Variable | Where to find it | Required |
|---|---|:---:|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL (`https://<ref>.supabase.co`) | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API → `anon` public key | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → `service_role` key 🔐 | ✅ |
| `SUPABASE_DB_PASSWORD` | Supabase → Settings → Database → password | migrations/types |
| `RESEND_API_KEY` | Resend dashboard | optional |
| `RESEND_FROM_EMAIL` | A sender on a domain marked **Verified** in Resend, e.g. `Vero Salon <noreply@yourdomain>`; any other domain is refused | optional |
| `WHATSAPP_ACCESS_TOKEN` | Meta app (WhatsApp product) → permanent System User token | optional |
| `WHATSAPP_PHONE_NUMBER_ID` | Meta → WhatsApp → API Setup (numeric sender ID) | optional |
| `GOOGLE_CALENDAR_API_KEY` | Google Cloud → enable **Google Calendar API** → API key (restriction **None** — used server-side) | optional |
| `REVIEW_HASH_SALT` | Any long random text; without it the service role key is used | optional |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` in dev; your domain in prod | ✅ |

The salon's alert email and WhatsApp number, and whether booking is open, are set in the app: **Admin → Web settings**.

> ⚠️ `.env` / `.env.local` are gitignored — **never commit real keys.** The `service_role` key bypasses RLS and stays server-only (read only in `lib/supabase/admin.ts`, never shipped to the browser).

### 📦 Install

```bash
npm install
```

### 🗄️ Database (schema + seed)

`supabase/migrations/` holds the whole schema, `0001` to `0036`, each with a comment that says what it does. Apply them with the Supabase CLI (no `supabase login` needed):

```bash
npx supabase db push --db-url "<connection string from Supabase → Connect>"
```

For a new, empty database, then run `supabase/seed.sql` (services, stylists, hours, gallery) in the SQL editor.

`supabase/after-deploy/` holds SQL that removes columns the older site still reads. Run it only once the new code is live.

### 🐳 Local database (Docker)

With Docker running, you can develop without touching the live data:

```bash
npm run db:start    # start Supabase (API on 127.0.0.1:54321, mailbox on 127.0.0.1:54324)
npm run db:reset    # empty it, then apply all migrations and the seed
npm run db:stop
```

Put the local URL and keys (`npm run db:status`) in `.env.development.local`. `npm run dev` and the tests use that file; it wins over `.env`.

Google sign-in is switched on in `supabase/config.toml`. Put the keys of a **separate test client** in `supabase/.env` (gitignored), with `http://127.0.0.1:54321/auth/v1/callback` as its redirect URI, or set `enabled = false` there:

```
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET=
```

### 📦 Storage buckets (required)

Image uploads need two **public** Storage buckets that the migrations don't create. In the Supabase SQL editor:

```sql
insert into storage.buckets (id, name, public) values
  ('media',   'media',   true),   -- admin gallery / service / stylist images
  ('avatars', 'avatars', true)    -- customer profile photos
on conflict (id) do update set public = true;
```

Uploads run server-side with the service-role key, so no extra Storage RLS is needed.

### 🗓️ Sri Lankan holidays (optional)

The booking calendar can block SL public & poya holidays. It reads them from the `holidays` table (migration `0009`) — never from Google at request time — so heavy traffic never hits an API limit.

1. In **Google Cloud Console**, enable **Google Calendar API** and create an **API key**. Set its application restriction to **None** (the key is used server-side, so a "Websites"/referer restriction would block it). Put it in `.env` as `GOOGLE_CALENDAR_API_KEY`.
2. In the app, go to **Admin → Holidays → Sync** and pick a year — this pulls that year's holidays from Google's public SL calendar into the DB. You can also **add manual closures** by hand (e.g. staff-training days).

If the key is unset, the calendar still works — no dates get blocked as holidays.

### 👑 First web developer (bootstrap)

A database trigger (`profiles_protect_privileges`) stops anyone from raising their own role, and it also blocks a plain `UPDATE` in the SQL editor. For the very first account, sign up on the site, then switch the trigger off for that one statement:

```sql
alter table profiles disable trigger profiles_protect_privileges;
update profiles set role = 'webdev' where id = '<your-auth-user-id>';
alter table profiles enable trigger profiles_protect_privileges;
```

After this, manage all other roles from **Admin → People**.

### 🧬 Generated types

```bash
npx supabase gen types typescript --local > src/lib/supabase/types.ts   # local database
npm run db:types                                                        # linked project
```

### 🔑 Auth configuration (Supabase)

Auth is handled by Supabase (`@supabase/ssr`). Sign-in, registration and "forgot password" are one **pop-up** over the site (`components/auth/auth-popup.tsx`; email/password or Google). `signInPath()` builds the address that opens it (`/?account=login&next=/admin`); the old `/login`, `/signup`, `/forgot-password` and `/admin/login` addresses redirect there.

In **Supabase → Authentication → URL Configuration**, set:

- **Site URL** → your environment's base URL (e.g. `http://localhost:3000` in dev, your domain in prod).
- **Redirect URLs** → add wildcard patterns for **both** environments so OAuth and every emailed link resolve: `https://<your-domain>/**` and `http://localhost:3000/**`. (Two mechanisms land users back: Google OAuth uses `/auth/callback`; email links use `/auth/confirm` — see below.)

In **Authentication → Providers**:

- **Email** → this project uses email + password (not OTP). Keep **"Confirm email" ON** for the live site (it needs the custom SMTP below): when it is off, anyone can sign up with somebody else's address.
- **Google** → optional. Leave disabled unless you create real OAuth credentials in Google Cloud Console (the **Client IDs** field needs a real `...apps.googleusercontent.com` ID + secret, not a project name) and add the Supabase callback URL as an authorized redirect URI.

> 🔁 The code derives every redirect from `NEXT_PUBLIC_SITE_URL`, so that env var **must** match your deployed domain or OAuth/confirmation links will point at the wrong host.

### ✉️ Transactional auth emails (SMTP + templates)

Staff invites and password recovery send real emails, so Supabase needs **custom SMTP** (the built-in mailer is rate-limited and can't edit templates). This project uses **Resend**:

1. Verify a sending domain in **Resend → Domains** (add the DKIM/SPF/DMARC DNS records at your registrar).
2. In **Supabase → Authentication → Emails → SMTP Settings**: host `smtp.resend.com`, port `465`, username `resend`, password = your `RESEND_API_KEY`, sender = an address on your verified domain (e.g. `noreply@yourdomain`). Match `RESEND_FROM_EMAIL` to the same address so booking emails use it too.
3. In **Authentication → Emails → Templates**, point every action link at the cross-browser confirm route:

   ```html
   <!-- Invite user -->
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite&next=/reset-password">Accept invitation</a>
   <!-- Reset password -->
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password">Reset password</a>
   <!-- Confirm sign up -->
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup&next=/">Confirm email</a>
   ```

   `/auth/confirm` verifies the `token_hash` server-side (via `verifyOtp`), so links work on any device — unlike `/auth/callback`'s PKCE exchange, which needs the same-browser cookie.
4. *(Recommended)* In **Authentication → Emails → Security**, enable the **"Password changed"** notification so account owners are alerted on any password change.

### 👤 Roles

| Role | Lands on | May do |
|---|---|---|
| `user` | the site | book, manage their own account and visits |
| `staff` | `/staff` | their own schedule and public card; can't place customer bookings |
| `receptionist` | `/admin` | front desk: bookings, blocked times, closed days |
| `owner` | `/owner` | runs the shop: team, services, photos, hours, reviews, bookings |
| `webdev` | `/admin` | everything, including texts, People and Web settings; can view the site as another role |

New accounts are `user`. A stylist is invited by email from their card or from the team page: they choose a password, then edit their own card. Roles are enforced three times: by RLS policies, by the `profiles_protect_privileges` trigger, and by `requireRole(...)` on every page and action.

---

## 🧪 Commands

```bash
npm run dev        # 🔥 dev server (http://localhost:3000)
npm run build      # 📦 production build
npm run start      # ▶️  serve the production build
npm run typecheck  # 🟦 tsc --noEmit
npm run lint       # ✨ eslint .
npm test           # 🧪 Vitest
npm run e2e        # 🎭 Playwright (starts the dev server itself)
```

> 🧠 The tests are kept out of this repository. They add and delete real rows, so they only run against the local database and stop if `.env.development.local` points anywhere else.

---

## ⚙️ How it works

- 🧮 **Availability** (`lib/availability.ts`) — a pure function: hours, break, total visit time and busy times in, open start times out. "Any stylist" joins every stylist's openings.
- 🔒 **Double-booking** — `createBooking` catches the constraint violation (`23P01`) and offers another time. Price, length, hours, breaks and closed days are checked again on the server; nothing from the browser is trusted.
- 🗓️ **Holidays** (`lib/lk-holidays.ts`) — read from the `holidays` table only. **Admin → Holidays → Sync** fills it once a year.
- 🔑 **Sign-in** (`components/auth/`) — Google returns to `/auth/callback`, email links to `/auth/confirm`. `/reset-password` opens only from a fresh email link. `safeNext` cleans every "go to" address after sign-in.
- ⏸️ **Switches** (`lib/settings/`) — with customer sign-in off, or in maintenance, customers count as signed out everywhere and the pop-up shows what they can do instead. The team always gets in.
- 📥 **Guest bookings** — visits booked without an account join it later, once the same email address is proved (email link or Google).
- 📨 **Notifications** (`lib/notify/`) — confirmed, cancelled and moved visits go to email and WhatsApp. Each channel is skipped when it isn't set up, so a booking never fails because of it.
- ✍️ **Texts** (`lib/content/`, `lib/i18n/`) — homepage texts are edited in **Admin → Content**; all other texts have their Sinhala in `translations.ts`.

---

## 📂 Project structure

```
src/app/
  (site)/              # 🎨 public pages: home, services, lookbook, stylists, reviews, visit, about, bridal, legal
  book/                # 📅 booking page and its server actions
  account/ · auth/     # 👤 account and sign-in server actions, OAuth + email-link routes
  join/ · reset-password/  # ✉️ where staff invites and password links land
  admin/(protected)/   # 🛠️ front desk + web dev: schedule, services, stylists, gallery, content, people, settings, …
  owner/(protected)/   # 🏪 owner: bookings, my day, team, accounts, services, photos, reviews, hours, time off
  staff/               # 🧑‍🔧 stylists: today, my week, my card
src/components/        # 🧩 by area: site, home, booking, account, auth, admin, staff, ui
src/lib/               # 🧰 rules and data: availability, settings, notify, auth, account, i18n, supabase, …
supabase/              # 🗄️ migrations, seed, local config, after-deploy clean-up
```

---

## ▲ Deploy (Vercel)

1. Import the repo into Vercel.
2. Add the same environment variables (Project → Settings → Environment Variables). Mark `SUPABASE_SERVICE_ROLE_KEY` and `RESEND_API_KEY` as **secret**; set `NEXT_PUBLIC_SITE_URL` to your production domain (e.g. `https://verosalon.lk`).
3. In **Supabase → Authentication → URL Configuration**, add `https://<your-domain>/**` to **Redirect URLs** (and set the **Site URL** to your prod domain), or Google sign-in and emailed invite/recovery links will fail in production. If you use staff invites, also configure custom SMTP + the `/auth/confirm` email templates (see [Transactional auth emails](#️-transactional-auth-emails-smtp--templates)).
4. Deploy 🚀 — public pages are server-rendered and booking/auth run via Server Actions; no extra build config needed. Production deploys from the `main` branch.

---

## 📍 Visit us

<div align="center">

**Vero Salon — Hair & Beauty Unisex**

📌 **Pasyala** — Attanagalla Road *(545H+F6)* · 077 369 9620
📌 **Kaleliya** — 68/S, Mallewa *(54M7+9C8)* · 071 094 4410
🕙 Open daily 10:00 AM – 12:00 AM
⭐ 4.9 on Google

[![Facebook](https://img.shields.io/badge/Facebook-1877F2?style=for-the-badge&logo=facebook&logoColor=white)](https://www.facebook.com/SaloonRV/)

</div>

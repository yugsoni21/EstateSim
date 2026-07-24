## EstateAI Growth Platform (MVP)

Production-ready MVP for realtors with 3 modules:
- AI Property Marketing Engine
- Smart Property Recommendation App
- Virtual Staging + Renovation AI Tool

Built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind**, **shadcn/ui**, **Supabase** (auth/db/storage), **OpenAI**, and **Replicate**.

### Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Environment variables

Copy `.env.example` to `.env.local` and fill values:

- **Supabase**
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY` (server-only; optional unless you add admin jobs)
- **AI**
  - `OPENAI_API_KEY` (optional; otherwise marketing + explanations use mock mode)
  - `REPLICATE_API_TOKEN` (optional; otherwise virtual staging uses mock mode)

### Demo mode (no keys required)

If `NEXT_PUBLIC_SUPABASE_URL` is **not** set, the app runs in **demo mode**:
- Auth pages let you continue without a session.
- Properties and uploads are stored in **localStorage**.
- AI routes still work using realistic **mock outputs**.

### Supabase setup (recommended)

1. Create a new Supabase project.
2. In Supabase SQL Editor, run the migration:
   - `supabase/migrations/0001_estateai_init.sql`
3. Create Storage buckets:
   - `property-images`
   - `staging-results`

For an MVP, you can set bucket access to public read and allow authenticated uploads.

### Key routes/pages

- Landing: `/`
- Auth: `/login`, `/signup`
- App:
  - `/dashboard`
  - `/properties` → create + detail hub + image uploads
  - `/marketing` → generate marketing pack via `/api/generate-marketing`
  - `/staging` → virtual staging via `/api/virtual-stage`
  - `/buyers` → recommendations via `/api/recommend-properties`
  - `/settings`

### API endpoints

- `POST /api/generate-marketing`
  - Input: `{ property: {...} }`
  - Output:
    - `instagram_caption`
    - `reel_script`
    - `youtube_script`
    - `facebook_ad`
    - `email_campaign`
    - `luxury_listing_description`
- `POST /api/virtual-stage`
  - Input: `{ image_url, style }`
  - Output: `{ staged_image_url, prompt, provider }`
- `POST /api/recommend-properties`
  - Input: `{ buyer_profile, properties? }`
  - Output: `{ recommendations: [...] }`

### Notes

- All database tables have **Row Level Security** policies to keep user data private.
- Replicate staging is implemented behind a provider abstraction in `src/lib/staging/provider.ts` so you can swap models later.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
# RealtorAnalysis

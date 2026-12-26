# Demo Environment Feasibility Report & Setup Guide

Date: 2026-12-26  
Branch: `feat/demo-env-free-tier`

## 1. Feasibility Summary

| Component | Service | Cost | Status (This Branch) | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Frontend | Vercel Hobby | $0 | ✅ Ready | Next.js 15.5.4; set Root Directory = `frontend`. |
| URL | `my-resumate.vercel.app` | $0 | ✅ Ready | Matches `FRONTEND_URL` & `CORS_ORIGINS` on backend. |
| API Nest | Railway Free | $0 | ⚠️ Watch RAM | Includes Chromium/Puppeteer; free usage credits are limited. |
| Database | Supabase Free | $0 | ✅ Ready | Postgres + `pgvector(768)` supported; use Session Pooler (IPv4). |
| Redis | Upstash Free | $0 | ✅ Code updated | Supports `REDIS_URL` (`rediss://` TLS) + fail-open fallback. |
| CV Storage | Supabase Storage (S3) | $0 | ✅ Code updated | Reuses Supabase project (1 GB free, no card). Uses `AWS_S3_ENDPOINT`, skips `ACL`, fixes path-style key extraction. Cloudflare R2 (10 GB) is an optional alternative if willing to add a card. |
| Email | Resend Free | $0 | ✅ Ready | Uses existing SMTP support in `NotificationsService`. |
| Errors | Sentry Free | $0 | ⏳ Not installed | SDK not installed yet; uses `ADMIN_EMAIL` error alerts in the meantime. |
| DNS | Cloudflare | $0 | ✅ Optional | Needed if adding custom domains for Resend/R2/App. |
| LLM | Gemini free quota | $0 | ✅ Ready | Set `AI_CV_PARSE_PROVIDER=google` & `AI_INTERVIEW_PREP_PROVIDER=google`. |

---

## 2. Step-by-Step Manual Setup & Getting Keys

### Step 1: Supabase Free (PostgreSQL + pgvector)
1. Go to [supabase.com](https://supabase.com) → **New Project** (choose a region close to your users, or match Railway's region to minimize DB latency).
2. Save the **Database Password**.
3. Go to **Database → Extensions** → search `vector` (`pgvector`) → enable it in the **`public`** schema.
4. Click **Connect** → select the **Direct (Connection string)** tab (do **not** use `Framework` / `Next.js`) → choose **Session pooler** (free & IPv4 compatible; do **not** buy the paid Dedicated IPv4 add-on and avoid Transaction pooler port `6543` for migrations):
   - `DB_HOST` (e.g. `aws-0-eu-west-1.pooler.supabase.com`)
   - `DB_PORT` (`5432`)
   - `DB_USERNAME` (e.g. `postgres.<project-ref>`)
   - `DB_NAME` (`postgres`)
   - `DB_PASSWORD` (your database password)
   - Set `DB_SSL=true`.

### Step 2: Upstash Free (Redis TLS)
1. Go to [console.upstash.com](https://console.upstash.com) → **Create Database** (Redis, Free tier).
2. Open the database details → click the **Copy** icon (or eye icon to reveal the password — do **not** copy literal `********`).
3. Ensure the URL uses **`rediss://`** (TLS enabled) and set it in Railway env:
   - `REDIS_ENABLED=true`
   - `REDIS_URL=rediss://default:<real-upstash-password>@<upstash-host>:6379`

### Step 3: Supabase Storage (S3-Compatible CV Storage — No Card Required)
1. Go to **Supabase Dashboard → Storage → New bucket**:
   - Name: `resumate-demo`
   - Leave **Public bucket** OFF (CVs should stay private; the app uses signed URLs).
2. Go to **Storage → Settings → S3 Connection**:
   - Copy **Endpoint**: `https://<project-ref>.supabase.co/storage/v1/s3`
   - Copy **Region** (e.g. `eu-west-1`)
   - Under **S3 Access Keys**, click **New access key** → save **Access key ID** and **Secret access key** (secret is shown only once).
3. Set in Railway env:
   - `AWS_ACCESS_KEY_ID=<supabase-s3-access-key-id>`
   - `AWS_SECRET_ACCESS_KEY=<supabase-s3-secret-access-key>`
   - `AWS_REGION=<supabase-region>`
   - `AWS_S3_BUCKET=resumate-demo`
   - `AWS_S3_ENDPOINT=https://<project-ref>.supabase.co/storage/v1/s3`
   - `AWS_S3_FORCE_PATH_STYLE=true`
   - `AWS_S3_SKIP_ACL=true`
4. *(Optional alternative: **Cloudflare R2** offers 10 GB free and $0 egress with the same env vars, using `AWS_REGION=auto` and `AWS_S3_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com`, but requires a payment method on file to activate.)*

### Step 4: Google AI Studio (Gemini Free Quota)
1. Go to [aistudio.google.com/apikey](https://aistudio.google.com/apikey) → **Create API Key**.
2. Set in Railway env:
   - `GOOGLE_AI_API_KEY=<key>`
   - `GOOGLE_AI_MODEL=gemini-2.5-flash`
   - `AI_CV_PARSE_PROVIDER=google`
   - `AI_INTERVIEW_PREP_PROVIDER=google`
   - `AI_EMBEDDING_ENABLED=true`
   - `AI_EMBEDDING_PROVIDER=google`
   - `GOOGLE_EMBEDDING_MODEL=gemini-embedding-001`
   - `AI_EMBEDDING_DIMENSIONS=768`

### Step 5: Resend Free (SMTP Email)
1. Go to [resend.com](https://resend.com) → **API Keys → Create API Key**.
2. Copy the key (`re_...`).
3. Set in Railway env:
   - `SMTP_HOST=smtp.resend.com`
   - `SMTP_PORT=465`
   - `SMTP_SECURE=true`
   - `EMAIL_USER=resend`
   - `EMAIL_PASSWORD=re_...`
   - `MAIL_FROM=onboarding@resend.dev` (or a domain you verify via Cloudflare DNS)
   - `MAIL_FROM_NAME=Resumate Demo`
   - `ADMIN_EMAIL=<your-email>`

### Step 6: Google OAuth (Optional if using Google Sign-In)
1. Go to [console.cloud.google.com/apis/credentials](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth 2.0 Client ID** (Web application):
   - Authorized JavaScript origins: `https://my-resumate.vercel.app`
   - Authorized redirect URIs: `https://<your-railway-domain>.up.railway.app/api/auth/google/callback`
3. Copy Client ID & Secret to Vercel (`NEXT_PUBLIC_GOOGLE_CLIENT_ID`) and Railway (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`).

### Step 7: Deploy Backend on Railway
1. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub repo** (`dainv123/resumate`).
2. Select branch `feat/demo-env-free-tier` (or merge to `main` after review).
3. In **Settings**:
   - Root Directory: `backend`
   - Builder: Dockerfile (`Dockerfile`)
   - **Important lockfile note:** `npm ci` under newer npm versions reports `backend/package-lock.json` is missing optional `@unrs/resolver-binding-*` entries. If Railway Docker build fails at `RUN npm ci`, regenerate `backend/package-lock.json` with `npm install` (on Node 20/22) and commit it before redeploying.
4. In **Variables**: paste all backend vars from `docs/demo/DEMO_ENV_SPEC.md` (generate `JWT_SECRET` with `openssl rand -hex 32`).
5. In **Networking**: **Generate Domain** → copy `https://<xxx>.up.railway.app`.
6. Check health endpoint: `https://<xxx>.up.railway.app/api/health`.

### Step 8: Deploy Frontend on Vercel Hobby
1. Go to [vercel.com/new](https://vercel.com/new) → import `dainv123/resumate`.
2. Set **Root Directory** to `frontend`.
3. Set **Environment Variables**:
   - `NEXT_PUBLIC_API_URL=https://<xxx>.up.railway.app`
   - `NEXT_PUBLIC_APP_URL=https://my-resumate.vercel.app`
   - `NEXT_PUBLIC_GOOGLE_CLIENT_ID=<client-id>`
4. Deploy and confirm the project domain is `my-resumate.vercel.app`.

### Step 9: Smoke Test Checklist
- [ ] `GET /api/health` returns `200 OK`
- [ ] Migrations ran cleanly on Supabase (check Railway boot logs)
- [ ] Seed templates if needed: `npm run seed:templates`
- [ ] Upload a PDF CV → object appears in Cloudflare R2 bucket
- [ ] Parse CV → Gemini returns structured JSON
- [ ] Check Upstash console → `rl:ai:*` key created on AI request
- [ ] Verify email alert/notification received via Resend
- [ ] Verify login + CORS + WebSocket in browser on `https://my-resumate.vercel.app`

### Optional: Sentry Free (Future Task)
Not installed in this branch to avoid unapproved npm package changes. To add later:
1. Log package addition in `docs/v2/log/DECISIONS.md`.
2. Create free Next.js + Node/NestJS projects at [sentry.io](https://sentry.io) and copy DSNs.
3. Install `@sentry/nestjs` in `backend/` and `@sentry/nextjs` in `frontend/`.

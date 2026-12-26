# Demo Environment Technical Specification (Free-Tier Stack)

Branch: `feat/demo-env-free-tier`  
Target URL: `https://my-resumate.vercel.app`

## 1. Target Architecture

```mermaid
flowchart LR
  User[Browser] --> Vercel["Frontend (Vercel Hobby)\nNext.js 15"]
  Vercel -->|HTTPS + CORS + WebSocket| Railway["Backend API (Railway)\nNestJS 11 + Chromium"]
  Railway --> Supabase["Database (Supabase Free)\nPostgreSQL + pgvector(768)"]
  Railway --> Upstash["Redis (Upstash Free)\nrediss:// TLS"]
  Railway --> R2["Storage (Cloudflare R2)\nS3-compatible API"]
  Railway --> Resend["Email (Resend Free)\nSMTP smtp.resend.com"]
  Railway --> Gemini["LLM & Embeddings\nGoogle AI Studio (Free Quota)"]
  Vercel -.-> Sentry["Error Tracking (Sentry Free)\n(Optional / Not Yet Installed)"]
  Railway -.-> Sentry
```

## 2. Code Changes in This Branch

| Component | Files Changed | Summary |
| :--- | :--- | :--- |
| Upstash Redis (`REDIS_URL` / TLS / Auth) | `backend/src/shared/redis/redis.constants.ts`, `backend/src/shared/redis/redis.service.ts`, `backend/src/shared/redis/redis.service.spec.ts` | Prefers `REDIS_URL` (handles `rediss://` TLS automatically in `redis` v5). Adds optional `REDIS_USERNAME`, `REDIS_PASSWORD`, and `REDIS_TLS` for host/port mode. Preserves existing fail-open behavior and never logs credentials. |
| Cloudflare R2 (S3-compatible) | `backend/src/shared/services/file-upload.service.ts`, `backend/src/shared/services/file-upload.service.spec.ts` | Adds `AWS_S3_ENDPOINT` (`signatureVersion: 'v4'`, default `s3ForcePathStyle: true`, default `region: 'auto'`), auto-skips canned S3 `ACL` headers when `AWS_S3_ENDPOINT` is set (overridable via `AWS_S3_SKIP_ACL`), supports `AWS_S3_PUBLIC_URL` for public uploads, and strips leading bucket name in `extractKeyFromUrl()` for path-style URLs. |
| Env Documentation | `backend/env.example` | Documents Upstash Redis, Cloudflare R2, and Resend SMTP variables. |

## 3. Environment Variables Contract

### 3.1 Frontend (Vercel Hobby)
Root Directory: `frontend`

```env
NEXT_PUBLIC_API_URL=https://<your-railway-domain>.up.railway.app
NEXT_PUBLIC_APP_URL=https://my-resumate.vercel.app
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<google-oauth-client-id>
NEXT_PUBLIC_APP_NAME=Resumate
NEXT_PUBLIC_APP_VERSION=1.0.0
```

### 3.2 Backend (Railway)
Root Directory: `backend` (Dockerfile build: `backend/Dockerfile`)

```env
NODE_ENV=production
PORT=5001

# CORS & links
FRONTEND_URL=https://my-resumate.vercel.app
CORS_ORIGINS=https://my-resumate.vercel.app
BACKEND_URL=https://<your-railway-domain>.up.railway.app

# Supabase Postgres (use Session Pooler IPv4 host if needed)
DB_HOST=<aws-0-region.pooler.supabase.com>
DB_PORT=5432
DB_USERNAME=<postgres.project_ref>
DB_PASSWORD=<supabase_db_password>
DB_NAME=postgres
DB_SSL=true
TYPEORM_SYNCHRONIZE=false
SKIP_MIGRATIONS=false

# Upstash Redis (TLS)
REDIS_ENABLED=true
REDIS_URL=rediss://default:<upstash_password>@<upstash_host>:6379
AI_RATE_LIMIT_MAX=30
AI_RATE_LIMIT_WINDOW_SEC=3600
PORTFOLIO_CACHE_TTL_SEC=300

# Cloudflare R2 (S3-compatible)
AWS_ACCESS_KEY_ID=<r2_access_key_id>
AWS_SECRET_ACCESS_KEY=<r2_secret_access_key>
AWS_REGION=auto
AWS_S3_BUCKET=<r2_bucket_name>
AWS_S3_ENDPOINT=https://<cloudflare_account_id>.r2.cloudflarestorage.com
AWS_S3_FORCE_PATH_STYLE=true
AWS_S3_SKIP_ACL=true
AWS_S3_PUBLIC_URL=https://<pub-xxxx.r2.dev-or-custom-domain>

# LLM & Embeddings (Gemini free quota)
GOOGLE_AI_API_KEY=<gemini_api_key>
GOOGLE_AI_MODEL=gemini-2.5-flash
AI_CV_PARSE_PROVIDER=google
AI_INTERVIEW_PREP_PROVIDER=google
AI_EMBEDDING_ENABLED=true
AI_EMBEDDING_PROVIDER=google
GOOGLE_EMBEDDING_MODEL=gemini-embedding-001
AI_EMBEDDING_DIMENSIONS=768

# Auth
JWT_SECRET=<random-64-char-hex-secret>
JWT_EXPIRES_IN=7d
GOOGLE_CLIENT_ID=<google-oauth-client-id>
GOOGLE_CLIENT_SECRET=<google-oauth-client-secret>
GOOGLE_CALLBACK_URL=https://<your-railway-domain>.up.railway.app/api/auth/google/callback

# Resend SMTP
SMTP_HOST=smtp.resend.com
SMTP_PORT=465
SMTP_SECURE=true
EMAIL_USER=resend
EMAIL_PASSWORD=<re_resend_api_key>
MAIL_FROM=onboarding@resend.dev
MAIL_FROM_NAME=Resumate Demo
ADMIN_EMAIL=<your_email@example.com>
```

## 4. Known Constraints & Mitigations

1. **Railway Memory (Chromium / Puppeteer & Build):**
   - `backend/Dockerfile` installs Chromium and runs `npm run build` with `NODE_OPTIONS="--max_old_space_size=4096"`.
   - `docker-compose.prod.yml` recommends `1.5G` RAM limit (`512M` reservation). If Railway free-tier RAM is limited, builds or concurrent PDF exports can OOM.
2. **Supabase Free Inactivity Pause:**
   - Free Postgres projects pause after 7 days of inactivity. Keep a simple ping or manually unpause before demos.
3. **Resend Free Sending Restriction:**
   - Without a verified custom domain, Resend (`onboarding@resend.dev`) only sends to the account owner's email address.
4. **Cloudflare R2 Activation:**
   - Requires adding a payment method on file even though the free tier covers 10 GB storage and generous Class A/B operations.
5. **Sentry Not Installed Yet:**
   - No `@sentry/nestjs` or `@sentry/nextjs` packages exist in this repo. Adding them requires new npm packages (log in `docs/v2/log/DECISIONS.md` per repo rules). For now, `GlobalExceptionFilter` + `ADMIN_EMAIL` notifications remain active.

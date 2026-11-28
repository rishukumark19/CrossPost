# Multi-Account Social Media Command Center — Architecture & Execution Plan

## 1. Product Overview
A minimal, fast SaaS web application where creators, agencies, and businesses can connect **multiple social media accounts across multiple platforms** (Instagram, YouTube, X/Twitter, Facebook Pages) under one login and compose, schedule, and publish content from a single dashboard.

- **Zero user-facing API keys:** Users click **+ Connect Account**, authenticate via white-labeled OAuth, and manage everything visually.
- **Strict minimalism:** No bloated enterprise features, cluttered sidebars, or complex approval chains.
- **Zero/near-zero upfront cost:** Runs on Supabase Free Tier + Vercel Free Tier + Zernio Free Tier until paying customers join.

---

## 2. Tech Stack
- **Framework:** Next.js (App Router, TypeScript)
- **Styling & Icons:** Tailwind CSS + `lucide-react`
- **Database, Auth & Storage:** Supabase (`@supabase/supabase-js`, `@supabase/ssr`)
  - Auth: Email + Google OAuth
  - Database: PostgreSQL with strict Row-Level Security (RLS)
  - Storage: Public `post-media` bucket (45 MB client-side check + auto-cleanup after publish)
- **Social Media Backend:** Zernio REST API (`https://zernio.com/api/v1`) abstracted behind `src/lib/social-api.ts`
- **Billing (v1):** Razorpay (abstracted behind `/api/webhooks/billing` so Lemon Squeezy can be swapped in later for global Merchant-of-Record tax handling)
- **Hosting & CI/CD:** GitHub + Vercel (free tier, auto-deploy on push)

---

## 3. Database Schema (Supabase PostgreSQL + RLS)
1. **`profiles`**
   - `id` (`uuid`, PK, references `auth.users`)
   - `email` (`text`)
   - `plan_tier` (`'free' | 'starter' | 'pro'`, default `'free'`)
   - `max_accounts` (`int`, default `2`)
   - `subscription_status` (`text`)
   - `billing_customer_id` (`text`)
   - `created_at` (`timestamptz`)
   - *Trigger:* Auto-creates a `profiles` row on `auth.users` insert.

2. **`social_accounts`**
   - `id` (`uuid`, PK)
   - `user_id` (`uuid`, references `profiles.id`)
   - `platform` (`'instagram' | 'youtube' | 'x' | 'facebook'`)
   - `provider_account_id` (`text`, unique)
   - `account_name` (`text`)
   - `account_handle` (`text`)
   - `avatar_url` (`text`)
   - `is_active` (`boolean`, default `true`)
   - `created_at` (`timestamptz`)

3. **`oauth_states`**
   - `id` (`uuid`, PK)
   - `user_id` (`uuid`, references `profiles.id`)
   - `state_token` (`text`, unique)
   - `platform` (`text`)
   - `expires_at` (`timestamptz` — 10-minute TTL, deleted on callback)

4. **`posts`**
   - `id` (`uuid`, PK)
   - `user_id` (`uuid`, references `profiles.id`)
   - `content` (`text`)
   - `youtube_title` (`text`, nullable)
   - `media_urls` (`jsonb` — array of public Supabase Storage URLs)
   - `media_type` (`'text' | 'image' | 'video'`)
   - `target_account_ids` (`uuid[]`)
   - `scheduled_for` (`timestamptz`, nullable — `null` = immediate)
   - `status` (`'draft' | 'scheduled' | 'publishing' | 'published' | 'partial_failed' | 'failed'`)
   - `results` (`jsonb` — `{ [social_account_id]: { status, provider_post_id, error_message } }`)
   - `created_at` (`timestamptz`)

---

## 4. Core API Routes
- `GET /api/social/connect?platform=...` — Checks `max_accounts` limit, creates one-time `oauth_states` token, returns Zernio OAuth URL.
- `GET /api/social/callback` — Verifies `state_token`, exchanges callback for `provider_account_id`, saves to `social_accounts`.
- `DELETE /api/social/accounts/[id]` — Disconnects/removes a connected account.
- `POST /api/posts` — Validates account ownership, uploads/attaches media URLs, calls Zernio `createPost` (immediate or scheduled), saves `posts` + initial `results`.
- `DELETE /api/posts/[id]` — Cancels/deletes a scheduled post via Zernio + Supabase.
- `POST /api/webhooks/social` — Verifies Zernio webhook signature, updates `posts.status` & `posts.results`, and deletes `post-media` files once all targets are `published`.
- `POST /api/webhooks/billing` — Verifies Razorpay (or Lemon Squeezy) webhook signature and updates `profiles.plan_tier` & `profiles.max_accounts` (`free`: 2, `starter`: 10, `pro`: 30).

---

## 5. Execution Phases
- **Phase 1: Foundation & Database**
  - Create Supabase SQL migration (`profiles`, `social_accounts`, `oauth_states`, `posts`, RLS policies, `post-media` storage bucket).
  - Create `.env.example` and `src/lib/social-api.ts` (typed Zernio REST adapter).
- **Phase 2: Auth & Account Connection**
  - Supabase Auth (Email + Google OAuth) + middleware.
  - `/accounts` page with **+ Connect Instagram / YouTube / X / Facebook** and plan limit enforcement.
- **Phase 3: Unified Composer & Queue**
  - `/compose` view (multi-account selector, live platform character counters, 45 MB media uploader, Post Now / Schedule).
  - `/posts` view (Scheduled vs. Published/Failed tabs with per-account status badges and cancel action).
- **Phase 4: Webhooks, Cleanup & Billing**
  - `/api/webhooks/social` + automatic Supabase Storage cleanup.
  - Landing page + Pricing + `/api/webhooks/billing` (Razorpay).

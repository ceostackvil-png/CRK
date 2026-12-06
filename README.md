# CRK Law Chambers — Bilingual Legal Chambers Platform

Production-ready bilingual (English & Telugu) legal website, Private Client Portal, and Compliance-Gated Chambers Administration CMS for **CRK Law Chambers** (Vijayawada, Andhra Pradesh, India).

---

## Architecture Overview

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, GSAP + ScrollTrigger, Motion for React, Lucide Icons
- **Typography**: `Cormorant Garamond` (Editorial Display), `Manrope` (UI & Body), `Noto Sans Telugu` (Telugu script)
- **Database & ORM**: PostgreSQL + Prisma ORM (`prisma/schema.prisma`, migrations in `prisma/migrations/`)
- **Private Storage**: Private S3-compatible object storage (`@aws-sdk/client-s3`) with expiring signed download URLs and SHA-256 checksums, plus encrypted-at-rest local vault fallback (`./storage/private-vault`) for local development
- **Security & Auth**: HTTP-only signed JWT sessions backed by database `Session` records, `bcryptjs` password hashing, AES-256-GCM encrypted TOTP Multi-Factor Authentication, IP+email rate limiting, RBAC enforcement across 5 roles (`SUPER_ADMIN`, `ADVOCATE`, `LEGAL_STAFF`, `CONTENT_EDITOR`, `CLIENT`), and immutable `AuditLog` entries
- **Compliance**: Bar Council of India Rule 36 first-visit disclaimer gate, strict draft/review/approval publication workflow preventing unapproved content or demonstration data from appearing on public routes

---

## Local Development Setup

### 1. Prerequisites
- Node.js 20.18+
- PostgreSQL 15+ (or use the included local PostgreSQL runner via `embedded-postgres`)

### 2. Environment Configuration
Copy `.env.example` to `.env` and configure:
- `DATABASE_URL`
- `AUTH_JWT_SECRET` (64-char random hex in production)
- `MFA_ENCRYPTION_KEY` (32-byte key in production)
- `S3_*` credentials for private document storage (optional in local dev)
- `SMTP_*` credentials for transactional email (optional in local dev)

### 3. Start Local PostgreSQL, Migrate & Seed
```bash
# Terminal 1: Start local PostgreSQL cluster in .pgdata (port 54329)
npm run db:local

# Terminal 2: Generate Prisma client, apply migrations, and seed demo data
npx prisma migrate deploy
npm run db:seed
```

### 4. Start the Application
```bash
npm run dev
# Or for production testing:
npm run build && npm run start
```

---

## Private Demonstration Accounts (Development Only)

The seed script (`scripts/seed.mjs`) populates clearly labelled demonstration data (`isDemoData: true`) exclusively inside authenticated private portals:

| Role | Email | Initial Demo Password |
| :--- | :--- | :--- |
| Super Admin | `admin@crklawchambers.example` | `ChambersAdmin#2026!` |
| Principal Advocate | `advocate@crklawchambers.example` | `ChambersAdvocate#2026!` |
| Legal Staff | `staff@crklawchambers.example` | `ChambersStaff#2026!` |
| Content Editor | `editor@crklawchambers.example` | `ChambersEditor#2026!` |
| Demo Client | `client.demo@crklawchambers.example` | `ClientDemo#2026!` |

> **Important Security Notice**: Rotate or remove all demonstration accounts and demonstration case records before deploying to production.

---

## Routes Summary

### Public Bilingual Routes (`/` and `/te/...`)
- `/` & `/te` — 9-section editorial homepage
- `/about` & `/te/about` — The Chambers
- `/advocates` & `/advocates/[slug]` (+ `/te/...`) — Verified advocate profiles
- `/practice-areas` & `/practice-areas/[slug]` (+ `/te/...`) — Verified areas of practice
- `/insights` & `/insights/[slug]` (+ `/te/...`) — CRK Legal Journal (gated by advocate review)
- `/legal-library` & `/legal-library/[slug]` (+ `/te/...`) — Official external legal sources
- `/legal-updates` & `/te/legal-updates` — Statutory reference updates
- `/court-directory` & `/te/court-directory` — Vijayawada & Andhra Pradesh court directory
- `/contact`, `/disclaimer`, `/privacy-policy`, `/terms` (+ `/te/...`)
- `/sitemap.xml` & `/robots.txt`

### Private Authenticated Routes (`noindex, nofollow`)
- `/client/login`, `/client/dashboard`, `/client/cases`, `/client/cases/[id]`, `/client/documents`, `/client/calendar`, `/client/messages`, `/client/settings`
- `/admin/login`, `/admin/dashboard`

---

## Pre-Production Compliance & Deployment Checklist

1. **External Credentials Required**:
   - Managed PostgreSQL (`DATABASE_URL`) with automated daily backups
   - Private S3 bucket (`S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`) with Block Public Access enabled
   - Transactional SMTP (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`)
   - Google Search Console & Bing Webmaster verification tokens (`GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`)
2. **Professional Compliance Required Before Launch**:
   - Replace placeholder advocate particulars, enrolment number, office address, and telephone in `/admin/dashboard`
   - Review and verify which of the 14 Practice Areas are actively practised
   - Review and approve any CRK Legal Journal articles before setting status to `APPROVED`
   - Set `NEXT_PUBLIC_DEMO_MODE="false"` and delete demo records (`isDemoData = true`)

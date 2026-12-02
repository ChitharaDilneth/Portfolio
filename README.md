# Personal Career Portfolio Website

A full-stack personal career portfolio built for university undergraduates targeting software engineering internships and graduate roles. Features a minimalist black (`#111111`), white (`#FFFFFF`), and purple (`#8B5CF6`) split-screen design backed by **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **MongoDB Atlas + Mongoose**, **NextAuth.js**, **Framer Motion**, and **Cloudinary**.

## Features

- **Diagonal Split-Screen Hero**: High-contrast minimalist layout with floating tech icons, quick social links, CV download, and responsive mobile stacking.
- **Database-Driven Portfolio Sections**:
  - **About Me** (Bio, Education Summary, Ambitions, Technical Interests, Strengths, Goals + Focus Areas, Academics, Career Philosophy cards)
  - **Education** (Multiple records with status, GPA, dates, and academic achievements)
  - **Technical Skills** (Organised into 7 engineering categories without fabricated proficiency ratings)
  - **Featured Projects** (Category filters, featured toggle, quick-view modal, and dedicated `/projects/[slug]` pages)
  - **Certifications & Achievements** (Image & PDF credential preview lightbox + verification links)
  - **Experience & Activities** (Timeline layout; hidden cleanly when no records exist)
  - **Contact Section** (Two-column layout with validated form, honeypot & timing spam protection, rate limiting, and MongoDB persistence)
- **Protected Admin Dashboard (`/admin`)**:
  - Secured via NextAuth Credentials authentication (`bcryptjs` hashed passwords) + Next.js 16 `proxy.ts` route protection + server-side `getAdminSession()` enforcement on all mutating endpoints.
  - Manage Profile, About Me, Education, Skills, Projects, Certificates, Experience, Social Links, and Contact Messages.
  - File & image uploads via `/api/upload` (Cloudinary in production, validated MIME/magic bytes/file size).

## Project Structure

```text
app/
  page.tsx                 # Main portfolio landing page
  layout.tsx               # Fonts, metadata, providers
  about/, education/, skills/, projects/, certificates/, contact/
  projects/[slug]/         # Dedicated project detail page
  admin/                   # Protected Admin Dashboard & /admin/login
  api/                     # REST endpoints (auth, profile, CRUD, messages, upload, health)
components/                # Public UI sections & Admin components
lib/                       # MongoDB connection, NextAuth config, Zod validations, rate limit, Cloudinary
models/                    # 9 Mongoose schemas (Admin, Profile, Education, Skill, Project, Certificate, Experience, Message, SocialLink)
scripts/seed.ts            # Database seeding script
tests/                     # Automated MongoDB & API integration test suite
```

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

Required variables:

- `MONGODB_URI`: Your MongoDB Atlas connection string.
- `NEXTAUTH_SECRET`: Strong random secret (`openssl rand -base64 32`).
- `NEXTAUTH_URL`: `http://localhost:3000` locally, or your Vercel URL in production.
- `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`: Initial admin login credentials.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`: For cloud image/PDF uploads in production.

### 3. Seed Initial Data (Optional)

Creates the initial admin user and starter portfolio records in MongoDB Atlas:

```bash
npm run seed
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the public portfolio and [http://localhost:3000/admin](http://localhost:3000/admin) for the Admin Dashboard.

## Verification & Testing

```bash
npm test         # Run automated MongoDB + API CRUD + spam protection tests
npm run lint     # Run ESLint checks
npx tsc --noEmit # TypeScript strict check
npm run build    # Production build verification
```

## Deploying to Vercel

1. Push your repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Add all environment variables from `.env.example` in **Project Settings → Environment Variables** (ensure `NEXTAUTH_URL` matches your production domain and Cloudinary variables are set).
4. In MongoDB Atlas **Network Access**, allow Vercel IP access (`0.0.0.0/0` or Atlas Vercel integration).
5. Deploy!

# Project Dev Rush — Complete Project Workflow

> A full-stack learning platform built with **Next.js 16**, **Better Auth**, **Drizzle ORM**, **Neon Postgres**, and **shadcn/ui**.
> This document walks through every decision, every file, and every concept so that anyone — even a complete beginner — can understand the entire project.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack Explained](#2-tech-stack-explained)
3. [Architecture & High-Level Flow](#3-architecture--high-level-flow)
4. [Entity Relationship Diagram (ERD)](#4-entity-relationship-diagram-erd)
5. [Database Schema Deep Dive](#5-database-schema-deep-dive)
6. [Project Structure & File Map](#6-project-structure--file-map)
7. [Step-by-Step Build Process](#7-step-by-step-build-process)
   - [Step 1: Scaffold the Next.js Project](#step-1-scaffold-the-nextjs-project)
   - [Step 2: Set Up the Database (Neon + Drizzle)](#step-2-set-up-the-database-neon--drizzle)
   - [Step 3: Set Up Authentication (Better Auth)](#step-3-set-up-authentication-better-auth)
   - [Step 4: Build the API Routes](#step-4-build-the-api-routes)
   - [Step 5: Build the Pages & Components](#step-5-build-the-pages--components)
   - [Step 6: Form Validation with Zod](#step-6-form-validation-with-zod)
   - [Step 7: Admin Role-Based Access](#step-7-admin-role-based-access)
   - [Step 8: UI Polish & Animations](#step-8-ui-polish--animations)
8. [Authentication Flow (Detailed)](#8-authentication-flow-detailed)
9. [User Flows](#9-user-flows)
10. [API Reference](#10-api-reference)
11. [Deployment (Vercel)](#11-deployment-vercel)
12. [Environment Variables](#12-environment-variables)
13. [Key Concepts for Beginners](#13-key-concepts-for-beginners)

---

## 1. Project Overview

**Project Dev Rush** is a learning platform where:

- **Students** sign in with Google → browse available tracks (e.g., Web Dev, ML) → apply to join → get approved by admin → complete tasks by submitting GitHub/Kaggle links → get reviewed.
- **Admins** manage tracks, tasks, approve/reject track requests, and review submissions.

### Core Features

| Feature              | Description                                               |
| -------------------- | --------------------------------------------------------- |
| Google OAuth Sign-In | One-click sign-in using Google accounts                   |
| Track Management     | Admin creates tracks (like "Web Dev", "Machine Learning") |
| Track Requests       | Students apply to join tracks; admin approves/rejects     |
| Task Management      | Admin creates tasks inside tracks with deadlines          |
| Submission System    | Students submit GitHub/Kaggle/website links for each task |
| Submission Review    | Admin reviews and accepts/rejects with notes              |
| Role-Based Access    | `user` role for students, `admin` role for administrators |
| Dark/Light Theme     | Full theme support with `next-themes`                     |

---

## 2. Tech Stack Explained

### Next.js 16 (App Router)

Next.js is a **React framework** that adds:
- **Server-Side Rendering (SSR)**: Pages render on the server for faster load times.
- **App Router**: A file-based routing system where folders = URL paths.
- **API Routes**: Backend endpoints live alongside your frontend in `app/api/`.
- **Server Components**: React components that run on the server (no JS sent to browser).
- **Client Components**: Traditional React components that run in the browser (marked with `"use client"`).

```
app/
  page.tsx          →  renders at /
  dashboard/
    page.tsx        →  renders at /dashboard
  api/
    tracks/
      route.ts      →  API at /api/tracks
```

### Better Auth

Better Auth is a **modern authentication library** for Next.js that handles:
- Session management (who is logged in?)
- OAuth providers (Google, GitHub, etc.)
- Plugins (admin roles, 2FA, etc.)

**Why Better Auth over NextAuth?** Better Auth is newer, simpler, TypeScript-first, and has a built-in admin plugin for role management.

### Drizzle ORM

Drizzle is a **TypeScript ORM** (Object-Relational Mapper) that lets you:
- Define database tables as TypeScript objects
- Write type-safe queries (auto-complete, compile-time checks)
- Generate and run migrations

```typescript
// Instead of raw SQL:  SELECT * FROM user WHERE id = '123'
// You write:
const result = await db.select().from(user).where(eq(user.id, '123'));
```

### Neon Postgres

Neon is a **serverless PostgreSQL** database:
- Scales to zero (no charges when idle)
- Instant provisioning
- Works great with serverless platforms like Vercel
- Uses HTTP-based connections (perfect for edge/serverless functions)

### shadcn/ui

shadcn is **not a component library** — it's a collection of **copy-paste components** built on:
- Radix UI (accessibility primitives)
- Tailwind CSS (styling)
- You own the code — every component lives in your `components/ui/` folder.

### Zod

Zod is a **TypeScript-first schema validation** library:
```typescript
const schema = z.object({
  email: z.string().email(),    // Must be a valid email
  age: z.number().min(18),       // Must be 18+
});
```

### react-hook-form

A performant form library that integrates with Zod for validation without re-rendering the entire form on every keystroke.

---

## 3. Architecture & High-Level Flow

```
┌──────────────────────────────────────────────────────────┐
│                        BROWSER                            │
│                                                           │
│  ┌─────────┐  ┌───────────┐  ┌──────────┐  ┌──────────┐ │
│  │  Hero   │  │ Dashboard │  │  Track   │  │  Admin   │ │
│  │  Page   │  │   Page    │  │  Detail  │  │  Panel   │ │
│  └────┬────┘  └─────┬─────┘  └────┬─────┘  └────┬─────┘ │
│       │             │             │              │        │
│       └─────────────┼─────────────┼──────────────┘        │
│                     │             │                        │
│              ┌──────▼─────────────▼──────┐                │
│              │      API Routes           │                │
│              │   (app/api/...)           │                │
│              └──────────┬───────────────┘                 │
└─────────────────────────┼────────────────────────────────┘
                          │
                          │ HTTP
                          │
┌─────────────────────────▼────────────────────────────────┐
│                     SERVER                                │
│                                                           │
│  ┌──────────────┐  ┌────────────┐  ┌──────────────────┐  │
│  │  Better Auth │  │  Drizzle   │  │  Server Helpers  │  │
│  │  (auth.ts)   │  │  ORM       │  │  (auth-server)   │  │
│  └──────┬───────┘  └──────┬─────┘  └────────┬─────────┘  │
│         └─────────────────┼─────────────────┘             │
│                           │                               │
│                    ┌──────▼──────┐                         │
│                    │  Neon       │                         │
│                    │  Postgres   │                         │
│                    │  (Cloud DB) │                         │
│                    └─────────────┘                         │
└───────────────────────────────────────────────────────────┘
```

### Data Flow

1. **User visits page** → Next.js renders the page (server or client component)
2. **Client component fetches data** → calls `/api/...` endpoints
3. **API route authenticates** → checks session via Better Auth
4. **API route queries DB** → uses Drizzle ORM to read/write Neon Postgres
5. **Response sent back** → JSON data flows back to the component
6. **Component renders** → UI updates with the data

---

## 4. Entity Relationship Diagram (ERD)

```
┌──────────────────────┐
│        USER           │
├──────────────────────┤
│ id          (PK)      │
│ name                  │
│ email       (unique)  │
│ emailVerified         │
│ image                 │
│ role        (user/    │
│              admin)   │
│ banned                │
│ banReason             │
│ banExpires            │
│ createdAt             │
│ updatedAt             │
└──────┬──┬──┬─────────┘
       │  │  │
       │  │  │  1:N
       │  │  │
       │  │  ▼
       │  │  ┌─────────────────────┐
       │  │  │      SESSION         │
       │  │  ├─────────────────────┤
       │  │  │ id          (PK)    │
       │  │  │ token       (unique)│
       │  │  │ userId      (FK→User)│
       │  │  │ expiresAt           │
       │  │  │ ipAddress           │
       │  │  │ userAgent           │
       │  │  │ impersonatedBy     │
       │  │  └─────────────────────┘
       │  │
       │  │  1:N
       │  │
       │  ▼
       │  ┌─────────────────────┐
       │  │      ACCOUNT         │
       │  ├─────────────────────┤
       │  │ id          (PK)    │
       │  │ userId      (FK→User)│
       │  │ providerId  (google)│
       │  │ accountId           │
       │  │ accessToken         │
       │  │ refreshToken        │
       │  └─────────────────────┘
       │
       │
       │     1:N                          1:N
       │ ┌───────────────┐         ┌──────────────────┐
       ├─►  TRACK_REQUEST │         │      TRACK        │
       │ ├───────────────┤         ├──────────────────┤
       │ │ id       (PK) │    ┌───►│ id        (PK)   │
       │ │ userId   (FK) │    │    │ name              │
       │ │ trackId  (FK)─┼────┘    │ description       │
       │ │ status        │         │ image             │
       │ │  (pending/    │         └────────┬─────────┘
       │ │   accepted/   │                  │
       │ │   rejected)   │                  │ 1:N
       │ └───────────────┘                  │
       │                                    ▼
       │                          ┌──────────────────┐
       │                          │      TASK         │
       │                          ├──────────────────┤
       │                          │ id        (PK)   │
       │                          │ trackId   (FK)   │
       │         1:N              │ title             │
       │                          │ description       │
       └────────────┐             │ steps             │
                    │             │ image             │
                    ▼             │ deadline          │
          ┌─────────────────┐     └────────┬─────────┘
          │   SUBMISSION     │              │
          ├─────────────────┤              │ 1:N
          │ id       (PK)   │              │
          │ userId   (FK)───┘     ┌────────┘
          │ taskId   (FK)─────────┘
          │ githubLink       │
          │ kaggleLink       │
          │ websiteLink      │
          │ status           │
          │  (under_review/  │
          │   accepted/      │
          │   rejected)      │
          │ adminNote        │
          └─────────────────┘

  ┌──────────────────────┐
  │    VERIFICATION       │     (used internally by Better Auth
  ├──────────────────────┤      for email verification tokens)
  │ id          (PK)      │
  │ identifier            │
  │ value                 │
  │ expiresAt             │
  └──────────────────────┘
```

### Relationships Summary

| Relationship         | Type | Description                            |
| -------------------- | ---- | -------------------------------------- |
| User → Session       | 1:N  | One user can have many active sessions |
| User → Account       | 1:N  | One user can link multiple providers   |
| User → TrackRequest  | 1:N  | One user can request many tracks       |
| User → Submission    | 1:N  | One user can submit many tasks         |
| Track → TrackRequest | 1:N  | One track can have many applicants     |
| Track → Task         | 1:N  | One track contains many tasks          |
| Task → Submission    | 1:N  | One task can have many submissions     |

### Cascade Deletes

All foreign keys use `ON DELETE CASCADE`:
- Delete a **User** → all their sessions, accounts, track requests, and submissions are deleted
- Delete a **Track** → all its tasks and track requests are deleted
- Delete a **Task** → all its submissions are deleted

---

## 5. Database Schema Deep Dive

The schema is defined in `lib/db/schema.ts` using Drizzle's `pgTable` function:

### Auth Tables (managed by Better Auth)

These 4 tables are **required by Better Auth**. You define them, but Better Auth reads/writes to them automatically.

```typescript
// USER — stores all registered users
export const user = pgTable("user", {
  id: text("id").primaryKey(),              // UUID generated by Better Auth
  name: text("name").notNull(),             // From Google profile
  email: text("email").notNull().unique(),  // Google email
  emailVerified: boolean("email_verified"), // Is email confirmed?
  image: text("image"),                     // Google profile picture URL
  role: text("role").default("user"),       // "user" or "admin" (admin plugin)
  banned: boolean("banned").default(false), // Admin can ban users
  // ... timestamps
});

// SESSION — tracks who is currently logged in
export const session = pgTable("session", {
  id: text("id").primaryKey(),
  token: text("token").notNull().unique(),  // Session cookie value
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at"),       // When session expires
  // ...
});

// ACCOUNT — links users to OAuth providers
export const account = pgTable("account", {
  id: text("id").primaryKey(),
  providerId: text("provider_id"),   // "google"
  accountId: text("account_id"),     // Google's user ID
  userId: text("user_id").references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"), // Google's OAuth token
  // ...
});

// VERIFICATION — email verification tokens (internal)
export const verification = pgTable("verification", { /* ... */ });
```

### Application Tables (our business logic)

```typescript
// TRACK — learning tracks like "Web Dev", "ML", "App Dev"
export const track = pgTable("track", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  image: text("image"),  // Optional cover image URL
});

// TRACK_REQUEST — a student's application to join a track
export const trackRequest = pgTable("track_request", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => user.id),
  trackId: text("track_id").references(() => track.id),
  status: text("status").default("pending"),  // pending → accepted/rejected
});

// TASK — an assignment inside a track
export const task = pgTable("task", {
  id: text("id").primaryKey(),
  trackId: text("track_id").references(() => track.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  steps: text("steps"),           // Instructions for submission
  image: text("image"),           // Optional task image
  deadline: timestamp("deadline"), // Optional deadline
});

// SUBMISSION — a student's work submission for a task
export const submission = pgTable("submission", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => user.id),
  taskId: text("task_id").references(() => task.id),
  githubLink: text("github_link").notNull(),  // Required
  kaggleLink: text("kaggle_link"),            // Optional
  websiteLink: text("website_link"),          // Optional
  status: text("status").default("under_review"),
  adminNote: text("admin_note"),              // Admin's feedback
});
```

---

## 6. Project Structure & File Map

```
pdrsubmissiondemo/
│
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout (ThemeProvider, Navbar, Toaster)
│   ├── page.tsx                  # Landing page → renders <Hero />
│   ├── globals.css               # Global styles, theme tokens, animations
│   │
│   ├── dashboard/
│   │   └── page.tsx              # Student dashboard (accepted tracks grid)
│   │
│   ├── [trackId]/
│   │   ├── page.tsx              # Track detail (tasks grid)
│   │   └── [taskId]/
│   │       └── page.tsx          # Task detail + submission form/status
│   │
│   ├── admin/
│   │   └── page.tsx              # Admin panel (tabs: requests, tracks, submissions)
│   │
│   └── api/                      # Backend API routes
│       ├── auth/
│       │   └── [...all]/
│       │       └── route.ts      # Better Auth catch-all handler
│       │
│       ├── tracks/
│       │   └── route.ts          # GET all tracks
│       │   └── [trackId]/
│       │       └── tasks/
│       │           ├── route.ts          # GET tasks for a track
│       │           └── [taskId]/
│       │               └── route.ts      # GET single task
│       │
│       ├── track-requests/
│       │   └── route.ts          # GET user's requests, POST apply
│       │
│       ├── submissions/
│       │   └── route.ts          # GET user's submissions, POST submit
│       │
│       └── admin/
│           ├── tracks/
│           │   └── route.ts      # CRUD tracks (admin only)
│           ├── track-requests/
│           │   └── route.ts      # GET all requests, PATCH status
│           ├── submissions/
│           │   └── route.ts      # GET all submissions, PATCH review
│           └── tasks/
│               └── route.ts      # POST/DELETE tasks (admin only)
│
├── components/
│   ├── landing/
│   │   ├── Hero.tsx              # Hero section with shimmer text + gradient button
│   │   └── SocialIcons.tsx       # GitHub, LinkedIn, Instagram icons
│   │
│   ├── Navbar/
│   │   ├── Navbar.tsx            # Top nav with session-aware links
│   │   └── ThemeToggle.tsx       # Dark/light mode toggle
│   │
│   ├── dashboard/
│   │   ├── TrackCard.tsx         # Card for an accepted track
│   │   └── JoinTrackDialog.tsx   # Dialog to apply for tracks
│   │
│   ├── track/
│   │   └── TaskCard.tsx          # Card for a task with deadline badge
│   │
│   ├── submission/
│   │   ├── SubmissionForm.tsx    # Form with Zod + react-hook-form
│   │   └── SubmissionStatus.tsx  # Displays submission status + admin note
│   │
│   ├── admin/
│   │   ├── AdminTrackRequests.tsx  # Accept/reject track applications
│   │   ├── AdminTracks.tsx         # CRUD tracks + tasks
│   │   └── AdminSubmissions.tsx    # Review submissions
│   │
│   └── ui/                       # shadcn components (you own these)
│       ├── button.tsx
│       ├── card.tsx
│       ├── badge.tsx
│       ├── dialog.tsx
│       ├── tabs.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── textarea.tsx
│       ├── hover-border-gradient.tsx  # Aceternity UI component
│       └── ... (more shadcn components)
│
├── lib/
│   ├── db/
│   │   ├── index.ts              # Neon + Drizzle connection
│   │   └── schema.ts             # All table definitions
│   │
│   ├── auth.ts                   # Better Auth server config
│   ├── auth-client.ts            # Better Auth client hooks
│   ├── auth-server.ts            # Helper: getSession, requireAdmin
│   ├── validations.ts            # Zod schemas
│   └── utils.ts                  # cn() utility for Tailwind merging
│
├── drizzle.config.ts             # Drizzle Kit config (migrations)
├── .env                          # Environment variables (secrets!)
├── next.config.ts                # Next.js config (images etc.)
├── package.json                  # Dependencies
└── tsconfig.json                 # TypeScript config
```

---

## 7. Step-by-Step Build Process

### Step 1: Scaffold the Next.js Project

```bash
npx create-next-app@latest pdrsubmissiondemo --typescript --tailwind --app --eslint
cd pdrsubmissiondemo
```

This gives us the basic Next.js 16 project with:
- TypeScript support
- Tailwind CSS v4
- App Router enabled
- ESLint configured

Then install shadcn/ui:
```bash
npx shadcn@latest init
# Choose: New York theme, CSS variables, radix style
```

Add the UI components we need:
```bash
npx shadcn@latest add button card badge dialog tabs input label textarea separator sonner
```

---

### Step 2: Set Up the Database (Neon + Drizzle)

#### 2a. Create a Neon Database

1. Go to [neon.tech](https://neon.tech) and create a free account
2. Create a new project → get the connection string
3. Copy it to your `.env` file:

```env
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
```

#### 2b. Install Drizzle

```bash
npm install drizzle-orm @neondatabase/serverless
npm install -D drizzle-kit dotenv
```

#### 2c. Create the DB connection (`lib/db/index.ts`)

```typescript
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql, { schema });
```

**What's happening?**
- `neon()` creates a serverless HTTP connection to your Neon database
- `drizzle()` wraps it with the ORM, giving you type-safe query methods
- `schema` is passed so Drizzle knows about your tables

#### 2d. Define the Schema (`lib/db/schema.ts`)

(See [Section 5](#5-database-schema-deep-dive) for the full schema)

#### 2e. Configure Drizzle Kit (`drizzle.config.ts`)

```typescript
import { defineConfig } from "drizzle-kit";
import * as dotenv from "dotenv";

dotenv.config();

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
```

#### 2f. Push Schema to Database

```bash
npx drizzle-kit push
```

This reads your schema and creates/updates all the tables in Neon. No migration files needed for prototyping — `push` is perfect for development.

> **Tip:** Use `npx drizzle-kit generate` + `npx drizzle-kit migrate` for production migrations.

---

### Step 3: Set Up Authentication (Better Auth)

#### 3a. Install Better Auth

```bash
npm install better-auth
```

#### 3b. Get Google OAuth Credentials

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Go to **APIs & Services → Credentials → Create Credentials → OAuth 2.0 Client ID**
4. Set authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
5. Copy Client ID and Client Secret to `.env`:

```env
GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="GOCSPX-your-secret"
```

#### 3c. Create the Auth Server (`lib/auth.ts`)

```typescript
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins";
import { db } from "@/lib/db";
import * as schema from "@/lib/db/schema";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: "pg",    // PostgreSQL
    schema,            // Your Drizzle schema
  }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [admin()],  // Adds role management
});
```

**What's happening?**
- `betterAuth()` creates the auth instance
- `drizzleAdapter()` tells Better Auth to use our Drizzle DB for storing users/sessions
- `socialProviders.google` configures Google OAuth
- `plugins: [admin()]` adds the `role` field to users and admin utilities

#### 3d. Create the Auth API Route (`app/api/auth/[...all]/route.ts`)

```typescript
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);
```

This single catch-all route handles ALL auth endpoints:
- `POST /api/auth/sign-in/social` — initiate Google sign-in
- `GET /api/auth/callback/google` — handle Google callback
- `GET /api/auth/get-session` — get current session
- `POST /api/auth/sign-out` — sign out
- And many more...

#### 3e. Create the Auth Client (`lib/auth-client.ts`)

```typescript
import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: typeof window !== "undefined"
    ? window.location.origin
    : process.env.BETTER_AUTH_URL,
  plugins: [adminClient()],
});

export const { signIn, signOut, signUp, useSession } = authClient;
```

**Usage in components:**
```tsx
const { data: session } = useSession();  // Get current user
await signIn.social({ provider: "google" });  // Trigger Google sign-in
await signOut();  // Sign out
```

#### 3f. Create Server Helpers (`lib/auth-server.ts`)

```typescript
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

// Get current session (returns null if not logged in)
export async function getSession() {
  return await auth.api.getSession({ headers: await headers() });
}

// Throws error if not logged in
export async function requireSession() {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

// Throws error if not admin
export async function requireAdmin() {
  const session = await requireSession();
  if (session.user.role !== "admin") throw new Error("Forbidden");
  return session;
}
```

These are used in API routes to protect endpoints.

---

### Step 4: Build the API Routes

Each API route follows this pattern:

```typescript
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/auth-server";
import { someTable } from "@/lib/db/schema";

export async function GET() {
  try {
    // 1. Authenticate
    const session = await requireSession();

    // 2. Query database
    const results = await db
      .select()
      .from(someTable)
      .where(eq(someTable.userId, session.user.id));

    // 3. Return response
    return NextResponse.json(results);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
```

#### API Routes Summary

| Route                         | Method | Auth   | Description                             |
| ----------------------------- | ------ | ------ | --------------------------------------- |
| `/api/auth/[...all]`          | ALL    | Public | Better Auth catch-all                   |
| `/api/tracks`                 | GET    | User   | List all tracks                         |
| `/api/tracks/[id]/tasks`      | GET    | User   | List tasks in a track                   |
| `/api/tracks/[id]/tasks/[id]` | GET    | User   | Get single task details                 |
| `/api/track-requests`         | GET    | User   | Get my track applications               |
| `/api/track-requests`         | POST   | User   | Apply to join a track                   |
| `/api/submissions`            | GET    | User   | Get my submissions (filterable by task) |
| `/api/submissions`            | POST   | User   | Submit work for a task                  |
| `/api/admin/tracks`           | GET    | Admin  | List all tracks                         |
| `/api/admin/tracks`           | POST   | Admin  | Create a new track                      |
| `/api/admin/tracks`           | DELETE | Admin  | Delete a track                          |
| `/api/admin/tasks`            | POST   | Admin  | Create a new task                       |
| `/api/admin/tasks`            | DELETE | Admin  | Delete a task                           |
| `/api/admin/track-requests`   | GET    | Admin  | List all track applications             |
| `/api/admin/track-requests`   | PATCH  | Admin  | Accept/reject an application            |
| `/api/admin/submissions`      | GET    | Admin  | List all submissions with user info     |
| `/api/admin/submissions`      | PATCH  | Admin  | Accept/reject + add admin note          |

---

### Step 5: Build the Pages & Components

#### Page Architecture

```
"use client" pages (Client Components)
├── Use useSession() hook for auth state
├── Use useEffect() + fetch() for data loading
├── Use useState() for local state
└── Handle loading/error/empty states
```

**Why client components?** Because we need:
- `useSession()` — a React hook (hooks only work in client components)
- `useState`, `useEffect` — interactive state management
- `onClick` handlers — user interactions

#### Component Hierarchy

```
Layout (Server)
├── Navbar (Client — needs useSession)
│   ├── Logo + Home Link
│   ├── Admin Link (if admin)
│   ├── Dashboard Link (if signed in)
│   ├── Sign Out Button (if signed in)
│   └── ThemeToggle
│
├── Hero Page (Client)
│   ├── Shimmer Title + Animated Underline
│   ├── Description
│   ├── SocialIcons
│   └── HoverBorderGradient Sign-In Button
│
├── Dashboard Page (Client)
│   ├── Welcome Header
│   ├── TrackCard Grid (accepted tracks)
│   └── JoinTrackDialog (modal to apply)
│
├── Track Detail Page (Client)
│   ├── Track Header (image, name, description)
│   └── TaskCard Grid
│
├── Task Page (Client)
│   ├── Task Header (image, title, deadline)
│   ├── Steps Section
│   ├── SubmissionForm (if not submitted)
│   └── SubmissionStatus (if already submitted)
│
└── Admin Page (Client)
    └── Tabs
        ├── AdminTrackRequests — accept/reject applications
        ├── AdminTracks — CRUD tracks and tasks
        └── AdminSubmissions — review submissions
```

---

### Step 6: Form Validation with Zod

Forms are validated both client-side (instant feedback) and match the schema server-side.

```typescript
// lib/validations.ts
import { z } from "zod";

export const submissionSchema = z.object({
  githubLink: z.string()
    .url("Please enter a valid URL")
    .regex(/^https?:\/\/(www\.)?github\.com\/.+/, "Must be a valid GitHub URL"),
  kaggleLink: z.string()
    .url()
    .regex(/^https?:\/\/(www\.)?kaggle\.com\/.+/)
    .optional()
    .or(z.literal("")),   // Allow empty string
  websiteLink: z.string()
    .url()
    .optional()
    .or(z.literal("")),
});
```

**In the component:**
```tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { submissionSchema } from "@/lib/validations";

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(submissionSchema),  // Zod validates on submit
});

// In JSX:
<Input {...register("githubLink")} />
{errors.githubLink && <p className="text-destructive">{errors.githubLink.message}</p>}
```

---

### Step 7: Admin Role-Based Access

#### How roles work:

1. **Default role**: Every new user gets `role: "user"` (set in schema)
2. **Promote to admin**: Manually update the `role` column in Neon console, or use Better Auth's admin API
3. **Check role**: API routes use `requireAdmin()` helper
4. **UI check**: Components check `session.user.role === "admin"`

```typescript
// In API routes (server-side protection):
export async function GET() {
  const session = await requireAdmin();  // Throws 403 if not admin
  // ... admin-only logic
}

// In components (UI-level protection):
{session?.user?.role === "admin" && (
  <Link href="/admin">Admin Panel</Link>
)}

// In pages (redirect if not admin):
useEffect(() => {
  if (!isPending && (!session || session.user.role !== "admin")) {
    router.push("/dashboard");
  }
}, [session, isPending]);
```

**Security Note:** UI checks alone are NOT enough. Always protect API routes server-side with `requireAdmin()`. A malicious user could call your API directly.

---

### Step 8: UI Polish & Animations

#### Theme System

The app uses **CSS custom properties** (oklch colors) with dark/light variants:

```css
:root {
  --background: oklch(1 0 0);        /* White */
  --foreground: oklch(0.141 0.005 285.823);  /* Near-black */
  --accent: oklch(0.488 0.243 264.376);      /* Blue */
}

.dark {
  --background: oklch(0.141 0.005 285.823);  /* Near-black */
  --foreground: oklch(0.985 0 0);            /* Near-white */
  --accent: oklch(0.42 0.18 266);            /* Slightly different blue */
}
```

#### Modern Background Layers

Three layers are applied to `<body>` for a modern look:

1. **Dot Grid Pattern** (`bg-dot-pattern`) — subtle repeating dots
2. **Gradient Glows** (`bg-gradient-glow`) — accent-colored blobs via `::before`/`::after`
3. **Noise Texture** (`bg-noise`) — SVG noise overlay for depth

#### Animations

```css
/* Floating elements */
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-18px); }
}

/* Text shimmer on "SKEPSIS" */
@keyframes shimmer {
  0% { background-position: -200% center; }
  100% { background-position: 200% center; }
}

/* Glowing underline pulse */
@keyframes glow-line {
  0%, 100% { opacity: 0.4; transform: scaleX(0.6); }
  50% { opacity: 1; transform: scaleX(1); }
}
```

#### Aceternity UI Hover Border Gradient

The sign-in button uses a custom `HoverBorderGradient` component that creates an animated rotating gradient border using `motion` (framer-motion):

```tsx
<HoverBorderGradient
  onClick={handleSignIn}
  containerClassName="w-64"
  duration={1.5}
>
  Sign In
</HoverBorderGradient>
```

---

## 8. Authentication Flow (Detailed)

```
┌─────────┐         ┌──────────┐         ┌─────────┐         ┌──────────┐
│  User    │         │  Next.js │         │  Better │         │  Google  │
│  Browser │         │  App     │         │  Auth   │         │  OAuth   │
└────┬─────┘         └────┬─────┘         └────┬────┘         └────┬─────┘
     │                    │                    │                    │
     │ 1. Click "Sign In" │                    │                    │
     │───────────────────►│                    │                    │
     │                    │                    │                    │
     │  2. signIn.social  │                    │                    │
     │  ({ provider:      │                    │                    │
     │    "google" })      │                    │                    │
     │                    │ 3. POST            │                    │
     │                    │ /api/auth/         │                    │
     │                    │ sign-in/social     │                    │
     │                    │───────────────────►│                    │
     │                    │                    │                    │
     │                    │                    │ 4. Redirect to     │
     │  ◄─────────────────┼────────────────────┼───Google consent   │
     │  (302 redirect)    │                    │   screen           │
     │                    │                    │                    │
     │ 5. User consents   │                    │                    │
     │ on Google page     │                    │                    │
     │                    │                    │                    │
     │ 6. Google redirects│                    │                    │
     │  to callback URL   │                    │                    │
     │───────────────────►│                    │                    │
     │                    │ 7. GET /api/auth/  │                    │
     │                    │ callback/google    │                    │
     │                    │───────────────────►│                    │
     │                    │                    │ 8. Exchange code   │
     │                    │                    │  for tokens        │
     │                    │                    │───────────────────►│
     │                    │                    │                    │
     │                    │                    │ 9. Get user info   │
     │                    │                    │◄───────────────────│
     │                    │                    │                    │
     │                    │                    │ 10. Create/update  │
     │                    │                    │  user in DB        │
     │                    │                    │ 11. Create session │
     │                    │                    │  in DB             │
     │                    │                    │ 12. Set session    │
     │                    │                    │  cookie            │
     │                    │◄───────────────────│                    │
     │                    │                    │                    │
     │  13. Redirect to   │                    │                    │
     │   /dashboard       │                    │                    │
     │◄───────────────────│                    │                    │
     │                    │                    │                    │
     │ 14. useSession()   │                    │                    │
     │  returns user data │                    │                    │
     │◄──────────────────►│                    │                    │
```

---

## 9. User Flows

### Student Flow

```
Landing Page
    │
    ▼
Click "Sign In" → Google OAuth → Redirect to /dashboard
    │
    ▼
Dashboard Page (empty state)
    │
    ▼
Click "Join Track" → Dialog shows available tracks
    │
    ▼
Click "Apply" on a track → POST /api/track-requests
    │
    ▼
Wait for admin approval...
    │
    ▼
Admin approves → Track appears on Dashboard
    │
    ▼
Click "Visit Track" → /trackId → See tasks grid
    │
    ▼
Click "View Task" → /trackId/taskId → See task details + steps
    │
    ▼
Fill in GitHub link (+ optional Kaggle/Website) → Submit
    │
    ▼
See "Under Review" status with clock icon
    │
    ▼
Admin reviews → Status changes to "Accepted" ✅ or "Rejected" ❌
    │
    ▼
If rejected, see admin note explaining why
```

### Admin Flow

```
Sign in (must have role="admin" in DB)
    │
    ▼
Admin link appears in Navbar → Click → /admin
    │
    ▼
Tab 1: Track Requests
    ├── See list of pending applications
    ├── Click "Accept" or "Reject" for each
    └── Processed requests shown below

Tab 2: Tracks & Tasks
    ├── Click "Add Track" → Create track dialog
    ├── Click "Add Task" on a track → Create task dialog
    ├── Tasks listed under each track
    └── Delete tracks or tasks

Tab 3: Submissions
    ├── See pending submissions
    ├── Click "Review" → Review dialog
    │   ├── See student's GitHub/Kaggle/Website links
    │   ├── Add optional admin note
    │   └── Click "Accept" or "Reject"
    └── Processed submissions shown below
```

---

## 10. API Reference

### Public Endpoints

#### `GET /api/tracks`
Returns all tracks.

**Response:**
```json
[
  {
    "id": "abc123",
    "name": "Web Development",
    "description": "Learn full-stack web dev",
    "image": "https://...",
    "createdAt": "2026-01-15T..."
  }
]
```

### User Endpoints (require authentication)

#### `GET /api/tracks/[trackId]/tasks`
Returns tasks for a specific track.

#### `GET /api/tracks/[trackId]/tasks/[taskId]`
Returns a single task with full details (including steps).

#### `GET /api/track-requests`
Returns the current user's track applications (with track info joined).

#### `POST /api/track-requests`
Apply to join a track.

**Body:** `{ "trackId": "abc123" }`

#### `GET /api/submissions?taskId=xyz`
Returns the current user's submissions. Optional `taskId` filter.

#### `POST /api/submissions`
Submit work for a task.

**Body:**
```json
{
  "taskId": "xyz789",
  "githubLink": "https://github.com/user/repo",
  "kaggleLink": "https://kaggle.com/...",    // optional
  "websiteLink": "https://mysite.com"        // optional
}
```

### Admin Endpoints (require admin role)

#### `GET /api/admin/track-requests`
Returns all track requests (with user name/email and track name joined).

#### `PATCH /api/admin/track-requests`
Accept or reject a track request.

**Body:** `{ "requestId": "abc", "status": "accepted" }`

#### `POST /api/admin/tracks`
Create a new track.

**Body:** `{ "name": "ML Track", "description": "...", "image": "https://..." }`

#### `DELETE /api/admin/tracks`
Delete a track (cascades to tasks and submissions).

**Body:** `{ "trackId": "abc123" }`

#### `POST /api/admin/tasks`
Create a new task in a track.

**Body:**
```json
{
  "trackId": "abc123",
  "title": "Build a Portfolio",
  "description": "Create a personal portfolio site",
  "steps": "1. Design the layout\n2. Code in HTML/CSS\n3. Deploy on Vercel",
  "deadline": "2026-03-01T23:59:00"
}
```

#### `DELETE /api/admin/tasks`
Delete a task.

**Body:** `{ "taskId": "xyz789" }`

#### `GET /api/admin/submissions`
Returns all submissions with user info, task title, and track name.

#### `PATCH /api/admin/submissions`
Review a submission.

**Body:**
```json
{
  "submissionId": "sub123",
  "status": "accepted",        // or "rejected"
  "adminNote": "Great work!"   // optional
}
```

---

## 11. Deployment (Vercel)

### Steps

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/your-username/your-repo.git
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repo

3. **Set Environment Variables** in Vercel dashboard:
   ```
   DATABASE_URL=your-neon-connection-string
   BETTER_AUTH_SECRET=your-random-secret-key
   BETTER_AUTH_URL=https://your-app.vercel.app
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```

4. **Update Google OAuth redirect URI**
   - In Google Cloud Console, add:
   - `https://your-app.vercel.app/api/auth/callback/google`

5. **Deploy!** Vercel auto-builds and deploys on every push.

---

## 12. Environment Variables

| Variable               | Purpose                                | Example                                             |
| ---------------------- | -------------------------------------- | --------------------------------------------------- |
| `DATABASE_URL`         | Neon Postgres connection string        | `postgresql://user:pass@host/db?sslmode=require`    |
| `BETTER_AUTH_SECRET`   | Secret key for signing sessions/tokens | `any-random-32-char-string`                         |
| `BETTER_AUTH_URL`      | Base URL of your app                   | `http://localhost:3000` or `https://app.vercel.app` |
| `GOOGLE_CLIENT_ID`     | Google OAuth client ID                 | `123456.apps.googleusercontent.com`                 |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret             | `GOCSPX-...`                                        |

---

## 13. Key Concepts for Beginners

### What is an ORM?

An **Object-Relational Mapper** translates between your code and the database:

```
TypeScript Objects  ←→  SQL Queries  ←→  Database Tables
```

Instead of writing:
```sql
INSERT INTO track (id, name, description) VALUES ('abc', 'Web Dev', 'Learn web');
```

You write:
```typescript
await db.insert(track).values({ id: 'abc', name: 'Web Dev', description: 'Learn web' });
```

### What is OAuth?

**OAuth** lets users sign in with their existing accounts (Google, GitHub, etc.) without creating a new password. The flow:

1. Your app redirects users to Google
2. User consents to share their profile
3. Google sends back a code
4. Your server exchanges the code for user info
5. You create/update the user in your database

### What is a Session?

A **session** proves "this user is logged in." When a user signs in:

1. Server creates a session record in the database
2. Server sends a **cookie** to the browser
3. On every request, the browser sends the cookie
4. Server looks up the session → knows who the user is
5. When the user signs out, the session is deleted

### What are API Routes?

In Next.js, you can create **backend API endpoints** alongside your frontend:

```
app/api/tracks/route.ts  →  http://localhost:3000/api/tracks
```

The file exports functions named after HTTP methods:

```typescript
export async function GET() { /* handle GET requests */ }
export async function POST() { /* handle POST requests */ }
export async function PATCH() { /* handle PATCH requests */ }
export async function DELETE() { /* handle DELETE requests */ }
```

### What is `"use client"` vs Server Components?

- **Server Components** (default): Run on the server, can directly access the database, no JavaScript sent to the browser.
- **Client Components** (`"use client"`): Run in the browser, can use hooks (`useState`, `useEffect`), handle clicks and user input.

**Rule of thumb:** If it needs interactivity or hooks → `"use client"`. Otherwise, keep it as a server component.

### What is Tailwind CSS?

Tailwind is a **utility-first CSS framework**. Instead of writing CSS classes:

```css
.button { padding: 8px 16px; background: blue; border-radius: 8px; }
```

You write utility classes directly in HTML:

```html
<button class="px-4 py-2 bg-blue-500 rounded-lg">Click</button>
```

Common patterns used in this project:
- `text-sm md:text-base lg:text-lg` — responsive font sizing
- `bg-card` — uses CSS variable for theming
- `text-muted-foreground` — muted text that adapts to theme
- `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` — responsive grid
- `animate-[shimmer_3s_linear_infinite]` — custom animation

---

## Summary

This project demonstrates a complete full-stack application flow:

1. **Database Design** → Think about entities and relationships first
2. **Schema Definition** → Define tables with Drizzle (type-safe!)
3. **Authentication** → Better Auth handles OAuth, sessions, roles
4. **API Layer** → RESTful routes with proper auth guards
5. **Form Validation** → Zod schemas shared between client and could-be server
6. **UI Components** → shadcn for consistency, custom components for flair
7. **Responsive Design** → Tailwind breakpoints for mobile → desktop
8. **Theme Support** → CSS variables + next-themes for dark/light
9. **Deployment** → Vercel for hosting, Neon for serverless DB

Every piece fits together like LEGO — each layer is independent but connects cleanly to the next.

---

*Built with care. Happy coding!*

# Smart Bookmark App

A simple, real-time bookmark manager built with **Next.js (App Router)**, **Supabase** (Auth, Database, Realtime), and **Tailwind CSS**.

## Live URL

**Deployed on Vercel:** [https://your-app.vercel.app](https://your-app.vercel.app)
*(Replace with your actual Vercel URL after deployment)*

## Features

- **Google OAuth Authentication** — Sign up and log in using Google only (no email/password)
- **Add Bookmarks** — Save any URL with a custom title
- **Private Bookmarks** — Each user can only see and manage their own bookmarks (enforced via Row Level Security)
- **Real-time Sync** — Open two tabs; add a bookmark in one and it appears instantly in the other (powered by Supabase Realtime)
- **Delete Bookmarks** — Remove bookmarks with a single click
- **Dark Mode** — Toggle between light and dark themes
- **Responsive Design** — Works great on desktop and mobile

## Tech Stack

| Layer          | Technology                             |
| -------------- | -------------------------------------- |
| Framework      | Next.js 14 (App Router)                |
| Language       | TypeScript                             |
| Styling        | Tailwind CSS                           |
| Auth           | Supabase Auth (Google OAuth)           |
| Database       | Supabase PostgreSQL with RLS           |
| Real-time      | Supabase Realtime (Postgres CDC)       |
| Hosting        | Vercel                                 |

## Database Schema

```sql
CREATE TABLE bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);
```

### Row Level Security Policies

- **SELECT**: Users can only view their own bookmarks (`auth.uid() = user_id`)
- **INSERT**: Users can only create bookmarks for themselves (`auth.uid() = user_id`)
- **DELETE**: Users can only delete their own bookmarks (`auth.uid() = user_id`)

## Problems I Ran Into and How I Solved Them

### 1. Supabase Environment Variables Not Loading in Next.js

**Problem:** After setting up the Supabase client, the app threw errors because `process.env.NEXT_PUBLIC_SUPABASE_URL` was undefined during client-side rendering.

**Solution:** Next.js requires environment variables exposed to the browser to be prefixed with `NEXT_PUBLIC_`. I created a `.env.local` file with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. On Vercel, these are set in the project's Environment Variables settings.

### 2. Real-time Updates Across Tabs

**Problem:** Getting bookmarks to appear in real-time across multiple browser tabs without polling or page refresh.

**Solution:** Used Supabase Realtime's `postgres_changes` feature to subscribe to `INSERT` and `DELETE` events on the `bookmarks` table, filtered by the current user's ID. The subscription listens for changes and updates the local state immediately. I also added deduplication logic to prevent duplicate entries when the same tab that inserted the record also receives the realtime event.

### 3. Row Level Security (RLS) Configuration

**Problem:** Without RLS, any authenticated user could potentially read or modify other users' bookmarks through the Supabase client.

**Solution:** Enabled RLS on the `bookmarks` table and created three policies (SELECT, INSERT, DELETE) that all check `auth.uid() = user_id`. This ensures data privacy is enforced at the database level — even if the frontend code had a bug, the database would reject unauthorized access.

### 4. Google OAuth Redirect URL

**Problem:** After Google login, the user was being redirected to the wrong URL or getting a redirect mismatch error.

**Solution:** Configured the `redirectTo` option in the `signInWithOAuth` call to use `window.location.origin`, which dynamically adapts to whatever domain the app is hosted on (localhost in development, Vercel URL in production). Also needed to add the correct redirect URL in both the Supabase Authentication settings and the Google Cloud Console OAuth configuration.

### 5. Hydration Mismatch with Theme Provider in Next.js

**Problem:** Using `localStorage` to persist theme preference caused a React hydration mismatch error because the server renders "light" mode but the client might have "dark" stored.

**Solution:** Added a `mounted` state flag in the ThemeProvider. The component renders children without the theme context until after the first client-side render (`useEffect`), avoiding the hydration mismatch. The `suppressHydrationWarning` prop on the `<html>` tag also helps prevent warnings from the class attribute change.

### 6. URL Validation and Auto-Prefixing

**Problem:** Users might enter URLs without the `https://` protocol prefix, causing invalid URLs to be saved.

**Solution:** Added client-side validation that automatically prepends `https://` if the URL doesn't start with `http://` or `https://`. The URL is then validated using the `URL` constructor to ensure it's well-formed before saving.

### 7. Optimistic UI for Bookmark Deletion

**Problem:** When deleting a bookmark, there was a noticeable delay before the bookmark disappeared from the list because the app waited for the Supabase delete operation to complete.

**Solution:** Implemented optimistic updates — the bookmark is immediately removed from the local state before the API call completes. If the delete fails, the list is refetched to restore the correct state. This makes the UI feel instant and responsive.

### 8. Favicon Display for Bookmarks

**Problem:** Wanted to show website favicons next to each bookmark for better visual recognition, but favicons can fail to load for various reasons.

**Solution:** Used Google's favicon service (`https://www.google.com/s2/favicons?domain=...`) as a reliable proxy for fetching favicons. Added an `onError` handler that falls back to a generic globe icon if the favicon fails to load.

## Setup Instructions

### Prerequisites

- Node.js 18+ installed
- A Supabase project with Google OAuth enabled
- Google Cloud OAuth credentials (Client ID & Secret) configured in Supabase
- A Vercel account

### 1. Clone and Install

```bash
git clone https://github.com/your-username/smart-bookmarks.git
cd smart-bookmarks
npm install
```

### 2. Set Environment Variables

Create a `.env.local` file:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Create Database Table

Run this SQL in the Supabase SQL Editor:

```sql
CREATE TABLE IF NOT EXISTS bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bookmarks" ON bookmarks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own bookmarks" ON bookmarks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own bookmarks" ON bookmarks
  FOR DELETE USING (auth.uid() = user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;
```

### 4. Configure Google OAuth in Supabase

1. Go to Supabase Dashboard > Authentication > Providers > Google
2. Enable Google provider
3. Add your Google Client ID and Secret
4. Add redirect URL: `https://your-project.supabase.co/auth/v1/callback`

### 5. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Deploy to Vercel

1. Push the code to a GitHub repository
2. Go to [vercel.com](https://vercel.com) and import the repository
3. Add environment variables in Vercel project settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!

**Important:** After deploying, add your Vercel URL to:
- Supabase Authentication > URL Configuration > Site URL
- Supabase Authentication > URL Configuration > Redirect URLs
- Google Cloud Console > OAuth consent screen > Authorized redirect URIs

## Architecture Decisions

- **Next.js App Router**: Uses the modern App Router with `"use client"` directives for interactive components. The layout provides metadata and font loading server-side.
- **Client-side Supabase**: All database operations go directly from React components to Supabase using the JS client library. No custom API routes are needed since Supabase handles auth, data, and realtime.
- **Row Level Security**: Privacy is enforced at the database level, not in application code. This is more secure because even direct API calls to Supabase are filtered by the user's auth token.
- **Realtime via Postgres CDC**: Instead of polling or WebSocket-based custom solutions, Supabase's built-in Change Data Capture listens for database changes and pushes them to subscribed clients.
- **Optimistic Updates**: Bookmark deletion removes the item from the UI instantly before the server confirms, providing a snappy user experience.

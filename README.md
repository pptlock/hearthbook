# Hearthbook

A strictly private, single-owner personal bookshelf, reading journal, chapter bookmarking tool, and reading time tracker built with **Next.js**, **Turso (libSQL)**, **Drizzle ORM**, **Auth.js (Google OAuth)**, and **TipTap**.

## Features
- **Strictly Private Single-Owner Auth:** Only the verified Google account matching `ALLOWED_EMAIL` can sign in; all other Google accounts are rejected.
- **Anti-Scraping & No-Indexing:** Every route and API endpoint is locked behind auth, plus `robots.txt` (`Disallow: /` for `*` and AI crawlers) and `X-Robots-Tag: noindex, nofollow, noarchive, noai, noimageai`.
- **Live Book Search:** Search Google Books and Open Library live, or add custom books manually.
- **Self-Configurable Books & Clipboard Cover Paste:** Edit any book's title, author, pages, dates, or cover photo locally without affecting the live API. Paste cover images directly from your clipboard (`Ctrl+V` / `Cmd+V`).
- **Shelves & Custom Book Lists:** Organize by `Currently Reading`, `Want to Read`, `Read`, `Haven't Read`, `Paused / DNF`, or custom shelf statuses, plus themed Book Lists.
- **Chapter Notes & Bookmarks:** Record thoughts, quotes, and page numbers per chapter or part.
- **Spacious Rich Text Editor:** Headings, text size, text colors, highlight, bold, italic, underline, lists, blockquotes, and a "More Space" expand toggle.
- **Reading Time Tracker:** Live stopwatch timer and manual session logging.

## Setup (Turso + Google OAuth + Vercel)

1. **Create a Turso database** and copy your `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.
   *(Tables are created automatically on first request, or you can run `npx drizzle-kit push`.)*
2. **Create Google OAuth credentials** in Google Cloud Console:
   - Authorized redirect URI: `https://your-vercel-domain.vercel.app/api/auth/callback/google` (and `http://localhost:3000/api/auth/callback/google` for local dev).
3. **Set environment variables** (copy `.env.example` to `.env.local` locally, and add them in Vercel Project Settings):
   - `TURSO_DATABASE_URL`
   - `TURSO_AUTH_TOKEN`
   - `AUTH_SECRET` (`npx auth secret`)
   - `AUTH_GOOGLE_ID`
   - `AUTH_GOOGLE_SECRET`
   - `ALLOWED_EMAIL` (your exact Google email address)
   - `GOOGLE_BOOKS_API_KEY` (optional)
4. **Deploy to Vercel** from your GitHub repository.

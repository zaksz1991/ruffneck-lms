# RuffNeck Learn — Supabase confirmation redirect fallback fix

## Purpose

This small fix handles the case where Supabase confirmation returns to the allowed RuffNeck Learn site root instead of the requested `/auth/callback` path. The homepage forwards a returned PKCE `code` to the existing callback route. The callback exchanges the code, sets the session cookies, and uses the signup metadata to send free-course leads to their intended course claim page.

It does not change the shared Supabase Site URL and does not change the RuffNeck Connect or Social Hub redirect entries.

## Files in this overlay

- `src/app/page.tsx` — complete replacement based on the current homepage supplied by the project owner, retaining its lead magnet banner, hero, featured courses, and founder section. It adds root-level PKCE code forwarding.
- `src/app/auth/callback/route.ts` — complete replacement for the callback route. It retains safe internal `next` handling and adds metadata-based free-course routing when `next` is absent.

## Supabase Dashboard change

In **Authentication → URL Configuration → Redirect URLs**, add this exact entry:

`https://ruffneck-lms.vercel.app/`

Keep the existing entry:

`https://ruffneck-lms.vercel.app/auth/callback`

Do not change the shared **Site URL**. Do not remove the RuffNeck Connect or RuffNeck Social Hub entries. The exact root entry allows a browser-origin fallback from RuffNeck Learn to remain on the Learn domain.

## GitHub installation using the browser

1. Open `github.com/zaksz1991/ruffneck-lms`.
2. Open `src/app/page.tsx`, select Edit, replace the entire file with the supplied replacement, and commit.
3. Open `src/app/auth/callback/route.ts`, select Edit, replace the entire file with the supplied replacement, and commit.
4. Wait for the corresponding Vercel deployment to finish. Do not test against an older deployment.

## Test

1. In Supabase, add the exact root redirect URL above and save.
2. Open `https://ruffneck-lms.vercel.app/free-course` in a normal browser window.
3. Register a new test account with a different email address. Complete the signup from the Learn website, then open the confirmation email in the same browser profile where signup was started.
4. After confirming, the expected route is:

   `/auth/callback` → `/free-course/claim?course=ai-literacy` → `/courses/ai-literacy`

5. Confirm that the user is signed in and has an active enrollment for `ai-literacy`.

## Verification boundary

This overlay has been reviewed for the intended redirect and cookie-setting logic. It has not been run through the complete RuffNeck Learn TypeScript/Next.js production build, deployed to Vercel, or tested against the live Supabase project. Supabase's browser-origin fallback is documented behavior; whether the current project returns a PKCE `code` to the root URL must be confirmed with the new test signup.

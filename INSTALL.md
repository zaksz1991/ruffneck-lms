# RuffNeck Learn auth callback build fix v2

## Exact correction

The Vercel build failed because TypeScript could not infer the type of the `cookies` parameter in the Supabase SSR `setAll` callback.

The corrected callback is:

```ts
setAll(cookies: CookieToSet[]) {
  cookiesToSet.push(...cookies);
}
```

The file defines `CookieToSet` using Supabase's `CookieOptions` type. This patch preserves the existing callback behavior and only makes the callback parameter explicit.

## Install through GitHub

1. Open `zaksz1991/ruffneck-lms` on GitHub.
2. Open `src/app/auth/callback/route.ts` on the `main` branch.
3. Choose **Edit this file**.
4. Replace the entire file with the `route.ts` supplied in this ZIP.
5. Commit with message: `Fix auth callback cookie typing`.
6. Wait for Vercel to build that commit.

Do not replace `src/app/page.tsx` for this particular TypeScript error.

## Verification boundary

This change addresses the exact implicit-`any` error reported at `setAll(cookies)`. The supplied file has not been run through the complete RuffNeck Learn production build or tested against the live Supabase project in this environment. Confirm that Vercel proceeds past type checking before retesting email confirmation.

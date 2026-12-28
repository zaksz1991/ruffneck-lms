# RuffNeck Learn — Lesson Player & Learning Experience Upgrade v1

This is an implementation package containing actual application source files, a tested video URL parser, a scoped lesson-experience stylesheet and a narrowly scoped integration patch for the existing lesson page.

## Files to add

1. `src/lib/lesson-video.ts`
2. `src/components/learning/LessonVideoPlayer.tsx`
3. `src/components/learning/LessonVideoPlayer.module.css`
4. `src/app/learn/[courseSlug]/[lessonSlug]/layout.tsx`
5. `src/app/learn/[courseSlug]/[lessonSlug]/LessonExperience.module.css`

## One integration change in the existing page

File: `src/app/learn/[courseSlug]/[lessonSlug]/page.tsx`

The existing page is 1,211 lines. Do not replace the full file. Make these two exact changes in GitHub's editor:

### A. Add one import

Add this line with the other imports at the top:

```tsx
import { LessonVideoPlayer } from "@/components/learning/LessonVideoPlayer";
```

### B. Replace the existing video link block

Find the `{lesson.video_url && (` section containing the `Watch video ↗` anchor (currently around lines 978–999). Replace that entire conditional section with:

```tsx
{lesson.video_url && (
  <LessonVideoPlayer
    source={lesson.video_url}
    title={lesson.title}
  />
)}
```

The exact unified diff is also supplied as `INTEGRATION-PATCH.patch`.

## What this upgrade does

- Embeds YouTube videos using the privacy-enhanced `youtube-nocookie.com` host.
- Embeds Vimeo videos using the official Vimeo player host.
- Plays direct MP4, M4V, WebM, OGV and OGG video URLs with native browser controls.
- Uses a safe external-link fallback for other HTTPS hosts; it does not iframe arbitrary domains.
- Rejects `javascript:`, `data:`, credential-bearing URLs and insecure arbitrary HTTP URLs.
- Upgrades HTTP YouTube/Vimeo URLs to HTTPS.
- Adds a nested lesson-route layout and scoped CSS module, without editing the 28k-line global stylesheet.
- Corrects mobile curriculum behaviour by removing the nested fixed-height scrolling list below 900px.
- Improves reading width, body typography, headings, tables, code blocks, images, resources, focus indicators and touch target sizing.
- Preserves all Supabase data queries, enrollment checks, completion tracking, curriculum navigation and lesson content.

## GitHub installation order

1. Add the five source files listed above at their exact paths.
2. Edit `src/app/learn/[courseSlug]/[lessonSlug]/page.tsx` using the two small changes above.
3. Commit with: `Upgrade lesson player and responsive learning experience`.
4. Check the Vercel deployment and inspect its complete build log.

## Test cases included

`tests/lesson-video.test.cjs` covers YouTube watch/short/embed URLs, Vimeo, direct video files, unknown HTTPS providers and rejected unsafe URLs. The test file expects the TypeScript helper to be compiled to `compiled/lesson-video.js`; the command used for the verification run is recorded in `AUDIT-RESULTS.txt`.

## Important scope boundary

This package does not claim to sanitise stored lesson HTML. The current page renders `lesson.content_html` with `dangerouslySetInnerHTML`. A safe sanitisation change should be implemented at the authoring/save boundary using a maintained allowlist sanitizer and checked against existing lesson content. This package deliberately avoids a brittle regular-expression HTML sanitizer and does not alter the stored course material.

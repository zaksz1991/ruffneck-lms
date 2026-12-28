# RuffNeck Learn — Assessment Result Detail Scoring Integration v1

## Scope

This is the next assessment-results correction after the overview-page integration guide. It updates only:

`src/app/student/assessment/results/[attemptId]/page.tsx`

It reuses the existing shared helper:

`src/lib/assessment-results-scoring.ts`

Do not add another scoring utility, test suite, migration, or dependency. Do not replace the full 1,774-line page; make the focused edits below in GitHub's web editor.

## 1. Add the helper import

At the top of the file, add this import below the existing imports:

```tsx
import {
  formatAssessmentDuration,
  formatAssessmentPercentage,
  normalizeAssessmentAttempt,
} from "@/lib/assessment-results-scoring";
```

## 2. Remove duplicate local scoring and duration functions

Delete the complete local function:

```tsx
function calculatePercentage(attempt: AssessmentAttempt): number {
  // ...
}
```

It starts immediately after the `Course` type and ends immediately before `formatDate()`.

Also delete the complete local `formatDuration(seconds: number | null)` function. Keep `formatDate()`, `formatPoints()`, `getQuestionText()`, and `parseOptions()`.

## 3. Normalize the attempt using the shared helper

Find:

```tsx
  const percentage = calculatePercentage(attempt);
  const passed = percentage >= 70;
```

Replace it with:

```tsx
  const normalizedAttempt = normalizeAssessmentAttempt(attempt);
  const percentage = normalizedAttempt.percentage;
  const passed = percentage !== null && percentage >= 70;
```

This makes the saved `assessment_attempts.score` the canonical percentage. Invalid or missing results remain unavailable rather than becoming a false 0% failure.

## 4. Update the score banner

Find the banner class expression:

```tsx
className={`rn-detail-score-banner ${
  passed
    ? "rn-detail-banner-passed"
    : "rn-detail-banner-failed"
}`}
```

Replace it with:

```tsx
className={`rn-detail-score-banner ${
  percentage === null
    ? "rn-detail-banner-unavailable"
    : passed
      ? "rn-detail-banner-passed"
      : "rn-detail-banner-failed"
}`}
```

Find the score output:

```tsx
{percentage}%
```

Replace it with:

```tsx
{formatAssessmentPercentage(percentage)}
```

Find the banner description conditional:

```tsx
{passed
  ? "You reached the passing threshold for this assessment."
  : "Your score is below the 70% passing threshold."}
```

Replace it with:

```tsx
{percentage === null
  ? "A valid score was not recorded for this attempt."
  : passed
    ? "You reached the passing threshold for this assessment."
    : "Your score is below the 70% passing threshold."}
```

## 5. Update the banner status badge

Replace the class expression inside `rn-detail-status-badge` with:

```tsx
className={`rn-detail-status-badge ${
  percentage === null
    ? "rn-detail-status-unavailable"
    : passed
      ? "rn-detail-status-passed"
      : "rn-detail-status-failed"
}`}
```

Replace its icon expression:

```tsx
{passed ? "✓" : "!"}
```

with:

```tsx
{percentage === null ? "i" : passed ? "✓" : "!"}
```

Replace its label expression:

```tsx
{passed ? "Assessment Passed" : "Not Passed"}
```

with:

```tsx
{percentage === null
  ? "Score unavailable"
  : passed
    ? "Assessment Passed"
    : "Not Passed"}
```

## 6. Update the sidebar summary

Replace:

```tsx
<strong>{percentage}%</strong>
```

with:

```tsx
<strong>{formatAssessmentPercentage(percentage)}</strong>
```

Replace the final-status class expression:

```tsx
className={
  passed
    ? "rn-detail-summary-passed"
    : "rn-detail-summary-failed"
}
```

with:

```tsx
className={
  percentage === null
    ? "rn-detail-summary-unavailable"
    : passed
      ? "rn-detail-summary-passed"
      : "rn-detail-summary-failed"
}
```

Replace:

```tsx
{passed ? "Passed" : "Not passed"}
```

with:

```tsx
{percentage === null
  ? "Unavailable"
  : passed
    ? "Passed"
    : "Not passed"}
```

## 7. Use the shared duration formatter

Find:

```tsx
{formatDuration(attempt.time_spent_seconds)}
```

Replace it with:

```tsx
{formatAssessmentDuration(attempt.time_spent_seconds)}
```

## 8. Add neutral styles for unavailable scores

Inside the page's existing `<style>{` block`, add these three rules next to their matching existing rules:

After `.rn-detail-banner-failed`:

```css
.rn-detail-banner-unavailable {
  border-top: 3px solid #94a3b8;
}
```

After `.rn-detail-status-failed`:

```css
.rn-detail-status-unavailable {
  background: #eef2f6;
  color: #475569;
}
```

After `.rn-detail-summary-failed`:

```css
.rn-detail-summary-unavailable {
  color: #475569;
}
```

## 9. Commit

Suggested commit message:

`Normalize individual assessment result details`

## 10. Verify after deployment

After Vercel reports a successful production build:

1. Sign in as a student and open a completed attempt from `/student/assessment/results`.
2. For a legacy row where `score = 100` and points are `0/0`, the detail page must show `100%`, not `0%` or `Unavailable`.
3. If `score` is missing and `earned_points = 7`, `total_points = 10`, it should show `70%`.
4. If `score = 833`, it should show `Unavailable` / `Score unavailable`, not `833%`, `0%`, or `Not Passed`.
5. A missing or zero duration should show `Not recorded`.
6. Confirm another student's attempt remains inaccessible (the existing `student_id = user.id` filter must remain untouched).
7. Confirm question review, explanations, answer options, points, retake links, and responsive layout still render.

This change only affects display normalization. It does not modify stored assessment attempts or change grading rules.

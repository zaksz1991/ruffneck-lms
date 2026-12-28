# RuffNeck Learn — Assessment Results Scoring Integration v1

## Purpose

Integrate the already-present shared scoring utility into the student assessment-results overview. This closes a live integration gap: the shared utility exists in `src/lib/assessment-results-scoring.ts`, but the current results page still contains its own older `calculatePercentage()` function.

This is a focused GUI-edit update. It does not replace the entire 1,571-line results page and does not touch unrelated layout or styles.

## File to edit

`src/app/student/assessment/results/page.tsx`

The shared helper and regression tests are already present in the repository:

- `src/lib/assessment-results-scoring.ts`
- `tests/assessment-results-scoring.test.mjs`

Do not add duplicate copies of either file.

## 1. Add the shared helper import

At the top of `page.tsx`, after the existing imports, add:

```tsx
import {
  formatAssessmentDuration,
  formatAssessmentPercentage,
  normalizeAssessmentAttempt,
  summarizeAssessmentAttempts,
} from "@/lib/assessment-results-scoring";
```

## 2. Remove the duplicate percentage function

Delete the entire local `calculatePercentage(attempt: AssessmentAttempt): number` function. It begins immediately after the `Course` type and ends just before `formatDate()`.

Keep `formatDate()` and `formatPoints()`.

## 3. Remove the duplicate duration function

Delete the entire local `formatDuration(seconds: number | null)` function. The page will use `formatAssessmentDuration()` from the shared helper instead.

## 4. Replace the summary calculation

Find this existing block:

```tsx
  const percentages = attempts.map(calculatePercentage);

  const averageScore =
    percentages.length > 0
      ? Math.round(
          percentages.reduce((sum, value) => sum + value, 0) /
            percentages.length
        )
      : 0;

  const bestScore =
    percentages.length > 0 ? Math.max(...percentages) : 0;
  const passedAttempts = percentages.filter(
    (score) => score >= 70
  ).length;
```

Replace it with:

```tsx
  const assessmentSummary = summarizeAssessmentAttempts(attempts);
  const averageScore = assessmentSummary.averageScore;
  const bestScore = assessmentSummary.bestScore;
  const passedAttempts = assessmentSummary.passedCount;
  const validAttemptCount = assessmentSummary.validAttemptsCount;
  const passingRate =
    validAttemptCount > 0
      ? Math.round((passedAttempts / validAttemptCount) * 100)
      : null;
```

Invalid or missing scores are now excluded from the average, best score, and passing-rate denominator. They are not silently converted to 0%.

## 5. Update the average-score card

Find the first summary-card output:

```tsx
{averageScore}%
```

Replace it with:

```tsx
{averageScore === null ? "Unavailable" : `${averageScore}%`}
```

In the progress-fill style immediately below it, change:

```tsx
style={{ width: `${averageScore}%` }}
```

to:

```tsx
style={{ width: `${averageScore ?? 0}%` }}
```

## 6. Update the best-score card

Find:

```tsx
{bestScore}%
```

Replace it with:

```tsx
{bestScore === null ? "Unavailable" : `${bestScore}%`}
```

## 7. Normalize each assessment row

Inside `attempts.map((attempt) => { ... })`, find:

```tsx
const percentage = calculatePercentage(attempt);
const passed = percentage >= 70;
```

Replace it with:

```tsx
const normalized = normalizeAssessmentAttempt(attempt);
const percentage = normalized.percentage;
const passed = percentage !== null && percentage >= 70;
```

Then find the score text:

```tsx
{percentage}%
```

Replace it with:

```tsx
{formatAssessmentPercentage(percentage)}
```

Find the status label's conditional text:

```tsx
{passed ? "Passed" : "Not passed"}
```

Replace it with:

```tsx
{percentage === null
  ? "Score unavailable"
  : passed
    ? "Passed"
    : "Not passed"}
```

Find the footer note conditional:

```tsx
{passed
  ? "You reached the passing threshold."
  : "Review your answers to improve."}
```

Replace it with:

```tsx
{percentage === null
  ? "A valid score was not recorded for this attempt."
  : passed
    ? "You reached the passing threshold."
    : "Review your answers to improve."}
```

## 8. Replace duration formatting

Find:

```tsx
{formatDuration(
  attempt.time_spent_seconds
)}
```

Replace it with:

```tsx
{formatAssessmentDuration(attempt.time_spent_seconds)}
```

## 9. Update the sidebar progress summary

Find the sidebar average output:

```tsx
<strong>{averageScore}%</strong>
```

Replace it with:

```tsx
<strong>
  {averageScore === null ? "Unavailable" : `${averageScore}%`}
</strong>
```

In its progress-fill style, replace:

```tsx
width: `${averageScore}%`,
```

with:

```tsx
width: `${averageScore ?? 0}%`,
```

For passing rate, replace the existing expression that divides `passedAttempts` by `attempts.length` with:

```tsx
<strong>
  {passingRate === null ? "Unavailable" : `${passingRate}%`}
</strong>
```

Replace the corresponding progress-fill width expression with:

```tsx
width: `${passingRate ?? 0}%`,
```

## 10. Commit

Suggested commit message:

`Integrate canonical assessment score normalization`

Do not modify the Supabase records. Do not divide the stored `score` field by `total_questions`. The helper treats a valid stored `score` as the canonical percentage and only derives a percentage from points when the stored score is absent and `total_points` is positive.

## Verification

After committing:

1. Confirm Vercel completes a production build.
2. Open `/student/assessment/results` using a student account.
3. Verify the legacy 100, 100, and 92 score rows display as 100%, 100%, and 92% even where legacy point totals are 0/0.
4. Verify rows with invalid or missing score data display `Unavailable` / `Score unavailable`, not `0%` / `Not passed`.
5. Verify zero legacy durations display `Not recorded`.

This update only integrates the assessment-results overview. The individual result-detail route is not changed by this package because its current source was not verified in this audit. Do not mark that detail route fixed until it is inspected and updated separately.

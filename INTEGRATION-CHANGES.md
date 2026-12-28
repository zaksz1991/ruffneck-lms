# Assessment score integrity integration

This package includes actual TypeScript source and regression tests. It is not a documentation-only archive.

## Included source

- `src/lib/assessment-results.ts` — canonical score normalization, pass/fail classification, duration/points formatting, and aggregate statistics.
- `tests/assessment-results.test.ts` — dependency-free regression assertions.

## Required integration into the two existing result pages

The existing pages are large (1,500+ lines). They should not be wholesale-replaced. Apply the following targeted source edits using the GitHub web editor.

### A. Results list

File: `src/app/student/assessment/results/page.tsx`

1. Add this import below the existing imports:

```ts
import {
  formatAssessmentDuration,
  formatAssessmentPoints,
  getAssessmentPercentage,
  getAssessmentStatus,
  summarizeAssessmentResults,
} from "@/lib/assessment-results";
```

2. Delete the page-local `calculatePercentage` function (currently lines 21–68), `formatDuration` (currently lines 84–100), and `formatPoints` (currently lines 101–113). Keep `formatDate`.

3. Replace the current statistics calculation beginning with `const percentages = attempts.map(calculatePercentage);` with:

```ts
const summary = summarizeAssessmentResults(attempts);
const { averageScore, bestScore, passedAttempts, passingRate } = summary;
```

4. In the attempt-card map, replace:

```ts
const percentage = calculatePercentage(attempt);
const passed = percentage >= 70;
```

with:

```ts
const percentage = getAssessmentPercentage(attempt);
const status = getAssessmentStatus(percentage);
```

5. Replace the score/status block with:

```tsx
<div
  className={`rn-social-score ${
    status === "passed"
      ? "rn-score-passed"
      : status === "not-passed"
        ? "rn-score-failed"
        : ""
  }`}
>
  {percentage === null ? "—" : `${percentage}%`}
</div>
<span
  className={`rn-social-status ${
    status === "passed"
      ? "rn-status-passed"
      : status === "not-passed"
        ? "rn-status-failed"
        : ""
  }`}
>
  <span aria-hidden="true">
    {status === "passed" ? "✓" : status === "not-passed" ? "!" : "?"}
  </span>
  {status === "passed"
    ? "Passed"
    : status === "not-passed"
      ? "Not passed"
      : "Unavailable"}
</span>
```

6. Replace the footer note conditional with:

```tsx
{status === "passed"
  ? "You reached the passing threshold."
  : status === "not-passed"
    ? "Review your answers to improve."
    : "A reliable score is not available for this attempt."}
```

7. Replace the old duration and points calls with:

```tsx
{formatAssessmentPoints(attempt.earned_points, attempt.total_points)}
{formatAssessmentDuration(attempt.time_spent_seconds)}
```

8. Update the summary-card output values:

- Average score: `{averageScore === null ? "—" : `${averageScore}%`}`
- Average progress width: `averageScore ?? 0`
- Highest score: `{bestScore === null ? "—" : `${bestScore}%`}`
- Passing rate text: `{passingRate === null ? "—" : `${passingRate}%`}`
- Passing rate progress width: `passingRate ?? 0`

The denominator for passing rate is now only attempts with valid scores. Unscored records remain included in the completed-attempt count but are not counted as passes or failures.

### B. Individual assessment result

File: `src/app/student/assessment/results/[attemptId]/page.tsx`

1. Add this import below the existing imports:

```ts
import {
  formatAssessmentDuration,
  formatAssessmentPoints,
  getAssessmentPercentage,
  getAssessmentStatus,
} from "@/lib/assessment-results";
```

2. Delete the page-local `calculatePercentage`, `formatDuration`, and `formatPoints` functions. Keep `formatDate`, `getQuestionText`, and `parseOptions`.

3. Replace:

```ts
const percentage = calculatePercentage(attempt);
const passed = percentage >= 70;
```

with:

```ts
const percentage = getAssessmentPercentage(attempt);
const status = getAssessmentStatus(percentage);
const passed = status === "passed";
```

4. In the score banner, use three states rather than treating every unknown score as a failure:

- Banner class modifier: passed -> `rn-detail-banner-passed`; not-passed -> `rn-detail-banner-failed`; unavailable -> no modifier.
- Score: `{percentage === null ? "—" : `${percentage}%`}`
- Description: passed -> existing passed message; not-passed -> existing below-threshold message; unavailable -> `A reliable score is not available for this attempt.`
- Status badge modifier: passed -> `rn-detail-status-passed`; not-passed -> `rn-detail-status-failed`; unavailable -> no modifier.
- Status label: `Assessment Passed`, `Not Passed`, or `Unavailable`, according to status.

5. In the Assessment Summary card, show `—` when `percentage === null` and show `Unavailable` for final status. Do not apply the failed-status CSS class to unavailable results.

6. Replace duration and points calls with:

```tsx
{formatAssessmentDuration(attempt.time_spent_seconds)}
{formatAssessmentPoints(earnedPoints, totalPoints)}
```

## Data compatibility note

The `score` column is ambiguous for older rows. The existing source treats values from 0 to 100 as percentages before trying the raw-count fallback. This integration preserves that ordering rather than guessing that a stored value such as `7` means 7 out of 10. Newer rows with valid `earned_points` and `total_points` use the points ratio first.

## Verification boundary

The helper and its regression assertions were compiled under TypeScript strict mode and executed with Node. The two Next.js page files have not yet been edited in the repository, and the full Next.js production build has not been run. Do not treat the feature as integrated until both page edits are committed and Vercel builds successfully.

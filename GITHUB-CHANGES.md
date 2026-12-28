# Exact GitHub editor changes — Assessment Score Integrity

These edits are for the current GitHub `main` versions of the two assessment result pages. Add the shared utility first, then edit both pages. Do not replace either 1,500+ line page with a partial file.

## 1. Add the shared helper

Create `src/lib/assessment-results.ts` and use the included file `src/lib/assessment-results.ts`.

## 2. Results dashboard: `src/app/student/assessment/results/page.tsx`

### A. Add this import below the existing Supabase import

```ts
import {
  formatAssessmentDuration,
  formatAssessmentPoints,
  getAssessmentPercentage,
  getAssessmentStatus,
  summarizeAssessmentResults,
} from "@/lib/assessment-results";
```

### B. Remove the page-local `calculatePercentage`, `formatDuration`, and `formatPoints` functions

Keep `formatDate`. The shared helper replaces the deleted functions.

### C. Replace the block beginning `const percentages = attempts.map(calculatePercentage);`

Replace the old percentage, average, best-score, and passed-attempt calculations with:

```ts
const summary = summarizeAssessmentResults(attempts);
const { averageScore, bestScore, passedAttempts, passingRate } = summary;
```

### D. Update the summary cards

Replace the average score output with:

```tsx
{averageScore === null ? "—" : `${averageScore}%`}
```

Replace its progress width with:

```tsx
style={{ width: `${averageScore ?? 0}%` }}
```

Replace the highest-score output with:

```tsx
{bestScore === null ? "—" : `${bestScore}%`}
```

There are two average-score outputs and two average-score progress bars on the page (top summary card and sidebar). Update both occurrences.

### E. Inside `attempts.map`, replace the local score variables

Replace:

```ts
const percentage = calculatePercentage(attempt);
const passed = percentage >= 70;
```

with:

```ts
const percentage = getAssessmentPercentage(attempt);
const status = getAssessmentStatus(percentage);
```

### F. Replace the result score and status block

Replace the existing `rn-social-score-block` contents with:

```tsx
<div className="rn-social-score-block">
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
</div>
```

### G. Replace points and duration calls

```tsx
{formatAssessmentPoints(attempt.earned_points, attempt.total_points)}
```

```tsx
{formatAssessmentDuration(attempt.time_spent_seconds)}
```

### H. Replace the footer note conditional

```tsx
{status === "passed"
  ? "You reached the passing threshold."
  : status === "not-passed"
    ? "Review your answers to improve."
    : "A reliable score is not available for this attempt."}
```

### I. Replace the passing-rate calculation in the sidebar

Use this for the text value:

```tsx
{passingRate === null ? "—" : `${passingRate}%`}
```

Use this for the progress-bar width:

```tsx
style={{ width: `${passingRate ?? 0}%` }}
```

The denominator is now the number of attempts with valid scores, not every completed attempt.

## 3. Individual result: `src/app/student/assessment/results/[attemptId]/page.tsx`

### A. Add this import below the existing Supabase import

```ts
import {
  formatAssessmentDuration,
  formatAssessmentPoints,
  getAssessmentPercentage,
  getAssessmentStatus,
} from "@/lib/assessment-results";
```

### B. Remove the page-local `calculatePercentage`, `formatDuration`, and `formatPoints` functions

Keep `formatDate`, `getQuestionText`, and `parseOptions`.

### C. Replace the score variables

Replace:

```ts
const percentage = calculatePercentage(attempt);
const passed = percentage >= 70;
```

with:

```ts
const percentage = getAssessmentPercentage(attempt);
const status = getAssessmentStatus(percentage);
```

### D. Replace the main score banner and status badge conditions

Use this complete section in place of the existing `rn-detail-score-banner` section:

```tsx
<section
  className={`rn-detail-score-banner ${
    status === "passed"
      ? "rn-detail-banner-passed"
      : status === "not-passed"
        ? "rn-detail-banner-failed"
        : ""
  }`}
>
  <div className="rn-detail-score-main">
    <div className="rn-detail-banner-label">YOUR ASSESSMENT SCORE</div>
    <div className="rn-detail-score-number">
      {percentage === null ? "—" : `${percentage}%`}
    </div>
    <div className="rn-detail-banner-description">
      {status === "passed"
        ? "You reached the passing threshold for this assessment."
        : status === "not-passed"
          ? "Your score is below the 70% passing threshold."
          : "A reliable score is not available for this attempt."}
    </div>
  </div>
  <div className="rn-detail-score-status">
    <span
      className={`rn-detail-status-badge ${
        status === "passed"
          ? "rn-detail-status-passed"
          : status === "not-passed"
            ? "rn-detail-status-failed"
            : ""
      }`}
    >
      <span aria-hidden="true">
        {status === "passed" ? "✓" : status === "not-passed" ? "!" : "?"}
      </span>
      {status === "passed"
        ? "Assessment Passed"
        : status === "not-passed"
          ? "Not Passed"
          : "Unavailable"}
    </span>
    <div className="rn-detail-threshold">
      <span>Passing score</span>
      <strong>70%</strong>
    </div>
  </div>
</section>
```

### E. Replace both duration calls

Replace `formatDuration(attempt.time_spent_seconds)` with:

```tsx
{formatAssessmentDuration(attempt.time_spent_seconds)}
```

There are two occurrences: the key-metrics card and the Attempt Information sidebar.

### F. Replace the final score in Assessment Summary

```tsx
<strong>{percentage === null ? "—" : `${percentage}%`}</strong>
```

### G. Replace points formatter

```tsx
{formatAssessmentPoints(earnedPoints, totalPoints)}
```

### H. Replace final-status class and label

```tsx
<strong
  className={
    status === "passed"
      ? "rn-detail-summary-passed"
      : status === "not-passed"
        ? "rn-detail-summary-failed"
        : ""
  }
>
  {status === "passed"
    ? "Passed"
    : status === "not-passed"
      ? "Not passed"
      : "Unavailable"}
</strong>
```

## 4. Regression tests

The included `tests/assessment-results.test.ts` contains 30 assertions for score normalization, pass/fail/unavailable status, duration, points, and summary statistics. It is supplied as a regression-test source file; it is not wired into `package.json` because the repository currently has no test-runner script.

## 5. Commit

Commit the helper and both edited pages together:

`Integrate canonical assessment score integrity across student results`

The existing pages have extensive inline styling and question-review content. Preserve everything outside the precise changes above.

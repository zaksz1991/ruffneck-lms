# Focused replacement snippets

Target: `src/app/student/assessment/results/[attemptId]/page.tsx`

## Import
```tsx
import {
  formatAssessmentDuration,
  formatAssessmentPercentage,
  normalizeAssessmentAttempt,
} from "@/lib/assessment-results-scoring";
```

## Canonical result calculation
```tsx
const normalizedAttempt = normalizeAssessmentAttempt(attempt);
const percentage = normalizedAttempt.percentage;
const passed = percentage !== null && percentage >= 70;
```

## Score display
```tsx
{formatAssessmentPercentage(percentage)}
```

## Unavailable-aware banner description
```tsx
{percentage === null
  ? "A valid score was not recorded for this attempt."
  : passed
    ? "You reached the passing threshold for this assessment."
    : "Your score is below the 70% passing threshold."}
```

## Duration
```tsx
{formatAssessmentDuration(attempt.time_spent_seconds)}
```

See INSTALL.md for all corresponding class-name and CSS replacements.

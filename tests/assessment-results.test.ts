import {
  ASSESSMENT_PASS_THRESHOLD,
  formatAssessmentDuration,
  formatAssessmentPoints,
  getAssessmentPercentage,
  getAssessmentStatus,
  summarizeAssessmentResults,
} from "../src/lib/assessment-results";

function assertEqual<T>(actual: T, expected: T, label: string): void {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${String(expected)}, received ${String(actual)}`);
  }
}

function assertDeepEqual(
  actual: Record<string, number | null>,
  expected: Record<string, number | null>,
  label: string,
): void {
  const actualKeys = Object.keys(expected);
  for (const key of actualKeys) {
    assertEqual(actual[key], expected[key], `${label}.${key}`);
  }
}

const scoreCases: Array<{
  label: string;
  input: Parameters<typeof getAssessmentPercentage>[0];
  expected: number | null;
}> = [
  { label: "valid points ratio", input: { earned_points: 8, total_points: 10 }, expected: 80 },
  { label: "zero points is a real zero", input: { earned_points: 0, total_points: 10 }, expected: 0 },
  { label: "legacy percentage", input: { score: 92, total_points: 0, earned_points: 0 }, expected: 92 },
  { label: "legacy percentage precedence", input: { score: 7, total_questions: 10 }, expected: 7 },
  { label: "legacy raw count above 100", input: { score: 125, total_questions: 150 }, expected: 83 },
  { label: "invalid score above 100", input: { score: 833 }, expected: null },
  { label: "negative score", input: { score: -3 }, expected: null },
  { label: "missing score", input: {}, expected: null },
  { label: "incomplete points only", input: { earned_points: 5, total_points: null }, expected: null },
  { label: "earned points exceed total", input: { earned_points: 11, total_points: 10 }, expected: null },
  { label: "raw count exceeds question total", input: { score: 833, total_questions: 150 }, expected: null },
];

for (const testCase of scoreCases) {
  assertEqual(
    getAssessmentPercentage(testCase.input),
    testCase.expected,
    testCase.label,
  );
}

assertEqual(ASSESSMENT_PASS_THRESHOLD, 70, "pass threshold");
assertEqual(getAssessmentStatus(70), "passed", "threshold is inclusive");
assertEqual(getAssessmentStatus(69), "not-passed", "below threshold");
assertEqual(getAssessmentStatus(null), "unavailable", "missing status");
assertEqual(getAssessmentStatus(833), "unavailable", "invalid status");

assertEqual(formatAssessmentDuration(0), "Not recorded", "zero duration");
assertEqual(formatAssessmentDuration(-1), "Not recorded", "negative duration");
assertEqual(formatAssessmentDuration(59), "59s", "seconds duration");
assertEqual(formatAssessmentDuration(125), "2m 5s", "minutes duration");
assertEqual(formatAssessmentPoints(8, 10), "8/10", "valid points display");
assertEqual(formatAssessmentPoints(11, 10), "Not recorded", "invalid points display");

const summary = summarizeAssessmentResults([
  { earned_points: 8, total_points: 10 },
  { score: 90 },
  { score: 40 },
  { score: 833 },
  {},
]);

assertDeepEqual(
  summary,
  {
    completedAttempts: 5,
    scoredAttempts: 3,
    unscoredAttempts: 2,
    averageScore: 70,
    bestScore: 90,
    passedAttempts: 2,
    failedAttempts: 1,
    passingRate: 67,
  },
  "summary excludes unscored records",
);

console.log(`PASS: ${scoreCases.length + 19} assessment scoring assertions`);

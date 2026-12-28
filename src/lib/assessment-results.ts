/**
 * Canonical assessment-result normalization shared by the student results
 * list and individual result pages.
 *
 * Storage compatibility order:
 * 1. earned_points / total_points when both form a valid ratio;
 * 2. legacy `score` values stored as percentages (0..100);
 * 3. legacy raw counts above 100 when `total_questions` confirms the denominator.
 *    Values in 0..100 stay percentages because the database does not distinguish
 *    small raw counts from percentages.
 *
 * Invalid or missing data returns null. It is never silently converted to 0%.
 */

export type AssessmentScoreInput = {
  score?: unknown;
  earned_points?: unknown;
  total_points?: unknown;
  total_questions?: unknown;
};

export type AssessmentStatus = "passed" | "not-passed" | "unavailable";

export const ASSESSMENT_PASS_THRESHOLD = 70;

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function clampPercentage(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function getAssessmentPercentage(
  attempt: AssessmentScoreInput
): number | null {
  const earned = attempt.earned_points;
  const total = attempt.total_points;

  if (
    isFiniteNumber(earned) &&
    isFiniteNumber(total) &&
    total > 0 &&
    earned >= 0 &&
    earned <= total
  ) {
    return clampPercentage((earned / total) * 100);
  }

  const score = attempt.score;

  // Legacy format: score already represents a percentage.
  // Preserve this precedence because the database's `score` column has
  // historically been used for percentages when values fall within 0..100.
  if (isFiniteNumber(score) && score >= 0 && score <= 100) {
    return Math.round(score);
  }

  // Compatibility fallback for legacy raw counts above 100. Scores 0..100
  // are intentionally treated as percentages to avoid guessing their unit.
  const totalQuestions = attempt.total_questions;
  if (
    isFiniteNumber(score) &&
    isFiniteNumber(totalQuestions) &&
    totalQuestions > 0 &&
    score > 100 &&
    score <= totalQuestions
  ) {
    return clampPercentage((score / totalQuestions) * 100);
  }

  return null;
}

export function getAssessmentStatus(
  percentage: number | null,
  passThreshold = ASSESSMENT_PASS_THRESHOLD
): AssessmentStatus {
  if (
    percentage === null ||
    !Number.isFinite(percentage) ||
    percentage < 0 ||
    percentage > 100
  ) {
    return "unavailable";
  }

  return percentage >= passThreshold ? "passed" : "not-passed";
}

export function formatAssessmentDuration(seconds: unknown): string {
  if (!isFiniteNumber(seconds) || seconds <= 0) {
    return "Not recorded";
  }

  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  const remainingSeconds = wholeSeconds % 60;

  if (minutes === 0) {
    return `${remainingSeconds}s`;
  }

  return `${minutes}m ${remainingSeconds}s`;
}

export function formatAssessmentPoints(
  earnedPoints: unknown,
  totalPoints: unknown
): string {
  if (
    !isFiniteNumber(earnedPoints) ||
    !isFiniteNumber(totalPoints) ||
    totalPoints <= 0 ||
    earnedPoints < 0 ||
    earnedPoints > totalPoints
  ) {
    return "Not recorded";
  }

  return `${earnedPoints}/${totalPoints}`;
}

export type AssessmentSummary = {
  completedAttempts: number;
  scoredAttempts: number;
  unscoredAttempts: number;
  averageScore: number | null;
  bestScore: number | null;
  passedAttempts: number;
  failedAttempts: number;
  passingRate: number | null;
};

export function summarizeAssessmentResults<
  T extends AssessmentScoreInput
>(attempts: readonly T[], passThreshold = ASSESSMENT_PASS_THRESHOLD): AssessmentSummary {
  const scores = attempts
    .map((attempt) => getAssessmentPercentage(attempt))
    .filter((score): score is number => score !== null);

  const passedAttempts = scores.filter(
    (score) => score >= passThreshold
  ).length;

  return {
    completedAttempts: attempts.length,
    scoredAttempts: scores.length,
    unscoredAttempts: attempts.length - scores.length,
    averageScore:
      scores.length > 0
        ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
        : null,
    bestScore: scores.length > 0 ? Math.max(...scores) : null,
    passedAttempts,
    failedAttempts: scores.length - passedAttempts,
    passingRate:
      scores.length > 0
        ? Math.round((passedAttempts / scores.length) * 100)
        : null,
  };
}

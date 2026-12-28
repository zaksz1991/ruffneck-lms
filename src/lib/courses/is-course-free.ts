/**
 * Fail-closed free-course eligibility.
 *
 * A missing price is not the same as a zero price. A course is eligible only
 * when its stored price is explicitly zero, or it is explicitly marked free
 * and has no price value. A positive or negative price is never treated as
 * free, even if the is_free flag is inconsistent.
 */
export type CoursePricing = {
  is_free: boolean | null;
  price_ngn: number | null;
};

export function isCourseFree(course: CoursePricing): boolean {
  if (course.price_ngn !== null) {
    return course.price_ngn === 0;
  }

  return course.is_free === true;
}

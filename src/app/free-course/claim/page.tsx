import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isCourseFree } from "@/lib/courses/is-course-free";

type CourseRow = {
  id: string;
  slug: string;
  title: string;
  is_free: boolean | null;
  price_ngn: number | null;
};

export default async function ClaimFreeCoursePage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const query = await searchParams;
  const courseSlug = (query.course || "").trim();
  if (!courseSlug || courseSlug.length > 120) {
    notFound();
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/login?next=${encodeURIComponent(`/free-course/claim?course=${courseSlug}`)}`
    );
  }

  const { data: courseData, error: courseError } = await supabase
    .from("courses")
    .select("id, slug, title, is_free, price_ngn")
    .eq("slug", courseSlug)
    .eq("status", "published")
    .maybeSingle();

  if (courseError) {
    console.error("Free course claim lookup failed:", courseError);
    throw new Error("Unable to verify the free course.");
  }

  const course = courseData as CourseRow | null;
  if (!course) notFound();

  // Fail closed: NULL price alone does not make a course free.
  if (!isCourseFree(course)) {
    redirect(`/courses/${course.slug}`);
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Free course claim role lookup failed:", profileError);
    throw new Error("Unable to verify your learner account.");
  }

  if (
    profile?.role &&
    !["student", "admin", "instructor"].includes(profile.role)
  ) {
    redirect("/courses");
  }

  const admin = createAdminClient();
  const { data: existing, error: existingError } = await admin
    .from("enrollments")
    .select("id, enrollment_status")
    .eq("student_id", user.id)
    .eq("course_id", course.id)
    .maybeSingle();

  if (existingError) {
    console.error("Free course enrollment lookup failed:", existingError);
    throw new Error("Unable to check your existing enrollment.");
  }

  if (
    existing?.enrollment_status === "active" ||
    existing?.enrollment_status === "completed"
  ) {
    redirect(`/courses/${course.slug}?free_course_access=ready`);
  }

  if (existing) {
    const { error: updateError } = await admin
      .from("enrollments")
      .update({ enrollment_status: "active", payment_status: "free" })
      .eq("id", existing.id);

    if (updateError) {
      console.error("Free course enrollment activation failed:", updateError);
      throw new Error(
        "Your account is ready, but free course access could not be activated."
      );
    }
  } else {
    const { error: insertError } = await admin.from("enrollments").insert({
      student_id: user.id,
      course_id: course.id,
      enrollment_status: "active",
      payment_status: "free",
      enrolled_at: new Date().toISOString(),
    });

    if (insertError && insertError.code !== "23505") {
      console.error("Free course enrollment creation failed:", insertError);
      throw new Error(
        "Your account is ready, but free course access could not be activated."
      );
    }
  }

  redirect(`/courses/${course.slug}?free_course_access=ready`);
}

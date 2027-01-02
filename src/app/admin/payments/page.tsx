import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import ReconcilePaymentButton from "./ReconcilePaymentButton";
import styles from "./payments.module.css";

type Payment = {
  id: string;
  student_id: string;
  course_id: string;
  course_slug: string;
  tx_ref: string;
  flutterwave_transaction_id: number | null;
  amount: number;
  currency: string;
  status:
    | "initiated"
    | "pending"
    | "successful"
    | "failed"
    | "cancelled";
  checkout_url: string | null;
  created_at: string;
  updated_at: string;
  verified_at: string | null;
};

type Profile = {
  id: string;
  full_name: string | null;
  email: string | null;
};

type Course = {
  id: string;
  title: string;
  slug: string;
  instructor_id: string | null;
};

function formatMoney(amount: number, currency: string) {
  const safeCurrency = currency || "NGN";
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: safeCurrency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${safeCurrency} ${new Intl.NumberFormat("en-NG", {
      maximumFractionDigits: 0,
    }).format(amount)}`;
  }
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function statusLabel(status: Payment["status"]) {
  switch (status) {
    case "successful":
      return "Successful";
    case "pending":
      return "Pending";
    case "initiated":
      return "Initiated";
    case "failed":
      return "Failed";
    case "cancelled":
      return "Cancelled";
    default:
      return status;
  }
}

const paymentStatusStyles: Record<Payment["status"], string> = {
  initiated: styles.status_initiated,
  pending: styles.status_pending,
  successful: styles.status_successful,
  failed: styles.status_failed,
  cancelled: styles.status_cancelled,
};

function statusClass(status: Payment["status"]) {
  return `${styles.status} ${paymentStatusStyles[status]}`;
}

function AdminNavigation() {
  return (
    <nav className={styles.actions} aria-label="Administration navigation">
      <Link href="/admin/lms" className={styles.actionLink}>
        LMS Admin
      </Link>
      <Link href="/admin/ai-drafts" className={styles.actionLink}>
        AI Drafts
      </Link>
      <Link href="/admin/assessments" className={styles.actionLink}>
        Assessments
      </Link>
      <Link href="/admin/capstones" className={styles.actionLink}>
        Capstones
      </Link>
    </nav>
  );
}

export default async function AdminPaymentsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin/payments");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    redirect("/");
  }

  const role = profile.role as string;
  if (role !== "admin" && role !== "instructor") {
    redirect("/");
  }

  const admin = createAdminClient();
  let paymentQuery = admin
    .from("course_payments")
    .select(
      [
        "id",
        "student_id",
        "course_id",
        "course_slug",
        "tx_ref",
        "flutterwave_transaction_id",
        "amount",
        "currency",
        "status",
        "checkout_url",
        "created_at",
        "updated_at",
        "verified_at",
      ].join(", ")
    )
    .order("created_at", { ascending: false });

  if (role === "instructor") {
    const {
      data: assignedCourses,
      error: assignedCoursesError,
    } = await admin
      .from("courses")
      .select("id, title, slug, instructor_id")
      .eq("instructor_id", user.id);

    if (assignedCoursesError) {
      throw new Error(assignedCoursesError.message);
    }

    const assignedCourseIds = (assignedCourses ?? []).map(
      (course) => course.id
    );

    if (assignedCourseIds.length === 0) {
      return (
        <main className={styles.page}>
          <header className={styles.header}>
            <div className={styles.headingCopy}>
              <p className={styles.eyebrow}>Administration</p>
              <h1>Course Payments</h1>
              <p>No courses are currently assigned to you.</p>
            </div>
            <Link href="/admin/lms" className={styles.actionLink}>
              LMS Admin
            </Link>
          </header>
          <section className={styles.emptyState}>
            <span className={styles.emptyIcon} aria-hidden="true">—</span>
            <h2>No assigned courses</h2>
            <p>Payments for courses assigned to you will appear here.</p>
          </section>
        </main>
      );
    }

    paymentQuery = paymentQuery.in("course_id", assignedCourseIds);
  }

  const { data: paymentData, error: paymentsError } = await paymentQuery;
  if (paymentsError) {
    throw new Error(paymentsError.message);
  }

  const payments = (paymentData ?? []) as unknown as Payment[];
  const studentIds = [...new Set(payments.map((payment) => payment.student_id))];
  const courseIds = [...new Set(payments.map((payment) => payment.course_id))];

  const [profilesResult, coursesResult] = await Promise.all([
    studentIds.length
      ? admin.from("profiles").select("id, full_name, email").in("id", studentIds)
      : Promise.resolve({ data: [], error: null }),
    courseIds.length
      ? admin.from("courses").select("id, title, slug, instructor_id").in("id", courseIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (profilesResult.error) {
    throw new Error(profilesResult.error.message);
  }
  if (coursesResult.error) {
    throw new Error(coursesResult.error.message);
  }

  const profiles = (profilesResult.data ?? []) as unknown as Profile[];
  const courses = (coursesResult.data ?? []) as unknown as Course[];
  const profileMap = new Map(profiles.map((item) => [item.id, item]));
  const courseMap = new Map(courses.map((item) => [item.id, item]));

  const successfulPayments = payments.filter(
    (payment) => payment.status === "successful"
  );
  const pendingPayments = payments.filter(
    (payment) => payment.status === "pending" || payment.status === "initiated"
  );
  const failedPayments = payments.filter(
    (payment) => payment.status === "failed" || payment.status === "cancelled"
  );
  const totalCollected = successfulPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headingCopy}>
          <p className={styles.eyebrow}>Administration</p>
          <h1>Course Payments</h1>
          <p>
            Monitor Flutterwave transactions, reconcile pending payments, and
            track paid-course access.
          </p>
        </div>
        <AdminNavigation />
      </header>

      <section className={styles.stats} aria-label="Payment summary">
        <article className={`${styles.statCard} ${styles.statCollected}`}>
          <span className={styles.statLabel}>Collected</span>
          <strong className={styles.statValue}>{formatMoney(totalCollected, "NGN")}</strong>
          <span className={styles.statHint}>Confirmed payments</span>
        </article>
        <article className={`${styles.statCard} ${styles.statSuccessful}`}>
          <span className={styles.statLabel}>Successful</span>
          <strong className={styles.statValue}>{successfulPayments.length}</strong>
          <span className={styles.statHint}>Paid transactions</span>
        </article>
        <article className={`${styles.statCard} ${styles.statPending}`}>
          <span className={styles.statLabel}>Pending</span>
          <strong className={styles.statValue}>{pendingPayments.length}</strong>
          <span className={styles.statHint}>Awaiting verification</span>
        </article>
        <article className={`${styles.statCard} ${styles.statFailed}`}>
          <span className={styles.statLabel}>Failed / Cancelled</span>
          <strong className={styles.statValue}>{failedPayments.length}</strong>
          <span className={styles.statHint}>Unsuccessful transactions</span>
        </article>
      </section>

      <section className={styles.panel} aria-labelledby="transactions-heading">
        <div className={styles.panelHeader}>
          <div>
            <p className={styles.panelEyebrow}>Flutterwave activity</p>
            <h2 id="transactions-heading">Transactions</h2>
            <p className={styles.panelDescription}>
              {payments.length} payment{payments.length === 1 ? "" : "s"} recorded.
            </p>
          </div>
          <span className={styles.recordCount}>{payments.length} total</span>
        </div>

        {payments.length === 0 ? (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon} aria-hidden="true">₦</span>
            <h3>No payments yet</h3>
            <p>
              Flutterwave course transactions will appear here after students
              begin purchasing paid courses.
            </p>
          </div>
        ) : (
          <div className={styles.tableWrap} role="region" aria-label="Course payment transactions" tabIndex={0}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col">Course</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Reference</th>
                  <th scope="col">Flutterwave ID</th>
                  <th scope="col">Status</th>
                  <th scope="col">Created</th>
                  <th scope="col">Verified</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => {
                  const student = profileMap.get(payment.student_id);
                  const course = courseMap.get(payment.course_id);

                  return (
                    <tr key={payment.id}>
                      <td>
                        <strong>{student?.full_name || "Student"}</strong>
                        {student?.email ? <small>{student.email}</small> : null}
                      </td>
                      <td>
                        <strong>{course?.title || payment.course_slug}</strong>
                        <small>{payment.course_slug}</small>
                      </td>
                      <td className={styles.amountCell}>
                        {formatMoney(Number(payment.amount || 0), payment.currency)}
                      </td>
                      <td><code className={styles.reference}>{payment.tx_ref}</code></td>
                      <td>{payment.flutterwave_transaction_id ?? "—"}</td>
                      <td>
                        <span className={statusClass(payment.status)}>
                          {statusLabel(payment.status)}
                        </span>
                      </td>
                      <td>{formatDate(payment.created_at)}</td>
                      <td>{formatDate(payment.verified_at)}</td>
                      <td>
                        {payment.status === "pending" || payment.status === "initiated" ? (
                          <ReconcilePaymentButton paymentId={payment.id} />
                        ) : (
                          <span className={styles.muted}>—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

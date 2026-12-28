import type { ReactNode } from "react";
import styles from "./LessonExperience.module.css";

export default function LessonExperienceLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <div className={styles.lessonExperience}>{children}</div>;
}

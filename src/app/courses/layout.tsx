import type { ReactNode } from "react";
import "./courses-visual.css";

/**
 * Shared visual layer for the public course catalogue and course detail pages.
 * This layout intentionally returns its children unchanged so it does not
 * alter existing data fetching, enrollment, payment, or curriculum behavior.
 */
export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return children;
}

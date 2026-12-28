import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import "./globals.css";
import "./certificate-social-print.css";
import "./background-upgrade.css";
import "./social-shell.css";
import "./visual-accessibility.css";

import { Header } from "@/components/Header";

const SITE_URL = "https://ruffneck-lms.vercel.app";
const SITE_NAME = "RuffNeck Learn";
const SITE_DESCRIPTION =
  "Learn practical AI, digital, data and professional skills online with RuffNeck Learn, the learning platform of RuffNeck Entertainment in Nigeria.";
const SOCIAL_IMAGE = "/brand/ruffneck-learn-banner.png";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "RuffNeck Learn | Practical AI & Digital Skills Courses in Nigeria",
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [
    {
      name: "RuffNeck Entertainment",
      url: "https://ruffneck-entertainment.vercel.app/",
    },
  ],
  creator: "RuffNeck Entertainment",
  publisher: "RuffNeck Entertainment",
  category: "education",
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: SITE_NAME,
    title: "RuffNeck Learn | Practical AI & Digital Skills Courses in Nigeria",
    description: SITE_DESCRIPTION,
    images: [
      {
        url: SOCIAL_IMAGE,
        width: 1200,
        height: 675,
        alt: "RuffNeck Learn — practical AI and digital skills learning",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RuffNeck Learn | Practical AI & Digital Skills Courses in Nigeria",
    description: SITE_DESCRIPTION,
    images: [SOCIAL_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B1E3A",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NG">
      <body>
        <a className="rn-skip-link" href="#main-content">
          Skip to main content
        </a>

        <Header />

        <main id="main-content" tabIndex={-1}>
          {children}
        </main>

        <footer className="footer rn-social-footer">
          <div className="container">
            <span>© {new Date().getFullYear()} RuffNeck Entertainment</span>
            <span className="rn-footer-divider" aria-hidden="true">
              ·
            </span>
            <a
              href="https://ruffneck-entertainment.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit the RuffNeck Entertainment main website"
            >
              Main website
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}

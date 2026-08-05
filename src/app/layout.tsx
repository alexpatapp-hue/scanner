import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EAA Accessibility Pre-Audit — WCAG 2.1 AA Scanner",
  description:
    "Scan a website against WCAG 2.1 AA and get a plain-English, EAA-oriented accessibility pre-audit report. Automated screening — not a compliance certification.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-50 text-zinc-900 antialiased">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}

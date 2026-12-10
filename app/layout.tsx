import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { EmailConfirmation } from "@/components/auth/EmailConfirmation";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodeMaster — Learn to code, step by step",
  description:
    "CodeMaster is an educational platform for programming: short lessons, real projects and clear feedback.",
  applicationName: "CodeMaster",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2563EB",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <Link className="wordmark" href="/">
            <span aria-hidden="true">&gt;_</span> CodeMaster
          </Link>
        </header>
        <main>
          <EmailConfirmation />
          {children}
        </main>
      </body>
    </html>
  );
}

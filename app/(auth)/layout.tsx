import type { Metadata, Viewport } from "next";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";
import { getLocale } from "@/lib/i18n/server";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodeMaster — Learn to code, step by step",
  description:
    "CodeMaster is an educational platform for programming: short lessons, real projects and clear feedback.",
  applicationName: "CodeMaster",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "CodeMaster",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#2563EB",
};

/**
 * Root layout.
 * The locale comes from the cm_locale cookie, so the server and the client
 * show the same language. The LanguageSelector in the navbar changes it.
 */
export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLocale();

  return (
    <html lang={locale}>
      <body className="flex min-h-dvh flex-col">
        <LocaleProvider locale={locale}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </LocaleProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}

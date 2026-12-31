import type { Metadata, Viewport } from "next";
import "./globals.css";
import { body, display, hand, journal, wordmark } from "@/lib/theme/fonts";
import { AppShell } from "@/components/shell/AppShell";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { themeBootScript } from "@/components/shell/ThemeApplier";
import { TAGLINE } from "@/lib/brand";

export const metadata: Metadata = {
  title: { default: `lifolio — ${TAGLINE}`, template: `%s · lifolio — ${TAGLINE}` },
  description: "A personal 2027 planner and life tracker. Your year is a portfolio of who you're becoming.",
  applicationName: "Lifolio",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }, { url: "/icons/favicon-32.png", sizes: "32x32" }, { url: "/icons/favicon-16.png", sizes: "16x16" }],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: "Lifolio", statusBarStyle: "default" },
  openGraph: { title: "lifolio", description: TAGLINE, images: [{ url: "/og.png", width: 1200, height: 630 }] },
  metadataBase: new URL("https://lifolio-one.vercel.app"),
};

export const viewport: Viewport = {
  themeColor: "#FBF5E6",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${hand.variable} ${journal.variable} ${wordmark.variable}`} suppressHydrationWarning data-anim="full">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}

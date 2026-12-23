import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import { facts as f, preview } from "@/components/data";
import { Header } from "@/components/header";
import localFont from "next/font/local";
import "./globals.css";

const inter = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--inter",
  weight: "100 900",
  display: "swap",
  preload: true,
});

const title = f.name + " | " + f.role + " in Accra, Ghana";
export const metadata: Metadata = {
  metadataBase: new URL(f.url),
  title,
  description: f.intro,
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-32.png", sizes: "32x32" },
    ],
    apple: "/icon-180.png",
  },
  openGraph: {
    type: "website",
    siteName: f.name,
    title,
    description: f.intro,
    url: f.url,
    images: [
      {
        url: "/social.jpg",
        width: 1200,
        height: 630,
        alt: "Prince Owusu, Software Engineer in Accra, Ghana",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: f.intro,
    images: ["/social.jpg"],
  },
  robots: { index: !preview, follow: !preview },
};
export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          storageKey="portfolio-theme"
          enableSystem
          disableTransitionOnChange
        >
          <a tabIndex={0} className="skip" href="#main">
            Skip to content
          </a>
          <Header />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}

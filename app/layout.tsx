import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "ReviewBoost AI — Automate Your Google Reviews", template: "%s | ReviewBoost AI" },
  description: "Get more 5-star Google reviews automatically, reply to every customer without effort, and boost your Google ranking with AI-powered reputation management.",
  keywords: ["google reviews", "review automation", "reputation management", "AI reviews", "google business profile"],
  authors: [{ name: "ReviewBoost AI" }],
  openGraph: {
    title: "ReviewBoost AI — Automate Your Google Reviews",
    description: "Get more 5-star Google reviews automatically with AI-powered reputation management.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "ReviewBoost AI",
    description: "Get more 5-star Google reviews automatically.",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}

import { Provider } from "@/components/ui/provider";
import { AppLayout } from "@/components/layout/AppLayout";
import { QueryProvider } from "@/providers/QueryProvider";
import { Web3Provider } from "@/providers/Web3Provider";
import { Web3AuthProvider } from "@/contexts/Web3AuthContext";
import { SidebarProvider } from "@/contexts/SidebarContext";
import type { Metadata, Viewport } from "next";
import { HydrationErrorHandler } from "@/components/common/HydrationErrorHandler";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import "./globals.css";

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://wandly.xyz"),
  title: "Wandly",
  description: "Live prediction markets data and analytics platform",
  keywords: [
    "prediction markets",
    "polymarket",
    "analytics",
    "dashboard",
    "trading",
    "wandly",
  ],
  authors: [{ name: "Wandly - Your prediction wand" }],
  robots: "index, follow",
  icons: {
    icon: [
      { url: "/icons/favicons/favicon.ico", sizes: "any" },
      { url: "/icons/favicons/icon.png", type: "image/png", sizes: "32x32" },
      { url: "/icons/favicons/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/favicons/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/icons/favicons/apple-icon.png",
  },
  openGraph: {
    title: "Wandly - Your prediction wand",
    description: "Live prediction markets data and analytics platform",
    images: [
      {
        url: "/meta/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Wandly - Your prediction wand",
      },
    ],
    type: "website",
    siteName: "Wandly",
  },
  twitter: {
    card: "summary_large_image",
    title: "Wandly",
    description: "Live prediction markets data and analytics platform",
    images: ["/meta/opengraph-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <GoogleAnalytics />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Preload Coconat fonts */}
        <link rel="preload" href="/fonts/Coconat-Bold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Coconat-Demi.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* Preload Commissioner fonts */}
        <link rel="preload" href="/fonts/Commissioner-Regular.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Commissioner-Medium.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/Commissioner-SemiBold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <style>{`
          /* Coconat fonts - con nomi famiglia separati */
          @font-face {
            font-family: 'Coconat Bold';
            src: url('/fonts/Coconat-Bold.woff2') format('woff2'),
                 url('/fonts/Coconat-Bold.woff') format('woff');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }

          @font-face {
            font-family: 'Coconat Demi';
            src: url('/fonts/Coconat-Demi.woff2') format('woff2'),
                 url('/fonts/Coconat-Demi.woff') format('woff');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }

          @font-face {
            font-family: 'Coconat Regular';
            src: url('/fonts/Coconat-Regular.woff2') format('woff2'),
                 url('/fonts/Coconat-Regular.woff') format('woff');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }

          /* Commissioner fonts - con nomi famiglia separati */
          @font-face {
            font-family: 'Commissioner Regular';
            src: url('/fonts/Commissioner-Regular.woff2') format('woff2'),
                 url('/fonts/Commissioner-Regular.woff') format('woff');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }

          @font-face {
            font-family: 'Commissioner Medium';
            src: url('/fonts/Commissioner-Medium.woff2') format('woff2'),
                 url('/fonts/Commissioner-Medium.woff') format('woff');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }

          @font-face {
            font-family: 'Commissioner SemiBold';
            src: url('/fonts/Commissioner-SemiBold.woff2') format('woff2'),
                 url('/fonts/Commissioner-SemiBold.woff') format('woff');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }

          @font-face {
            font-family: 'Commissioner Bold';
            src: url('/fonts/Commissioner-Bold.woff2') format('woff2'),
                 url('/fonts/Commissioner-Bold.woff') format('woff');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }

          /* Font di default */
          body {
            font-family: 'Commissioner Regular', system-ui, sans-serif;
            font-weight: normal;
          }

          /* Classi custom Coconat */
          .coconat-bold {
            font-family: 'Coconat Bold', system-ui, sans-serif !important;
            font-weight: normal !important;
          }

          .coconat-demi {
            font-family: 'Coconat Demi', system-ui, sans-serif !important;
            font-weight: normal !important;
          }

          /* Section headings in blog content - Coconat Demi white */
          .blog-content p strong {
            font-family: 'Coconat Demi', system-ui, sans-serif !important;
            font-weight: normal !important;
            color: white !important;
            font-size: 1.125rem !important;
          }

          /* Highlighted headings in blog content - Coconat Demi teal (both orders) */
          .blog-content p strong em,
          .blog-content p em strong {
            font-family: 'Coconat Demi', system-ui, sans-serif !important;
            font-style: normal !important;
            font-weight: normal !important;
            color: #4fb3bf !important;
            font-size: 1.125rem !important;
          }

          /* Highlighted text in blog content - Commissioner Regular teal */
          .blog-content p em {
            font-family: 'Commissioner Regular', system-ui, sans-serif !important;
            font-style: normal !important;
            font-weight: normal !important;
            color: #4fb3bf !important;
          }

          /* Remove extra spacing in timeline lists */
          [data-scope="timeline"] p {
            margin: 0 !important;
            padding: 0 !important;
          }

          .coconat-regular {
            font-family: 'Coconat Regular', system-ui, sans-serif !important;
            font-weight: normal !important;
          }

          /* Classi custom Commissioner */
          .commissioner-regular {
            font-family: 'Commissioner Regular', system-ui, sans-serif !important;
            font-weight: normal !important;
          }

          .commissioner-medium {
            font-family: 'Commissioner Medium', system-ui, sans-serif !important;
            font-weight: normal !important;
          }

          .commissioner-semibold {
            font-family: 'Commissioner SemiBold', system-ui, sans-serif !important;
            font-weight: normal !important;
          }

          .commissioner-bold {
            font-family: 'Commissioner Bold', system-ui, sans-serif !important;
            font-weight: normal !important;
          }
        `}</style>
      </head>
      <body suppressHydrationWarning>
        <HydrationErrorHandler />
        <QueryProvider>
          <Web3Provider>
            <Web3AuthProvider>
              <Provider>
                <SidebarProvider>
                  <AppLayout>{children}</AppLayout>
                </SidebarProvider>
              </Provider>
            </Web3AuthProvider>
          </Web3Provider>
        </QueryProvider>
      </body>
    </html>
  );
}

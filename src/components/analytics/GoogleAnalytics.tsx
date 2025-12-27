import Script from "next/script";

export const GoogleAnalytics = () => {
  // Get GA IDs from environment variables
  const GA_PRODUCTION_ID = process.env.NEXT_PUBLIC_GA_PRODUCTION_ID || "G-ES2KLH1VWN";
  const GA_STAGING_ID = process.env.NEXT_PUBLIC_GA_STAGING_ID || "G-1ZXJG00QJH";

  // Determine which ID to use based on environment
  const isProduction = process.env.NEXT_PUBLIC_SITE_URL === "https://wandly.xyz";
  const measurementId = isProduction ? GA_PRODUCTION_ID : GA_STAGING_ID;

  // Don't render in development
  if (process.env.NODE_ENV === "development") {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}', {
            page_path: window.location.pathname,
            send_page_view: true
          });
        `}
      </Script>
    </>
  );
};

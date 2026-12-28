import Footer from "@/app/_components/pages/footer";
import { ICPC_APAC, LATEST_YEAR, SITE_DESCRIPTION } from "@/lib/constants";
import { getChampionshipNavItems } from "@/lib/championship-data";
import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import cn from "classnames";
import { ThemeProvider } from "@/components/common/theme-context";
import { getAssetUrl } from "@/lib/base-path";

import "./globals.css";
import "@tabler/icons-webfont/dist/tabler-icons.min.css";
import Navbar from "./_components/pages/navbar";
// import { redirect } from "next/navigation";

const roboto = Roboto({ subsets: ["latin"] });

export const generateMetadata = (): Metadata => {
  const envUrl = process.env.NEXT_PUBLIC_BASE_METADATA_KEY;
  const metadataBase = typeof envUrl === "string" ? new URL(envUrl) : undefined;
  return {
    metadataBase,
    title: `${ICPC_APAC}`,
    description: SITE_DESCRIPTION,
    openGraph: {
      title: ICPC_APAC,
      description: SITE_DESCRIPTION,
      images: [getAssetUrl("/assets/icpc-logo.png")],
    },
    twitter: {
      card: "summary_large_image",
      title: ICPC_APAC,
      description: SITE_DESCRIPTION,
      images: [getAssetUrl("/assets/icpc-logo.png")],
    },
  };
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const championshipNavItems = LATEST_YEAR ? await getChampionshipNavItems(LATEST_YEAR) : [];

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" type="image/png" href={getAssetUrl("/favicon/favicon-96x96.png")} sizes="96x96" />
        <link rel="icon" type="image/svg+xml" href={getAssetUrl("/favicon/favicon.svg")} />
        <link rel="shortcut icon" href={getAssetUrl("/favicon.ico")} />
        <link rel="apple-touch-icon" sizes="180x180" href={getAssetUrl("/favicon/apple-touch-icon.png")} />
        <meta name="apple-mobile-web-app-title" content="ICPC APAC" />
        <link rel="manifest" href={getAssetUrl("/favicon/site.webmanifest")} />
      </head>
      <body
        className={cn(
          roboto.className,
          "bg-background dark:bg-background-dark dark:text-slate-300"
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-20 opacity-[0.06] dark:opacity-[0.04]"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom right, transparent 55%, black 100%)",
            maskImage:
              "linear-gradient(to bottom right, transparent 55%, black 100%)",
          }}
        >
          <div
            className="h-full w-full bg-text-header-ternary dark:bg-primaryAccent-dark"
            style={{
              WebkitMaskImage: `url("${getAssetUrl("/assets/seamless-pattern.svg")}")`,
              maskImage: `url("${getAssetUrl("/assets/seamless-pattern.svg")}")`,
              WebkitMaskRepeat: "repeat",
              maskRepeat: "repeat",
              WebkitMaskSize: "288px 228px",
              maskSize: "288px 228px",
              WebkitMaskPosition: "0 0",
              maskPosition: "0 0",
              maskMode: "alpha",
            }}
          />
        </div>
        <ThemeProvider>
          <Navbar championshipNavItems={championshipNavItems} />
          <div className="min-h-screen my-10" suppressHydrationWarning>{children}</div>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}

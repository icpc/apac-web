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
          "bg dark:bg-dark bg-fixed dark:text-slate-300"
        )}
      >
        <ThemeProvider>
          <Navbar championshipNavItems={championshipNavItems} />
          <div className="min-h-screen my-10" suppressHydrationWarning>{children}</div>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}

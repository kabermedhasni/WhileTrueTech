import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Mona_Sans } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const sans = Mona_Sans({ variable: "--font-mona", subsets: ["latin"], axes: ["wdth"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${site.name}: apps, security, design and workflow`,
  description: site.description,
  openGraph: { title: site.name, description: site.description, type: "website" },
};

export const viewport: Viewport = { themeColor: "#050807", colorScheme: "dark" };

// Runs before first paint: decides whether to play the intro (once per session, or with ?intro).
// `intro-first` stays on, so the headline only animates on that visit.
// The timeout frees the page if the app script never arrives.
const boot = `(function(){try{var d=document.documentElement;if((location.search==="?intro"||!sessionStorage.getItem("wtt-intro"))&&!matchMedia("(prefers-reduced-motion: reduce)").matches){history.scrollRestoration="manual";d.classList.add("intro-on","intro-hold","intro-first");window.introTimer=setTimeout(function(){d.classList.remove("intro-on","intro-hold")},9000)}}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        {children}
      </body>
    </html>
  );
}

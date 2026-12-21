import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import { JsonLd, organizationLd, websiteLd } from "@/components/JsonLd";
import "./globals.css";

// Elegant serif display face to match the Clue & Charm wordmark
const bricolage = Playfair_Display({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://clueandcharm.com"),
  title: {
    default: "Clue & Charm — follow the clue, find the charm.",
    template: "%s · Clue & Charm",
  },
  description:
    "India's feel-good mystery jewellery boxes. Pick your price, leave us a little note, and open a surprise made to feel like you.",
  keywords: [
    "mystery jewellery box",
    "mystery jewellery box India",
    "mystery jewellery box online",
    "buy mystery box jewellery India",
    "jewellery mystery box",
    "surprise jewellery box",
    "mystery jewellery jar",
    "jewellery gift box India",
    "mystery box India",
    "jewellery subscription box India",
    "Clue & Charm",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "Clue & Charm — follow the clue, find the charm.",
    description:
      "India's feel-good mystery jewellery boxes. A surprise made to feel like you.",
    url: "/",
    siteName: "Clue & Charm",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Clue & Charm — follow the clue, find the charm.",
    description: "India's feel-good mystery jewellery boxes. A surprise made to feel like you.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  verification: {
    google: "mrHVWwy8girWIvj9MtP_kU2I4cuIHBOT31IQv_Vxb7E",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} h-full antialiased`}
    >
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla) inject
          attributes like cz-shortcut-listen on <body> before React hydrates. */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <JsonLd data={[organizationLd(), websiteLd()]} />
        {children}
      </body>
    </html>
  );
}

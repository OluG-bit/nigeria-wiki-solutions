import type { Metadata, Viewport } from "next";
import { UnifrakturMaguntia, Playfair_Display, Libre_Baskerville, Old_Standard_TT } from "next/font/google";
import { site } from "@/site.config";
import Footer from "@/components/Footer";
import "./globals.css";

const blackletter = UnifrakturMaguntia({ weight: "400", subsets: ["latin"], variable: "--f-blackletter" });
const display = Playfair_Display({ weight: ["400", "700", "800", "900"], style: ["normal", "italic"], subsets: ["latin"], variable: "--f-display" });
const body = Libre_Baskerville({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], variable: "--f-body" });
const label = Old_Standard_TT({ weight: ["400", "700"], style: ["normal", "italic"], subsets: ["latin"], variable: "--f-label" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.shortName}` },
  description: "A Nigerian solutions newspaper. Every story names a problem and the practical ways to fix it.",
};

export const viewport: Viewport = { themeColor: "#efe6d2", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={`${blackletter.variable} ${display.variable} ${body.variable} ${label.variable}`}>
      <body>
        <a href="#main" className="skip-link">Skip to the stories</a>
        <div className="sheet">
          {children}
          <Footer />
        </div>
      </body>
    </html>
  );
}

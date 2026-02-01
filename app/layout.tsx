import type { Metadata, Viewport } from "next";
import { Roboto_Mono } from "next/font/google";
import "./globals.css";
import { ProgressProvider } from "./context/ProgressContext";
import BetaBanner from "./components/ui/BetaBanner";
import BetaFeedback from "./components/ui/BetaFeedback";

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Leviathan Terminal | Sperm Whale Explorer",
  description:
    "An interactive exploration of the sperm whale (Physeter macrocephalus). Discover their biology, behavior, culture, and ecological role through immersive 3D visualizations.",
  keywords: [
    "sperm whale",
    "marine biology",
    "oceanography",
    "3D visualization",
    "educational",
    "cetacean",
    "Physeter macrocephalus",
    "deep diving",
    "echolocation",
  ],
  authors: [{ name: "Leviathan Terminal" }],
  openGraph: {
    title: "Leviathan Terminal | Sperm Whale Explorer",
    description:
      "An interactive exploration of the sperm whale through immersive 3D visualizations.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Leviathan Terminal | Sperm Whale Explorer",
    description:
      "An interactive exploration of the sperm whale through immersive 3D visualizations.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#0A0F1E",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        className={`${robotoMono.variable} font-mono antialiased bg-[#0A0F1E] text-gray-100 min-h-screen`}
      >
        {/* Subtle CRT scanlines effect */}
        <div className="fixed inset-0 pointer-events-none z-[9999] opacity-[0.02]">
          <div
            className="w-full h-full"
            style={{
              background:
                "repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(0, 0, 0, 0.3) 2px, transparent 3px)",
            }}
          />
        </div>

        {/* Skip navigation links for accessibility - MUST be first */}
        <nav aria-label="Skip navigation" className="skip-nav-container">
          <a
            href="#main-content"
            className="skip-link"
          >
            Skip to main content
          </a>
          <a
            href="#viewer"
            className="skip-link"
          >
            Skip to 3D Viewer
          </a>
          <a
            href="#dive"
            className="skip-link"
          >
            Skip to Dive Simulation
          </a>
          <a
            href="#ecology"
            className="skip-link"
          >
            Skip to Ecology
          </a>
        </nav>

        {/* Beta Banner */}
        <BetaBanner />

        {/* Main content with Progress Provider */}
        <ProgressProvider>
          <div className="relative z-0 pt-10">{children}</div>
          {/* Beta Feedback Widget */}
          <BetaFeedback />
        </ProgressProvider>
      </body>
    </html>
  );
}

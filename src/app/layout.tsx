import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Lexend, Atkinson_Hyperlegible } from "next/font/google";
import "./globals.css";
import { AccessibilityProvider } from "@/components/AccessibilityProvider";
import AccessibilityPanel from "@/components/AccessibilityPanel";
import KeyboardShortcuts from "@/components/KeyboardShortcuts";
import Onboarding from "@/components/Onboarding";
import OfflineSupport from "@/components/OfflineSupport";
import { A11Y_BOOT_SCRIPT } from "@/lib/a11ySettings";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Reading-friendly typefaces students can pick in Accessibility settings
const lexend = Lexend({ variable: "--font-lexend", subsets: ["latin"], display: "swap" });
const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "StudyBud — Accessibility-First Adaptive Learning Companion",
  applicationName: "StudyBud",
  description:
    "An adaptive learning companion powered by Gemma 4. Enter study material, receive accessible explanations, take quizzes, and master missed concepts.",
};

// Never block pinch-zoom: students with low vision rely on it.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-theme="light"
      className={`${geistSans.variable} ${geistMono.variable} ${lexend.variable} ${atkinson.variable} h-full antialiased`}
    >
      <head>
        {/* Applies saved theme / font / text size before first paint (no flash of the wrong theme) */}
        <script dangerouslySetInnerHTML={{ __html: A11Y_BOOT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <AccessibilityProvider>
          <OfflineSupport />
          {children}
          <AccessibilityPanel />
          <KeyboardShortcuts />
          <Onboarding />
        </AccessibilityProvider>
      </body>
    </html>
  );
}

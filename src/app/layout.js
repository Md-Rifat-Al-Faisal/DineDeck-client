import { Suspense } from "react";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CateringAssistant } from "@/components/ai/CateringAssistant";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const playfairDisplay = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://dine-deck-client.vercel.app"),
  title: {
    default: "DineDeck — Curated Catering & Event Dining",
    template: "%s | DineDeck",
  },
  description:
    "Discover bespoke catering menus, chef-crafted event dining packages, and seamless celebration planning with DineDeck.",
  keywords: [
    "DineDeck",
    "catering Dhaka",
    "event catering",
    "wedding catering",
    "corporate catering",
    "pay after completion catering",
    "curated menus",
  ],
  openGraph: {
    title: "DineDeck — Curated Catering & Event Dining",
    description:
      "Discover bespoke catering menus, chef-crafted event dining packages, and seamless celebration planning with DineDeck.",
    url: "https://dine-deck-client.vercel.app",
    siteName: "DineDeck",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${playfairDisplay.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <AuthProvider>
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>
          <main className="min-h-[calc(100vh-4rem)]">{children}</main>
          <Suspense fallback={null}>
            <Footer />
          </Suspense>
          <Suspense fallback={null}>
            <CateringAssistant />
          </Suspense>
        </AuthProvider>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}

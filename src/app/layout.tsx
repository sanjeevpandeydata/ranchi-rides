import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { ToastProvider } from "@/components/Toast";
import { config } from "@/lib/config";

export const metadata: Metadata = {
  title: { default: `${config.businessName} — Bike & Scooter Rental in Ranchi`, template: `%s | ${config.businessName}` },
  description: `Rent premium motorcycles and scooters in ${config.businessCity}. Hourly and daily rentals, transparent INR pricing, WhatsApp booking and manual confirmation.`,
  metadataBase: new URL(config.siteUrl),
  openGraph: { title: `${config.businessName} — Bike Rental in Ranchi`, description: "Your Ride. Your City. Your Freedom.", type: "website", locale: "en_IN" },
};
export const viewport: Viewport = { themeColor: "#0C0C0D" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <ToastProvider><Navbar /><main className="min-h-[60vh]">{children}</main><Footer /></ToastProvider>
      </body>
    </html>
  );
}

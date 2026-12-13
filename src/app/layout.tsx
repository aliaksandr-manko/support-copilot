import type { Metadata } from "next";
import { Source_Sans_3 } from "next/font/google";
import { Sidebar } from "@/components/sidebar";
import "./globals.css";

const sans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-app",
  display: "swap",
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "Support Copilot",
    template: "%s · Support Copilot",
  },
  description: "Ticket desk for VitaLink application support.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} h-full`}>
      <body className="min-h-full antialiased">
        <div className="flex min-h-screen flex-col md:h-screen md:flex-row md:overflow-hidden">
          <Sidebar />
          <main className="min-w-0 flex-1 md:overflow-y-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}

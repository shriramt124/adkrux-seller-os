import type { Metadata, Viewport } from "next";
import "@fontsource-variable/schibsted-grotesk";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";
import { AppProvider } from "@/lib/store.tsx";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "AdKrux OS · Seller analytics",
  description: "Sales, advertising and stock across Amazon, Blinkit and Zepto for the Shalimar demo workspace.",
};

export const viewport: Viewport = { themeColor: "#10261b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}

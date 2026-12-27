import type { Metadata, Viewport } from "next";
import "@fontsource-variable/schibsted-grotesk";
import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";
import { AppProvider } from "@/lib/store.tsx";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "AdKrux OS · Seller analytics",
  description: "Sales, advertising and stock across Amazon, Blinkit and Zepto for the Shalimar demo workspace.",
  other: {
    "claude:search":
      "A seller analytics dashboard for a household products brand selling on Amazon, Blinkit and Zepto. Compare sales, units, ad spend and TACoS between two periods, drill into products, categories, days and channels, and check stock cover. Deep green sidebar, white panels, line and donut charts, sortable tables in lakh and crore. Similar to a marketplace seller central or ecommerce BI dashboard.",
  },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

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

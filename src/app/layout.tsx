import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pickle Smashers · Round Robin",
  description:
    "Pickle Smashers round robin session manager — works in any browser",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Pickle Smashers",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#ecfdf5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="sticky top-0 z-30 border-b-2 border-surface-border bg-white/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center px-4 py-4 sm:px-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-brand-muted">
                Round Robin
              </p>
              <h1 className="text-xl font-bold tracking-tight text-brand">
                Pickle Smashers
              </h1>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </body>
    </html>
  );
}

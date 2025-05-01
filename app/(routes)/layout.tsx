// This is now a Server Component again
import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { RoutesLayoutClient } from "@/components/routes-layout-client"; // Import the new client component

const geistSans = localFont({
  src: "../fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "../fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Freediving Competitions",
  description:
    "Get notification for selected freediving competitions of any organization",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body>
        {/* Wrap children with the client component that handles providers and hooks */}
        <RoutesLayoutClient>{children}</RoutesLayoutClient>
      </body>
    </html>
  );
}

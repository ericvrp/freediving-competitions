// This is now a Server Component again
import type { Metadata } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { RoutesLayoutClient } from "@/components/routes-layout-client";

const myFontSans = localFont({
  src: "../fonts/Geist/GeistVF.woff",
  variable: "--my-font-sans",
  weight: "100 900",
  display: "swap",
});

const myFontMono = localFont({
  src: "../fonts/Geist/GeistMonoVF.woff",
  // src: "../fonts/hokjesgeest/Hokjesgeest.otf",
  // src: "../fonts/american-stencil/AmericanStencil.otf",
  // src: "../fonts/carbontype/carbon.ttf",
  // src: "../fonts/digital-7/digital-7 (mono).ttf",
  // src: "../fonts/digital-7/digital-7 (mono italic).ttf",
  // src: "../fonts/Fake Receipt/Fake Receipt.otf",
  // src: "../fonts/hdad-dotrice-1.001/Dotrice-Bold-Condensed.otf",
  // src: "../fonts/hdad-dotrice-1.001/Dotrice-Bold-Expanded.otf",
  // src: "../fonts/hdad-dotrice-1.001/Dotrice-Bold.otf",
  // src: "../fonts/hdad-dotrice-1.001/Dotrice-Condensed.otf",
  // src: "../fonts/hdad-dotrice-1.001/Dotrice-Expanded.otf",
  // src: "../fonts/hdad-dotrice-1.001/Dotrice-Regular.otf",
  // src: "../fonts/hydrogentype/hydrogen.ttf",
  // src: "../fonts/mcgarey/McGareyRegular.ttf",
  // src: "../fonts/micr-encoding/micrenc.ttf",
  // src: "../fonts/Minisystem/Minisystem.otf",
  // src: "../fonts/repetition-scrolling/repet___.ttf",
  // src: "../fonts/Typedeer Mono Demo/Typedeer Mono Demo.ttf",
  // src: "../fonts/zai-aeg-mignon-typewriter-1924/zai_AEGMignonTypewriter1924.ttf",
  variable: "--my-font-mono",
  weight: "100 900",
  display: "swap",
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
      className={`${myFontSans.variable} ${myFontMono.variable}`}
    >
      <body>
        {/* Wrap children with the client component that handles providers and hooks */}
        <RoutesLayoutClient>{children}</RoutesLayoutClient>
      </body>
    </html>
  );
}

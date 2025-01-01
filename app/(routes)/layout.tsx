import type { Metadata } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import "../globals.css";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { UpdateNotifier } from "@/components/UpdateNotifier";
import { Toaster } from "sonner";
import { PreloadAudioAndVoiceSamples } from "@/components/PreloadAudioAndVoiceSamples";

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
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <SidebarProvider>
              <Toaster richColors closeButton />
              <PreloadAudioAndVoiceSamples />
              <AppSidebar />
              <SidebarInset>
                <Header />
                <main className="w-screen md:w-auto px-4 pb-4 pt-14 md:pt-12">
                  {children}
                </main>
                {/* <Footer /> */}
                <UpdateNotifier />
              </SidebarInset>
            </SidebarProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

"use client"; // This component handles client-side logic for the routes layout

import { useEffect } from "react";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { UpdateNotifier } from "@/components/UpdateNotifier";
import { Toaster } from "sonner";
import { PreloadAudioAndVoiceSamples } from "@/components/PreloadAudioAndVoiceSamples";
import { useStatusBar } from "@/hooks/use-status-bar";
import { Header } from "@/components/header";
import { KeepAudioAlive } from "@/lib/keep-audio-alive";
import { useSettings } from "@/hooks/use-settings";
import { useClientSideState } from "@/hooks/use-client-side-state";

export function RoutesLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const { experimental } = useSettings();
  const { isLocked } = useClientSideState();
  const showConditionalUI = !experimental["hide-disabled-ui"] || !isLocked;

  // Get the necessary functions from the hook
  const { isCapacitor, setStyleDefault, setOverlaysWebView } = useStatusBar();

  // Set default status bar style and ensure it doesn't overlay webview on initial load in Capacitor
  useEffect(() => {
    if (isCapacitor) {
      setStyleDefault();
      setOverlaysWebView(false); // Explicitly set overlay to false
    }
    // Add setOverlaysWebView to dependency array
  }, [isCapacitor, setStyleDefault, setOverlaysWebView]);

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <TooltipProvider>
        <SidebarProvider>
          <Toaster richColors closeButton position="bottom-left" />
          <PreloadAudioAndVoiceSamples />
          {showConditionalUI && <AppSidebar />}
          <SidebarInset>
            <KeepAudioAlive />
            {showConditionalUI && <Header />}
            <main className="w-screen md:w-auto px-4 pb-4 pt-14 md:pt-12">
              {children}
            </main>
            {/* <Footer /> */}
            <UpdateNotifier />
          </SidebarInset>
        </SidebarProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}

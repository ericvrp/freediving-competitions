"use client";

import { ReactNode } from "react";
import Image from "next/image";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const { user, userStateFetched } = useAuth();

  // Wait until authentication state is fetched
  if (!userStateFetched) {
    // Optionally return a loading spinner or null
    return null;
  }

  // If user is not authenticated, render the layout with image background + centered auth form
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden">
      {/* Background Image Section (Covers entire area) */}
      <div className="absolute inset-0 z-0">
        {/* Landscape Image (Default for larger screens or when orientation isn't portrait) */}
        <div className="absolute inset-0 portrait:hidden">
          <Image
            src="/landing/landscape/signin.png" // Updated path
            alt="Decorative background image"
            fill
            sizes="100vw" // Covers full viewport width
            className="object-cover rounded-lg"
            priority // Prioritize loading as it's part of the initial view
          />
        </div>
        {/* Portrait Image (Shown specifically on portrait orientation) */}
        <div className="absolute inset-0 landscape:hidden">
          <Image
            src="/landing/portrait/signin.png" // Updated path (using same image for simplicity)
            alt="Decorative background image"
            fill
            sizes="100vw" // Covers full viewport width
            className="object-cover rounded-lg"
            priority
          />
        </div>
        {/* Optional: Add a semi-transparent overlay if needed for text contrast */}
        {/* <div className="absolute inset-0 bg-black/30"></div> */}
      </div>

      {/* Centered Content Section */}
      <div className="relative z-10 w-full max-w-md p-6 md:p-10 bg-black/30 backdrop-blur-sm rounded-lg shadow-xl text-white">
        {" "}
        {/* Reverted: Added bg-black/30 back */} {/* Reduced opacity to 30% */}{" "}
        {/* Changed background, added text-white */}
        {/* Apply background, blur, padding, and shadow to the content container */}
        {children}{" "}
        {/* This renders the specific auth page (Login, Register, etc.) */}
      </div>
    </div>
  );
}

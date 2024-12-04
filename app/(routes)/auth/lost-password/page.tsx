"use client";

import { Suspense } from "react";

import { LostPassword } from "@/components/auth/lost-password";

export default function LostPasswordPage() {
  return (
    <Suspense>
      <LostPassword />
    </Suspense>
  );
}

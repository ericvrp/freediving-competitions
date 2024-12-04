"use client";

import { Suspense } from "react";

import { Login } from "@/components/auth/login";

export default function LoginPage() {
  return (
    <Suspense>
      <Login />
    </Suspense>
  );
}

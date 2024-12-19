"use client";

import { useRouter, usePathname } from "next/navigation";

import { useAuth } from "@/hooks/use-auth";
import { CalculatorTable } from "@/components/calculator/calculator-table";

export default function CalculatorPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, userStateFetched } = useAuth();

  if (!userStateFetched) return null;

  if (!user) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  return <CalculatorTable />;
}

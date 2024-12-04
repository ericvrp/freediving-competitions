"use client";

import Link from "next/link";

import { useAuth } from "@/hooks/use-auth";
import { CalculatorTable } from "@/components/calculator/calculator-table";

export default function CalculatorPage() {
  const { user, userStateFetched } = useAuth();

  if (!userStateFetched) return null;

  if (!user) {
    return (
      <>
        You need an account for this page.
        <br />
        Please{" "}
        <Link href="/auth/login" className="hover:underline">
          Sign In / Register
        </Link>{" "}
        and re-visit this page.
      </>
    );
  }

  return <CalculatorTable />;
}

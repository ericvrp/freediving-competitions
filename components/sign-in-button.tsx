/**
 * Sign In Button Component
 *
 * A button component that redirects to the NextAuth sign in page.
 */
"use client";

import { signIn } from "next-auth/react";
import { Button } from "./ui/button";

export function SignInButton() {
  return (
    <Button
      variant="outline"
      onClick={() => signIn(undefined, { callbackUrl: "/" })}
    >
      Sign in
    </Button>
  );
}

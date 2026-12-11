"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { GoogleIcon } from "@/components/icons/google-icon";

export const Login = () => {
  // const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const [error, setError] = useState<string | null>(
    searchParams.has("confirmationError")
      ? "The confirmation link could not sign you in. Try signing in below."
      : null
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const supabase = createClient();

  const handleGoogleSignIn = async () => {
    setError(null);
    setIsGoogleLoading(true);
    try {
      const { error: googleError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          // Pass along the redirect from searchParams to ensure the user
          // is redirected to their intended page after Google sign-in.
          redirectTo: `${window.location.origin}${redirect}`, // Redirect directly to the final intended page
        },
      });
      if (googleError) {
        setError(googleError.message);
        toast.error("Google Sign-In failed. Please try again.");
      }
      // No explicit redirect here, Supabase handles it via redirectTo.
      // The middleware should ensure the session is picked up and the user is
      // redirected appropriately based on the /auth/callback handling.
    } catch (err) {
      setError("An unexpected error occurred with Google Sign-In.");
      toast.error("An unexpected error occurred with Google Sign-In.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const email = formData.get("email") as string;
      const password = formData.get("password") as string;

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      window.location.href = redirect; // note: hard refresh to make sure our database connections (zustand-keyvalue-storage.ts for instance) get's properly refetched!)
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Sign In</CardTitle>
        <CardDescription>Choose an authentication provider</CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant="outline"
          className="w-full"
          onClick={handleGoogleSignIn}
          disabled={isLoading || isGoogleLoading}
        >
          {isGoogleLoading ? (
            "Redirecting..."
          ) : (
            <>
              <GoogleIcon className="mr-2 h-4 w-4" />
              Sign in with Google
            </>
          )}
        </Button>
        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">
              Or sign in with Email
            </span>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              name="email"
              placeholder="you@example.com"
              required
              disabled={isLoading || isGoogleLoading}
            />
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              name="password"
              required
              disabled={isLoading || isGoogleLoading}
            />
          </div>
          {error && <div className="text-sm text-red-500">{error}</div>}
          <Button
            type="submit"
            className="w-full"
            disabled={isLoading || isGoogleLoading}
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
        </form>
        <div className="mt-4 text-center text-sm space-y-2">
          <div>
            Don&apos;t have an account?{" "}
            <Link
              href={`/auth/register?redirect=${encodeURIComponent(redirect)}`}
              className="text-blue-600 hover:underline"
            >
              Register here
            </Link>
          </div>
          <div>
            <Link
              href={`/auth/lost-password?redirect=${encodeURIComponent(redirect)}`}
              className="text-blue-600 hover:underline"
            >
              Forgot your password?
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

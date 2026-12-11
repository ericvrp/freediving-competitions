import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  const redirect = requestUrl.searchParams.get("redirect");
  const destination =
    redirect?.startsWith("/") && URL.canParse(redirect, requestUrl.origin)
      ? new URL(redirect, requestUrl.origin)
      : new URL("/", requestUrl.origin);
  const safeDestination =
    destination.origin === requestUrl.origin && !destination.pathname.startsWith("//")
      ? destination
      : new URL("/", requestUrl.origin);

  if (code) {
    const cookieStore = cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: (updates) => {
            updates.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          },
        },
      }
    );
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(safeDestination);
  }

  const login = new URL("/auth/login", requestUrl.origin);
  login.searchParams.set(
    "redirect",
    safeDestination.pathname + safeDestination.search + safeDestination.hash
  );
  login.searchParams.set("confirmationError", "1");
  return NextResponse.redirect(login);
}

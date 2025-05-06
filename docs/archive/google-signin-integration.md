# Plan: Google Sign-In Integration

This document outlines the steps required to add "Sign in with Google" functionality to the application, leveraging the existing Supabase authentication setup.

## 1. Supabase Configuration

- **Enable Google Provider:**
  - Navigate to the Supabase project dashboard.
  - Go to `Authentication` -> `Providers`.
  - Enable the `Google` provider.
- **Obtain Google OAuth Credentials:**
  - Go to the [Google Cloud Console](https://console.cloud.google.com/).
  - Create or select an existing project.
  - Navigate to `APIs & Services` -> `Credentials`.
  - Create new `OAuth 2.0 Client IDs`.
    - Select `Web application` as the application type.
    - Add the Supabase redirect URI (found in the Supabase Google provider settings, typically `https://<your-project-ref>.supabase.co/auth/v1/callback`) to the "Authorized redirect URIs".
    - Add your application's URL(s) (e.g., `http://localhost:3000`, `https://freedivingcompetitions.be-water.nl`) to the "Authorized JavaScript origins".
  - Copy the generated `Client ID` and `Client Secret`.
- **Configure Supabase Provider:**
  - Go back to the Supabase dashboard (`Authentication` -> `Providers` -> `Google`).
  - Paste the `Client ID` and `Client Secret` obtained from Google Cloud Console into the respective fields.
  - Save the configuration.

## 2. Environment Variables

- **Review Necessity:** Verify if the application code needs direct access to Google credentials. Supabase's `signInWithOAuth` typically handles the flow using the server-side configuration done in step 1. However, adding them might be useful for consistency or future needs.
- **(Optional/If Needed) Add Variables:**
  - Add the following variables to your local `.env` file:
    ```dotenv
    GOOGLE_CLIENT_ID=<your_google_client_id>
    GOOGLE_CLIENT_SECRET=<your_google_client_secret>
    ```
  - Add placeholder variables to `.env-example` for documentation:
    ```dotenv
    # Google OAuth (if needed directly in app - usually handled by Supabase dashboard config)
    # GOOGLE_CLIENT_ID=<your Google Cloud OAuth Client ID>
    # GOOGLE_CLIENT_SECRET=<your Google Cloud OAuth Client Secret>
    ```

## 3. Frontend Implementation

- **Add UI Button:**
  - Modify the login component (`components/auth/login.tsx`) and potentially the registration component (`components/auth/register.tsx`) to include a "Sign in with Google" button.
  - Use a `Button` component from `shadcn/ui` and an appropriate Google icon (e.g., from `lucide-react`). Apply necessary Tailwind styling.
- **Implement OAuth Flow Trigger:**

  - Add an `onClick` handler to the new button.
  - Inside the handler, call the Supabase client-side function to initiate the Google OAuth flow:

    ```typescript
    import { createClient } from "@/lib/supabase/client"; // Import the project's client factory
    import { toast } from "sonner"; // Import toast for notifications

    // Use the established Supabase client instance from the factory
    const supabase = createClient();

    const handleGoogleSignIn = async () => {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`, // Ensure this matches your callback handler route
        },
      });
      if (error) {
        console.error("Google Sign-In Error:", error);
        toast.error("Google Sign-In failed. Please try again."); // Use sonner toast for error display
      }
    };
    ```

- **Handle Callback:**
  - Ensure the OAuth callback route (e.g., `/auth/callback` as specified in `redirectTo`) is correctly handled by the Supabase Auth Helpers middleware (`middleware.ts`) to exchange the code for a session. This is likely already configured for the existing email/password flow but should be verified.

## 4. Backend/Middleware Verification

- **Review Supabase Client Usage:** Double-check that both server-side (`lib/supabase/server.ts` or similar) and client-side (`lib/supabase/client.ts` or similar) Supabase clients are correctly initialized using `@supabase/ssr` or `@supabase/auth-helpers-nextjs` to manage sessions, including those established via OAuth.
- **Check Middleware:** Ensure `middleware.ts` correctly handles session refresh and user retrieval for authenticated routes, regardless of the sign-in method.

## 5. Testing

- **Sign-in:** Test the "Sign in with Google" button redirects to Google, allows authentication, and redirects back to the application, successfully logging the user in.
- **Sign-up:** Test the flow for a user signing in with Google for the first time. Verify a new user record is created in the Supabase `auth.users` table and any associated public user profile table.
- **Existing User:** Test signing in with Google when an account with the same email already exists (created via email/password). Supabase typically links these automatically, but verify this behavior.
- **Error Handling:** Test scenarios like denying access on the Google consent screen or network errors during the process.
- **Logout:** Ensure logging out works correctly after signing in with Google.

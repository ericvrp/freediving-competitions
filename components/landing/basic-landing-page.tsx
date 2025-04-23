"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

/**
 * BasicLandingPage component for unauthenticated users when the ui-improvements feature flag is not enabled.
 * Displays a simple text-based welcome message and a sign-in/register button.
 */
const BasicLandingPage: React.FC = () => {
  const router = useRouter();

  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center gap-12">
      <div className="flex flex-col gap-4">
        <div className="font-bold text-xl">Welcome!</div>
        <div>
          You have reached the right place for everything related to freediving
          competitions.
        </div>
        <div>
          For athletes we provide calendars to get informed about upcoming
          competitions. In addition you can access advanced training tools that
          keep track of your training status and progress. As a fun extra you
          can talk to an AI coach about your training sessions.
        </div>
        <div>
          For competition organizers we offer an elaborate countdown system.
        </div>
        <div>
          To make use of these features you need to create an account so we can
          store your results and settings.
        </div>
      </div>
      <div>
        <Button onClick={() => router.push("/auth/login")}>
          Sign In / Register
        </Button>
      </div>
    </div>
  );
};

export default BasicLandingPage;

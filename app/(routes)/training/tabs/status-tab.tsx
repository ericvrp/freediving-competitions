"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { TrainingStatus } from "@/components/training/training-status";
import { TrainingWithMeta } from "@/types/Training";

const supabase = createClient();

export default function TrainingStatusPage() {
  const router = useRouter();
  const pathname = usePathname();

  const { user, userStateFetched } = useAuth();

  const [trainings, setTrainings] = useState<TrainingWithMeta[]>([]);

  useEffect(() => {
    const getTrainingData = async () => {
      const { data, error } = await supabase
        .from("training")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        toast.error("Error loading training data");
        console.error(error);
      } else {
        setTrainings(data);
      }
    };
    getTrainingData();
  }, []);

  if (!userStateFetched) return null;

  if (!user) {
    router.push(`/auth/login?redirect=${pathname}`);
    return null;
  }

  return <TrainingStatus trainings={trainings} />;
}

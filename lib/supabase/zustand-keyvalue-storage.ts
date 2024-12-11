import { createJSONStorage } from "zustand/middleware";

import { createClient } from "@/lib/supabase/client";

//
const TABLE = "keyvalue";
const supabase = createClient();

//
export const supabaseKeyValueStorage = createJSONStorage(() => ({
  getItem: async (key: string) => {
    const { data } = await supabase
      .from(TABLE)
      .select("value")
      .eq("key", key)
      .single();
    const value = data?.value;

    // console.log("getItem", key, value);
    return value;
  },

  setItem: async (key: string, value: string) => {
    // console.log("setItem", key, value);

    const { data } = await supabase
      .from(TABLE)
      .select("id")
      .eq("key", key)
      .single();
    const id = data?.id;

    await supabase.from(TABLE).upsert({ id, key, value });
  },

  removeItem: async (key: string) => {
    // console.log("removeItem", key);

    await supabase.from(TABLE).delete().eq("key", key);
  },
}));

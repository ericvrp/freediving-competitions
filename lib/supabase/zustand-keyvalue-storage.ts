import { createJSONStorage } from "zustand/middleware";

import { createClient } from "@/lib/supabase/client";

//
const TABLE = "keyvalue";
const supabase = createClient();

//
export const supabaseKeyValueStorage = createJSONStorage(() => ({
  getItem: async (key: string) => {
    const { data, error } = await supabase
      .from(TABLE)
      .select("value")
      .eq("key", key)
      .single();

    let value = data?.value;
    if (error?.message === "TypeError: Failed to fetch") {
      value = localStorage[`freedivingcompetitions-${key}`]; // fallback to version for offline use
    }

    // console.log("getItem", key, value);
    return value;
  },

  setItem: async (key: string, value: string) => {
    // console.log("setItem", key, value);

    localStorage[`freedivingcompetitions-${key}`] = value; // store for offline use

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

    delete localStorage[`freedivingcompetitions-${key}`]; // delete version used for offline use

    await supabase.from(TABLE).delete().eq("key", key);
  },
}));

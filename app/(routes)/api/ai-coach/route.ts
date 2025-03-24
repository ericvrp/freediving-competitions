import { NextRequest, NextResponse } from "next/server";

import { Ollama } from "ollama"; // https://github.com/ollama/ollama-js?tab=readme-ov-file

import { getUser } from "@/lib/supabase/get-user";
import { AICoachInputAPISchema } from "@/types/Coach";
import { STRING_LITERAL_DROP_BUNDLE } from "next/dist/shared/lib/constants";
import { constants } from "node:zlib";

//
export async function POST(request: NextRequest) {
  const user = await getUser();
  if (!user?.email || !user?.email_confirmed_at) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const input = AICoachInputAPISchema.parse(await request.json());
  // console.log(input);

  // TODO: forward this the Ollama server and return the response (streaming comes later)
  // console.log(process.env.OLLAMA_HOST, process.env.OLLAMA_API_KEY);

  try {
    const ollama = new Ollama({
      host: process.env.OLLAMA_HOST,
      headers: {
        Authorization: `Bearer ${process.env.OLLAMA_API_KEY}`,
      },
    });

    // const list = await ollama.list();
    // console.log(JSON.stringify(list, null, 2));
    // return NextResponse.json({ models: list.models.map((model) => model.name) });

    console.log(
      `ollama.chat messages are ${JSON.stringify(input.messages).length} bytes`
    );
    const startTime = Date.now();
    const response = await ollama.chat({
      model: process.env.OLLAMA_MODEL || "gemma3:4b", // "deepseek-r1:14b","qwq:latest","gemma3:27b","gemma3:12b","gemma3:4b","gemma3:1b","phi4-mini:latest"
      messages: input.messages,
    });
    console.log(
      `ollama.chat response from ${response.model} is ${response.message.content.length} bytes`
    );
    return NextResponse.json({ content: response.message.content });
  } catch (error) {
    console.error((error as any).message);
    return NextResponse.json({ error: (error as any).message, content: "" });
  }
}

import { NextRequest, NextResponse } from "next/server";

import { Ollama } from "ollama"; // https://github.com/ollama/ollama-js?tab=readme-ov-file

import { getUser } from "@/lib/supabase/get-user";
import { AICoachInputAPISchema } from "@/types/Coach";

const LOG_MAX_LENGTH = 20000;

//
export async function POST(request: NextRequest) {
  try {
    const user = await getUser();
    if (!user?.email || !user?.email_confirmed_at) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const input = AICoachInputAPISchema.parse(await request.json());
    const inputAsString = JSON.stringify(input);

    // WIP: forward this the Ollama server and return the response (streaming comes later)

    const ollama = new Ollama({
      host: process.env.OLLAMA_HOST,
      headers: {
        Authorization: `Bearer ${process.env.OLLAMA_API_KEY}`,
      },
    });

    // const list = await ollama.list();
    // console.log(JSON.stringify(list, null, 2));
    // return NextResponse.json({ models: list.models.map((model) => model.name) });

    const model = process.env.OLLAMA_MODEL || "gemma3:4b"; // "deepseek-r1:14b","qwq:latest","gemma3:27b","gemma3:12b","gemma3:4b","gemma3:1b","phi4-mini:latest"
    console.log(
      `ollama.chat ${input.messages.length} messages of in total ${inputAsString.length} bytes to model ${model}`
    );
    if (inputAsString.length < LOG_MAX_LENGTH) {
      console.log(JSON.stringify(input, null, 2));
    }
    const response = await ollama.chat({
      model,
      messages: input.messages,
    });
    console.log(
      `ollama.chat response from ${response.model} is ${
        response.message.content.length
      } bytes (${response.message.content.slice(0, 256)}...)`
    );
    return NextResponse.json({ content: response.message.content });
  } catch (error) {
    console.error((error as any).message);
    return NextResponse.json({ error: (error as any).message, content: "" });
  }
}

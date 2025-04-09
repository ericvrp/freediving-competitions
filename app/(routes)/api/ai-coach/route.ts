import { NextRequest, NextResponse } from "next/server";

import { Ollama } from "ollama"; // https://github.com/ollama/ollama-js?tab=readme-ov-file

import { getUser } from "@/lib/supabase/get-user";
import { AICoachInputAPISchema } from "@/types/Coach";

const MAX_INPUT_LOG_LENGTH = 5000;
const CONTEXT_LENGTH = 32768;
const MAX_MESSAGES_LENGTH = CONTEXT_LENGTH * 2;

let queryNumber = 0;

//
export async function POST(request: NextRequest) {
  try {
    console.log(
      `queryNumber ${++queryNumber} at ${new Date().toLocaleString()}`
    );

    const user = await getUser();
    if (!user?.email || !user?.email_confirmed_at) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const input = AICoachInputAPISchema.parse(await request.json());
    const inputAsString = JSON.stringify(input);

    if (inputAsString.length >= MAX_MESSAGES_LENGTH) {
      const message = `messages exceed ${MAX_MESSAGES_LENGTH} bytes`;
      return NextResponse.json({
        error: message,
      });
    }

    const ollama = new Ollama({
      host: process.env.OLLAMA_BASE_URL,
      headers: {
        Authorization: `Bearer ${process.env.OLLAMA_API_KEY}`,
      },
    });

    const model = process.env.OLLAMA_MODEL || "gemma3:4b";
    if (
      inputAsString.length < MAX_INPUT_LOG_LENGTH &&
      input.messages.length >= 2
    ) {
      console.log("----------------------------------------------------------");
      console.log(input.messages[0].content);
      console.log(
        `[${input.messages[1].content}] (input messages is ${inputAsString.length} bytes using model ${model} with context length ${CONTEXT_LENGTH}})`
      );
      // const modelInfo = await ollama.show({ model });
      // console.log("Model info:", JSON.stringify(modelInfo.model_info, null, 2));
    }

    const stream = await ollama.chat({
      model,
      messages: input.messages,
      stream: true,
      options: { num_ctx: CONTEXT_LENGTH },
    });

    const readableStream = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          const { content } = chunk.message;
          process.stdout.write(content);
          controller.enqueue(content);
        }
        process.stdout.write("\n");
        controller.close();
      },
    });

    return new Response(readableStream, {
      headers: { "Content-Type": "text/plain" },
    });
  } catch (error) {
    const message = (error as any).message;
    console.error(message);
    return NextResponse.json({ error: message });
  }
}

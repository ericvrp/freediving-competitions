import { NextResponse } from "next/server";

export const revalidate = 1 * 60;

export async function GET() {
  console.log("/api/cron is here");

  return NextResponse.json({
    message: `Hello Cron! (${new Date().toISOString()})`,
  });
}

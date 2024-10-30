import { NextResponse } from "next/server";

export async function GET() {
  const { headers } = NextResponse.next();
  if (headers.get("Authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // console.log("/api/cron was here!!!");

  return NextResponse.json({
    message: `Hello Cron! (${new Date().toISOString()})`,
  });
}

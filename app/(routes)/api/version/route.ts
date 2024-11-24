import { NextResponse } from "next/server";
import packageJson from "../../../../package.json";

// Force Next.js to revalidate this route every 1 minutes
export const revalidate = 1 * 60;

export async function GET() {
  return NextResponse.json({ version: packageJson.version });
}

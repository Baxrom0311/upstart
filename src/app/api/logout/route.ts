import { NextRequest, NextResponse } from "next/server";
import { clearCurrentUser } from "@/lib/session";

export async function POST(req: NextRequest) {
  await clearCurrentUser();
  return NextResponse.redirect(new URL("/login", req.url));
}

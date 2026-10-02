import { NextRequest, NextResponse } from "next/server";
import { setCurrentUser } from "@/lib/session";

export async function POST(req: NextRequest) {
  const form = await req.formData();
  const userId = form.get("userId");
  if (typeof userId !== "string" || !userId) {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  await setCurrentUser(userId);
  return NextResponse.redirect(new URL("/dashboard", req.url));
}

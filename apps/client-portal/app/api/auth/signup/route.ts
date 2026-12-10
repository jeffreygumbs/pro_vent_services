import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "This signup endpoint is disabled. Use the Better Auth sign-up flow." },
    { status: 410 },
  );
}

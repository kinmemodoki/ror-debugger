import { NextResponse } from "next/server";
import { cookies } from "next/headers";

// Get passkeys from cookie (for debugging)
export async function GET() {
  const cookieStore = await cookies();
  const passkeysCookie = cookieStore.get("passkeys");

  if (!passkeysCookie) {
    return NextResponse.json({ passkeys: [] });
  }

  try {
    const passkeys = JSON.parse(passkeysCookie.value);
    return NextResponse.json({ passkeys });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to parse passkeys cookie" },
      { status: 500 }
    );
  }
}

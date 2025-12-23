import { NextResponse } from "next/server";
import { headers } from "next/headers";

export async function GET() {
  const headersList = await headers();
  const host = headersList.get("host") || "";

  // Determine which domain we're on and return the other domain
  let origins: string[];

  if (host.includes("ror1")) {
    origins = ["https://ror2.kinmemodoki.net"];
  } else if (host.includes("ror2")) {
    origins = ["https://ror1.kinmemodoki.net"];
  } else {
    // Localhost development: include both domains
    origins = [
      "https://ror1.kinmemodoki.net",
      "https://ror2.kinmemodoki.net",
    ];
  }

  // Return ROR configuration with proper Content-Type
  return NextResponse.json(
    { origins },
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
}

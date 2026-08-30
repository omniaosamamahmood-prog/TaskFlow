import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/get-session";

export async function requireAuth() {
  const session = await getAuthSession();

  if (!session?.user?.id) {
    return {
      session: null,
      response: NextResponse.json({ message: "Unauthorized" }, { status: 401 }),
    };
  }

  return { session, response: null };
}

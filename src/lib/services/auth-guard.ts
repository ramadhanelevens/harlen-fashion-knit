import { NextResponse } from "next/server";
import { getCurrentUser, SessionUser } from "@/lib/auth";

export async function requireAuthUser(): Promise<
  { user: SessionUser; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: "Silakan masuk terlebih dahulu untuk melanjutkan." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireAdminUser(): Promise<
  { user: SessionUser; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  const authResult = await requireAuthUser();
  if (authResult.errorResponse) return authResult;
  if (authResult.user.role !== "admin") {
    return {
      errorResponse: NextResponse.json(
        { error: "Akses ditolak. Khusus administrator." },
        { status: 403 }
      ),
    };
  }
  return { user: authResult.user };
}

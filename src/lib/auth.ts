import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

const trustedOrigins = [
  process.env.BETTER_AUTH_URL,
  process.env.NEXT_PUBLIC_APP_URL,
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
  process.env.VERCEL_BRANCH_URL
    ? `https://${process.env.VERCEL_BRANCH_URL}`
    : undefined,
  process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : undefined,
].filter((origin): origin is string => Boolean(origin));

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  ...(trustedOrigins.length > 0 ? { trustedOrigins } : {}),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 hari
    updateAge: 60 * 60 * 24, // 1 hari
  },
});

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
};

/**
 * Mengambil session pengguna aktif dari request headers (Server Component / Route Handler).
 */
export async function getCurrentSession() {
  const reqHeaders = await headers();
  return auth.api.getSession({ headers: reqHeaders });
}

/**
 * Mengambil user aktif atau null jika belum login.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getCurrentSession();
  if (!session?.user) return null;
  const user = session.user as SessionUser;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role ?? "customer",
    phone: user.phone ?? null,
  };
}

import type { Session } from "next-auth";

export async function getPublicPageSession(): Promise<Session | null> {
  if (!process.env.DATABASE_URL) return null;

  const [{ getServerSession }, { authOptions }] = await Promise.all([
    import("next-auth"),
    import("./auth"),
  ]);
  return getServerSession(authOptions);
}

import { timingSafeEqual } from "node:crypto";
import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "@/lib/db";

const providers: NextAuthOptions["providers"] = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  );
}

if (
  process.env.ENABLE_TEST_AUTH === "true" &&
  process.env.NODE_ENV !== "production" &&
  process.env.TEST_AUTH_SECRET
) {
  providers.push(
    CredentialsProvider({
      id: "development-fixture",
      name: "Development fixture",
      credentials: {
        email: { label: "Seeded test account email", type: "email" },
        secret: { label: "Development fixture secret", type: "password" },
      },
      async authorize(credentials) {
        const supplied = credentials?.secret;
        const expected = process.env.TEST_AUTH_SECRET;
        if (!supplied || !expected) return null;
        const suppliedBytes = Buffer.from(supplied);
        const expectedBytes = Buffer.from(expected);
        if (
          suppliedBytes.length !== expectedBytes.length ||
          !timingSafeEqual(suppliedBytes, expectedBytes)
        ) {
          return null;
        }

        const email = credentials?.email?.trim().toLowerCase();
        const fixtureEmails = [
          process.env.TEST_ADMIN_EMAIL ?? "admin@example.invalid",
          process.env.TEST_CLIENT_EMAIL ?? "client@example.invalid",
        ].map((value) => value.trim().toLowerCase());
        if (!email || !fixtureEmails.includes(email) || !email.endsWith(".invalid")) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user || user.status !== "ACTIVE") return null;
        return { id: user.id, name: user.name, email: user.email, image: user.image };
      },
    }),
  );
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers,
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider === "development-fixture") {
        return process.env.NODE_ENV !== "production" && process.env.ENABLE_TEST_AUTH === "true";
      }
      if (account?.provider !== "google") return false;
      const googleProfile = profile as { email_verified?: boolean; email?: string } | undefined;
      return googleProfile?.email_verified === true && Boolean(googleProfile.email);
    },
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      return token;
    },
    async session({ session, token }) {
      if (!token.sub || !session.user) return session;
      const user = await prisma.user.findUnique({
        where: { id: token.sub },
        select: { id: true, role: true, status: true, profileCompletedAt: true },
      });
      if (!user || user.status !== "ACTIVE") {
        session.user.id = "";
        session.user.profileCompleted = false;
        session.user.role = "CLIENT";
        return session;
      }
      session.user.id = user.id;
      session.user.role = user.role;
      session.user.profileCompleted = Boolean(user.profileCompletedAt);
      return session;
    },
  },
};

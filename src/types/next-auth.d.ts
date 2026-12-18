import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: "ADMIN" | "CLIENT";
      profileCompleted: boolean;
    } & DefaultSession["user"];
  }
}

import type { DefaultSession } from "next-auth";

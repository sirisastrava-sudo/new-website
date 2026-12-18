import { createHash } from "node:crypto";
import { getServerSession } from "next-auth";
import type { NextRequest } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ZodError } from "zod";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function requireUser() {
  const session = await getServerSession(authOptions);
  const userId = session?.user?.id;
  if (!userId) throw new ApiError("Sign in is required.", 401);
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });
  if (!user || user.status !== "ACTIVE") throw new ApiError("This account is unavailable.", 401);
  return user;
}

export async function requireRole(role: "ADMIN" | "CLIENT") {
  const user = await requireUser();
  if (user.role !== role) throw new ApiError("You do not have permission to access this resource.", 403);
  return user;
}

export async function requireCompletedProfile(role: "ADMIN" | "CLIENT") {
  const user = await requireRole(role);
  if (!user.profile || !user.profileCompletedAt) {
    throw new ApiError("Complete your profile before continuing.", 409);
  }
  return user;
}

export function assertSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  let matches = false;
  try {
    matches = Boolean(origin && new URL(origin).origin === new URL(request.url).origin);
  } catch {
    matches = false;
  }
  if (!matches) {
    throw new ApiError("A same-origin request is required.", 403);
  }
}

export async function enforceRateLimit(
  request: NextRequest,
  action: string,
  limit = 10,
  windowMs = 60_000,
) {
  const source = request.headers.get("x-real-ip") ?? "shared";
  const key = createHash("sha256").update(`${action}:${source}`).digest("hex");
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowMs);
  await prisma.$executeRaw`
    INSERT INTO "RateLimitCounter" ("key", "hits", "resetAt")
    VALUES (${key}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "hits" = CASE
        WHEN "RateLimitCounter"."resetAt" <= ${now} THEN 1
        ELSE "RateLimitCounter"."hits" + 1
      END,
      "resetAt" = CASE
        WHEN "RateLimitCounter"."resetAt" <= ${now} THEN ${resetAt}
        ELSE "RateLimitCounter"."resetAt"
      END
  `;
  const counter = await prisma.rateLimitCounter.findUnique({ where: { key } });
  if (!counter) throw new ApiError("Unable to apply request throttling.", 503);
  await prisma.rateLimitCounter.deleteMany({ where: { resetAt: { lt: now } } });
  if (counter.hits > limit) throw new ApiError("Too many requests. Please try again shortly.", 429);
}

export function apiErrorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof ZodError) {
    return Response.json({ error: "The submitted data is invalid.", issues: error.issues.map(({ path, message }) => ({ field: path.join("."), message })) }, { status: 400 });
  }
  console.error("API request failed:", error);
  return Response.json({ error: "The request could not be completed." }, { status: 500 });
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    throw new ApiError("The request body must be valid JSON.", 400);
  }
}

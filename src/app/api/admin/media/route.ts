import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest } from "next/server";
import { ApiError, apiErrorResponse, assertSameOrigin, enforceRateLimit, requireCompletedProfile } from "@/lib/api";
import { prisma } from "@/lib/db";
import { detectImageType, safeOriginalName } from "@/lib/media";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const uploadDirectory = path.join(process.cwd(), "public", "uploads");

export async function GET() {
  try {
    await requireCompletedProfile("ADMIN");
    const assets = await prisma.mediaAsset.findMany({
      include: { uploadedBy: { select: { profile: { select: { fullName: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return Response.json({ assets });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  let savedFile: string | null = null;
  try {
    assertSameOrigin(request);
    await enforceRateLimit(request, "admin-media", 10, 60_000);
    const admin = await requireCompletedProfile("ADMIN");
    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > MAX_FILE_SIZE + 32_768) throw new ApiError("Image uploads are limited to 5 MiB.", 413);

    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) throw new ApiError("Choose an image file to upload.", 400);
    if (file.size < 1 || file.size > MAX_FILE_SIZE) throw new ApiError("Image uploads are limited to 5 MiB.", 413);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const detected = detectImageType(bytes);
    if (!detected || detected.contentType !== file.type) {
      throw new ApiError("Only valid PNG, JPEG, and WebP image files are accepted.", 415);
    }

    const assetId = randomUUID();
    const storageKey = `${assetId}.${detected.extension}`;
    savedFile = path.join(uploadDirectory, storageKey);
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(savedFile, bytes, { flag: "wx" });
    const originalName = safeOriginalName(file.name);
    const asset = await prisma.$transaction(async (transaction) => {
      const saved = await transaction.mediaAsset.create({
        data: {
          fileName: originalName,
          contentType: detected.contentType,
          storageKey,
          publicUrl: `/uploads/${storageKey}`,
          uploadedById: admin.id,
        },
      });
      await transaction.adminAuditLog.create({
        data: { actorId: admin.id, action: "MEDIA_UPLOADED", entityType: "media_asset", entityId: saved.id },
      });
      return saved;
    });
    return Response.json({ asset }, { status: 201 });
  } catch (error) {
    if (savedFile) {
      try {
        await unlink(savedFile);
      } catch (cleanupError) {
        console.error("Failed to remove an unregistered media upload:", cleanupError);
      }
    }
    return apiErrorResponse(error);
  }
}

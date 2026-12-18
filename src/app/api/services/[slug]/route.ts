import { prisma } from "@/lib/db";
import { apiErrorResponse } from "@/lib/api";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const service = await prisma.service.findFirst({ where: { slug, published: true } });
    if (!service) return Response.json({ error: "Service not found." }, { status: 404 });
    return Response.json({ service });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

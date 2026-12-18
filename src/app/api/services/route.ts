import { apiErrorResponse } from "@/lib/api";
import { listPublicServices } from "@/lib/services";

export async function GET() {
  try {
    const services = await listPublicServices();
    return Response.json({ services });
  } catch (error) {
    return apiErrorResponse(error);
  }
}

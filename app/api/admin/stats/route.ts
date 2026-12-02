import { handleApiError, jsonOk, requireAdminApi } from "@/lib/api-helpers";
import { getDashboardStats } from "@/lib/portfolio-data";

export async function GET() {
  const { response } = await requireAdminApi();
  if (response) return response;

  try {
    const stats = await getDashboardStats();
    return jsonOk(stats);
  } catch (error) {
    return handleApiError(error, "Failed to load dashboard statistics");
  }
}

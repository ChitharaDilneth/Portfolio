import { handleApiError, jsonOk } from "@/lib/api-helpers";
import { getPortfolioSyncToken } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const syncToken = await getPortfolioSyncToken();
    return jsonOk({
      syncToken,
      timestamp: Date.now(),
    });
  } catch (error) {
    return handleApiError(error, "Failed to read portfolio sync version");
  }
}

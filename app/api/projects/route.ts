import { createCollectionHandlers } from "@/lib/crud-route";
import { projectSchema, slugify } from "@/lib/validations";
import { Project } from "@/models/Project";

export const dynamic = "force-dynamic";

const handlers = createCollectionHandlers({
  model: Project,
  schema: projectSchema,
  sort: { featured: -1, order: 1, createdAt: -1 },
  resourceName: "project",
  buildFilter: (request) => {
    const filter: Record<string, unknown> = {};
    const category = request.nextUrl.searchParams.get("category");
    const featured = request.nextUrl.searchParams.get("featured");
    if (category && category !== "All") {
      filter.category = category;
    }
    if (featured === "true") {
      filter.featured = true;
    }
    return filter;
  },
  transformInput: (data, adminId, isCreate) => {
    const slug = data.slug && data.slug.length > 0 ? data.slug : slugify(data.title);
    return {
      ...data,
      slug,
      ...(isCreate ? { createdBy: adminId } : {}),
    };
  },
});

export const { GET, POST } = handlers;

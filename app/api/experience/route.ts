import { createCollectionHandlers } from "@/lib/crud-route";
import { experienceSchema } from "@/lib/validations";
import { Experience } from "@/models/Experience";

export const dynamic = "force-dynamic";

const handlers = createCollectionHandlers({
  model: Experience,
  schema: experienceSchema,
  sort: { order: 1, createdAt: -1 },
  resourceName: "experience",
});

export const { GET, POST } = handlers;

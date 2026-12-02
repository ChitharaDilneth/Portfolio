import { createCollectionHandlers } from "@/lib/crud-route";
import { certificateSchema } from "@/lib/validations";
import { Certificate } from "@/models/Certificate";

const handlers = createCollectionHandlers({
  model: Certificate,
  schema: certificateSchema,
  sort: { order: 1, createdAt: -1 },
  resourceName: "certificate",
});

export const { GET, POST } = handlers;

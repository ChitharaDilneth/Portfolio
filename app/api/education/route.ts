import { createCollectionHandlers } from "@/lib/crud-route";
import { educationSchema } from "@/lib/validations";
import { Education } from "@/models/Education";

const handlers = createCollectionHandlers({
  model: Education,
  schema: educationSchema,
  sort: { order: 1, createdAt: -1 },
  resourceName: "education",
});

export const { GET, POST } = handlers;

import { createItemHandlers } from "@/lib/crud-route";
import { educationSchema } from "@/lib/validations";
import { Education } from "@/models/Education";

const handlers = createItemHandlers({
  model: Education,
  schema: educationSchema,
  resourceName: "education",
});

export const { GET, PUT, DELETE } = handlers;

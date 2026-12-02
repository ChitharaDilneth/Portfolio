import { createItemHandlers } from "@/lib/crud-route";
import { experienceSchema } from "@/lib/validations";
import { Experience } from "@/models/Experience";

const handlers = createItemHandlers({
  model: Experience,
  schema: experienceSchema,
  resourceName: "experience",
});

export const { GET, PUT, DELETE } = handlers;

import { createItemHandlers } from "@/lib/crud-route";
import { skillSchema } from "@/lib/validations";
import { Skill } from "@/models/Skill";

const handlers = createItemHandlers({
  model: Skill,
  schema: skillSchema,
  resourceName: "skill",
});

export const { GET, PUT, DELETE } = handlers;

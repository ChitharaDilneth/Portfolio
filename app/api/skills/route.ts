import { createCollectionHandlers } from "@/lib/crud-route";
import { skillSchema } from "@/lib/validations";
import { Skill } from "@/models/Skill";

export const dynamic = "force-dynamic";

const handlers = createCollectionHandlers({
  model: Skill,
  schema: skillSchema,
  sort: { category: 1, order: 1, name: 1 },
  resourceName: "skill",
});

export const { GET, POST } = handlers;

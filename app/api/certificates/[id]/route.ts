import { createItemHandlers } from "@/lib/crud-route";
import { certificateSchema } from "@/lib/validations";
import { Certificate } from "@/models/Certificate";

const handlers = createItemHandlers({
  model: Certificate,
  schema: certificateSchema,
  resourceName: "certificate",
});

export const { GET, PUT, DELETE } = handlers;

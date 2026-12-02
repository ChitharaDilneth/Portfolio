import { createItemHandlers } from "@/lib/crud-route";
import { socialLinkSchema } from "@/lib/validations";
import { SocialLink } from "@/models/SocialLink";

const handlers = createItemHandlers({
  model: SocialLink,
  schema: socialLinkSchema,
  resourceName: "social link",
});

export const { GET, PUT, DELETE } = handlers;

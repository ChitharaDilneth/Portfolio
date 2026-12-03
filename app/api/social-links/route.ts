import { createCollectionHandlers } from "@/lib/crud-route";
import { socialLinkSchema } from "@/lib/validations";
import { SocialLink } from "@/models/SocialLink";

export const dynamic = "force-dynamic";

const handlers = createCollectionHandlers({
  model: SocialLink,
  schema: socialLinkSchema,
  sort: { order: 1, createdAt: -1 },
  resourceName: "social link",
});

export const { GET, POST } = handlers;

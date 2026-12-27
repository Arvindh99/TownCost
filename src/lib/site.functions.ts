import { createServerFn } from "@tanstack/react-start";

import { resolveSiteOrigin } from "./site.server";

export const getSiteOrigin = createServerFn({ method: "GET" }).handler(async () => {
  return resolveSiteOrigin();
});

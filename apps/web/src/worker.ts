import handler from "vinext/server/fetch-handler";

import { withoutStoredFailure } from "./lib/build-files";

export * from "vinext/server/fetch-handler";

/** vinext's own handler, except that a missing build file is never cached. */
type Fetch = (typeof handler)["fetch"];

const worker = {
  ...handler,
  async fetch(...[request, env, ctx]: Parameters<Fetch>) {
    return withoutStoredFailure(request, await handler.fetch(request, env, ctx));
  },
};

export default worker;

// The Assistant's suggested questions (README: Suggested questions): one
// public, read-only route the app asks for the questions each page offers.
// Its own Worker and D1 database, apart from the receipt scanner and the
// Assistant's answers, so changing the questions never touches either.
//
// The main module exports only functions: workerd treats every named export
// as an entrypoint and refuses to start on a constant.

import { type Env, handleSuggestions, json } from './suggestions';

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/suggestions') {
      return handleSuggestions(request, env, ctx);
    }
    return json({ error: 'not_found' }, 404);
  },
};

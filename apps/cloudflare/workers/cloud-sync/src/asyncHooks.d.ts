// workerd has this one (nodejs_compat), and @cloudflare/workers-types does not declare it.
declare module 'node:async_hooks' {
  export class AsyncLocalStorage<T> {
    run<R>(store: T, callback: () => R): R;
    getStore(): T | undefined;
  }
}

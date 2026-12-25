// Just enough of React to run one provider component in a Node test, so its
// callbacks can be driven without a device or a renderer. As in React, a state
// updater runs at the next render, not when it is called, and effects run
// after it.

type Cleanup = (() => void) | void;
interface Hook {
  value?: unknown;
  queue?: unknown[];
  set?: (next: unknown) => void;
  deps?: readonly unknown[];
  cleanup?: Cleanup;
}
interface Element {
  type: unknown;
  props: Record<string, unknown>;
  children: unknown[];
}

let hooks: Hook[] = [];
let cursor = 0;
let dirty = true;
let effects: (() => void)[] = [];

const nextHook = (): [Hook, boolean] => {
  const fresh = cursor === hooks.length;
  if (fresh) hooks.push({});
  return [hooks[cursor++], fresh];
};
const changed = (a?: readonly unknown[], b?: readonly unknown[]) =>
  !a || !b || a.length !== b.length || a.some((item, index) => !Object.is(item, b[index]));
const settle = (next: unknown, value: unknown) =>
  typeof next === 'function' ? (next as (current: unknown) => unknown)(value) : next;

function useState(initial?: unknown) {
  const [hook, fresh] = nextHook();
  if (fresh) {
    hook.value = settle(initial, undefined);
    hook.queue = [];
    hook.set = (next) => {
      hook.queue?.push(next);
      dirty = true;
    };
  }
  for (const next of hook.queue?.splice(0) ?? []) hook.value = settle(next, hook.value);
  return [hook.value, hook.set];
}
function memoize(make: () => unknown, deps?: readonly unknown[]) {
  const [hook] = nextHook();
  if (changed(hook.deps, deps)) {
    hook.value = make();
    hook.deps = deps;
  }
  return hook.value;
}
function runAfterRender(run: () => Cleanup, deps?: readonly unknown[]) {
  const [hook] = nextHook();
  if (!changed(hook.deps, deps)) return;
  hook.deps = deps;
  effects.push(() => {
    if (typeof hook.cleanup === 'function') hook.cleanup();
    hook.cleanup = run();
  });
}

const api = {
  useState,
  useMemo: memoize,
  useEffect: runAfterRender,
  useLayoutEffect: runAfterRender,
  useRef: (value?: unknown) => memoize(() => ({ current: value }), []),
  useCallback: (callback: unknown, deps?: readonly unknown[]) => memoize(() => callback, deps),
  createContext: (value: unknown) => {
    const context: Record<string, unknown> = { value };
    context.Provider = { context };
    return context;
  },
  useContext: (context: { value: unknown }) => context.value,
  createElement: (
    type: unknown,
    props: Record<string, unknown> | null,
    ...children: unknown[]
  ) => ({
    type,
    props: props ?? {},
    children,
  }),
  memo: (component: unknown) => component,
  forwardRef: (component: unknown) => component,
  Component: class {},
  Fragment: 'fragment',
};
/** What `jest.mock('react')` returns. */
export const hooksReact = { __esModule: true, default: api, ...api };

function provide(node: unknown): void {
  if (Array.isArray(node)) node.forEach(provide);
  if (!node || typeof node !== 'object') return;
  const element = node as Element;
  const context = (element.type as { context?: { value: unknown } } | null)?.context;
  if (context) context.value = element.props.value;
  provide(element.children);
}

/** Renders until no state is waiting, then what `useContext` reads is up to date. */
export function renderProvider(component: (props: never) => unknown): void {
  for (let pass = 0; dirty || effects.length > 0; pass += 1) {
    if (pass > 50) throw new Error('The provider never settles');
    dirty = false;
    cursor = 0;
    provide(component({ children: null } as never));
    effects.splice(0).forEach((run) => run());
  }
}

export function resetHooks(): void {
  hooks.forEach((hook) => typeof hook.cleanup === 'function' && hook.cleanup());
  hooks = [];
  effects = [];
  dirty = true;
}

/** Stands in for a native module: any property, call or `new` gives itself back. */
export function anyModule(): unknown {
  const any: unknown = new Proxy(function stub() {}, {
    get: (_target, key) =>
      key === '__esModule'
        ? true
        : key === 'then'
          ? undefined
          : key === Symbol.toPrimitive
            ? () => 'stub'
            : any,
    apply: () => any,
    construct: () => any as object,
  });
  return any;
}

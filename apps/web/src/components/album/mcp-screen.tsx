"use client";

import { useEffect, useState } from "react";

import { AlbumApiError, call, type SessionUser } from "./api";
import { Page } from "./join-screen";
import { SignInHero } from "./sign-in";
import { useSite, type McpRoute } from "./site";
import { Button, Spinner } from "./ui";

type Row = Record<string, string | number | null>;
type Change = { op: string; table: string; id: string; before: Row | null; after: Row | null };
type Answer = {
  destination?: string;
  canPropose?: boolean;
  changes?: Change[];
  connections?: { id: string; destination: string; canPropose: boolean }[];
  redirect?: string;
  status?: string;
};

const outcomes: Record<string, string> = {
  applied: "Changes saved. Your devices will pick them up on their next sync.",
  declined: "Declined. Nothing changed.",
  conflict: "Nothing changed. A record changed or a related record conflicts. Ask for a new proposal.",
  unknown: "We couldn’t confirm the result. Check your records before trying again.",
  expired: "This request expired, was already handled or belongs to a different account.",
  sync_required: "Turn on Cloud Sync in Money2Time with this account and an active Pro plan. Then try again.",
  wrong_account: "Your account changed. Reload this page before continuing.",
};

function problem(error: unknown) {
  return (error instanceof AlbumApiError && outcomes[error.code]) || "Couldn’t confirm the request. Check your connection and reload this page.";
}

export function McpScreen({ route }: { route: McpRoute }) {
  const { user, setUser } = useSite();
  if (!user) return (
    <Page wide="lg">
      <SignInHero pose="waving" title="Connect your assistant" body="Sign in with the same account you use for Money2Time Cloud Sync." context="mcp" onSignedIn={setUser} />
    </Page>
  );
  return <SignedIn key={user.id} route={route} user={user} />;
}

function SignedIn({ route: { kind, id }, user }: { route: McpRoute; user: SessionUser }) {
  const { signOut, go } = useSite();
  const [answer, setAnswer] = useState<Answer>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [readOnly, setReadOnly] = useState(false);
  const account = user.id;
  useEffect(() => {
    let active = true;
    call<Answer>("/mcp", { method: "POST", body: { kind, id, account, action: "view" } })
      .then(data => active && setAnswer(data))
      .catch(error => active && setMessage(problem(error)));
    return () => { active = false; };
  }, [kind, id, account]);

  async function decide(action: "approve" | "decline", target = id) {
    setBusy(true);
    try {
      const data = await call<Answer>("/mcp", { method: "POST", body: { kind, id: target, account, action, readOnly } });
      if (data.redirect) window.location.replace(data.redirect);
      else if (data.connections) setAnswer(data);
      else setMessage(outcomes[data.status ?? "unknown"] ?? outcomes.unknown);
    } catch (error) {
      setMessage(problem(error));
    } finally {
      setBusy(false);
    }
  }

  const connect = kind === "connect";
  return (
    <Page>
      <main className="my-auto space-y-5 pb-12 text-[15px] [overflow-wrap:anywhere]" lang="en">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-tight">{connect ? "Connect your assistant" : kind === "review" ? "Review changes" : "Connected assistants"}</h1>
          <p className="text-foreground-soft">{user.email} · <button type="button" className="font-semibold underline" onClick={() => void signOut()}>Switch account</button></p>
        </div>
        {message ? <p role="status">{message}</p> : !answer ? <Spinner /> : answer.connections ? (
          <>
            <p>In your assistant, add this remote MCP server and choose OAuth when prompted.</p>
            <code className="block select-all rounded-2xl border border-border bg-card p-4 text-sm">https://mcp.money2time.com/mcp</code>
            {!answer.connections.length && <p>No assistants connected.</p>}
            {answer.connections.map(item => (
              <div key={item.id} className="flex items-center justify-between gap-3">
                <div><strong>{item.destination}</strong><p className="text-sm text-foreground-soft">{item.canPropose ? "Read and propose changes" : "Read only"}</p></div>
                <Button tone="danger" size="sm" disabled={busy} onClick={() => void decide("decline", item.id)}>Disconnect</Button>
              </div>
            ))}
          </>
        ) : (
          <>
            <section className="space-y-4 rounded-[24px] border border-border bg-card p-5 shadow-[var(--shadow-soft)]">
              <p><strong className="block text-[17px]">{answer.destination}</strong>
                {connect ? "will be able to read all your personal Cloud Sync records, including financial details, notes and locations." : "requested these changes to your personal Cloud Sync data."}
              </p>
              {connect && (answer.canPropose ? (
                <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-background p-4">
                  <input className="mt-1 size-4 shrink-0 accent-primary" type="checkbox" checked={!readOnly} onChange={event => setReadOnly(!event.target.checked)} />
                  <span><strong className="block">Allow change requests</strong>
                    {readOnly ? "Read only. Your assistant can’t request edits." : "You’ll need to review and approve each request before anything changes."}
                  </span>
                </label>
              ) : <strong className="block">Read only</strong>)}
              {connect && <p>Only connect if you started this request and trust this destination. You can disconnect at any time.</p>}
              {answer.changes?.map(change => <Diff key={change.table + ":" + change.id} change={change} />)}
            </section>
            {!connect && <p className="text-[14px] text-foreground-soft">Approving saves all changes and syncs them to your devices.</p>}
            <div className="flex gap-3">
              <Button className="flex-1" tone="plain" disabled={busy} onClick={() => void decide("decline")}>Decline</Button>
              <Button className="grow" disabled={busy} onClick={() => void decide("approve")}>{connect ? "Allow access" : "Approve changes"}</Button>
            </div>
          </>
        )}
        {kind !== "connections" && <button type="button" className="block w-full text-center text-sm font-semibold text-primary" onClick={() => go({ name: "mcp", kind: "connections", id: "" })}>Manage connections</button>}
      </main>
    </Page>
  );
}

function Diff({ change: { op, table, id, before, after } }: { change: Change }) {
  const record = before ?? after;
  const keys = Object.keys(after ?? before ?? {}).filter(field => field !== "id" && (op !== "update" || before?.[field] !== after?.[field]));
  const title = [record?.name ?? record?.note, record?.date, record?.currency].filter(Boolean).join(" · ");
  return (
    <section className="space-y-2 border-t border-border pt-4">
      <h2 className="font-bold capitalize">{op} · {table.replaceAll("_", " ")}</h2>
      {title && <p dir="auto">{title}</p>}
      <p className="font-mono text-xs text-foreground-soft">{id}</p>
      <dl className="divide-y divide-border rounded-2xl bg-background px-3">
        {keys.map(field => (
          <div key={field} className="flex flex-wrap justify-between gap-x-2 py-2 text-sm">
            <dt className="capitalize text-foreground-soft">{field.replaceAll("_", " ")}</dt>
            <dd className="whitespace-pre-wrap font-semibold tabular-nums">
              {before && <bdi>{JSON.stringify(before[field] ?? null)}</bdi>}
              {before && after && <span aria-label=" changes to " className="px-2">→</span>}
              {after && <bdi className="text-primary">{JSON.stringify(after[field] ?? null)}</bdi>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

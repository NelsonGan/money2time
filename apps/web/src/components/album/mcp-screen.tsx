"use client";

import { useEffect, useState } from "react";

import { AlbumApiError, call, type SessionUser } from "./api";
import { Page } from "./join-screen";
import { SignInHero } from "./sign-in";
import { useSite, type McpRoute } from "./site";
import { Button, Spinner } from "./ui";

const options = {
  read: { title: "Read only", detail: "Your assistant can answer questions without changing records." },
  confirm: { title: "Confirm in agent", detail: "Review changes in your assistant. Turn off automatic approvals there if you want to confirm every edit." },
  full: { title: "Full allow", detail: "Your assistant can add, edit and delete records immediately, without asking you. In a group, everyone sees the change." },
};
type Mode = keyof typeof options;
type Connection = { id: string; destination: string; mode: Mode };
type Answer = { destination?: string; mode?: Mode; connections?: Connection[]; redirect?: string };

const errors: Record<string, string> = {
  expired: "The request expired or the connection changed. Start again in your assistant.",
  sync_required: "Turn on Cloud Sync in Money2Time with this account and an active Pro plan. Let your phone finish syncing, then try again.",
  wrong_account: "Your account changed. Reload this page before continuing.",
};

function problem(error: unknown) {
  return (error instanceof AlbumApiError && errors[error.code]) || "Couldn’t confirm the request. Check your connection and reload this page.";
}

export function McpScreen({ route }: { route: McpRoute }) {
  const { user, setUser } = useSite();
  if (!user) return (
    <Page wide="lg" homeLabel="Connected assistants">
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
  const [mode, setMode] = useState<Mode>("confirm");
  const [editing, setEditing] = useState("");
  const account = user.id;
  useEffect(() => {
    let active = true;
    call<Answer>("/mcp", { method: "POST", body: { kind, id, account, action: "view" } })
      .then(data => {
        if (active) {
          setMode(data.mode ?? "confirm");
          setAnswer(data);
        }
      })
      .catch(error => active && setMessage(problem(error)));
    return () => { active = false; };
  }, [kind, id, account]);

  async function decide(action: "approve" | "decline" | "set_mode" | "disconnect", target = id) {
    setBusy(true);
    try {
      const data = await call<Answer>("/mcp", { method: "POST", body: { kind, id: target, account, action, mode } });
      if (data.redirect) window.location.replace(data.redirect);
      else {
        setAnswer(data);
        setEditing("");
      }
    } catch (error) {
      setMessage(problem(error));
    } finally {
      setBusy(false);
    }
  }

  const connect = kind === "connect";
  return (
    <Page homeLabel="Connected assistants">
      <main className="my-auto space-y-5 pb-12 text-[15px] [overflow-wrap:anywhere]" lang="en">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-tight">{connect ? "Connect your assistant" : "Connected assistants"}</h1>
          <p className="text-foreground-soft">{user.email} · <button type="button" className="font-semibold underline" onClick={() => void signOut()}>Switch account</button></p>
        </div>
        {message ? <p role="status">{message}</p> : !answer ? <Spinner /> : answer.connections ? (
          <>
            <p>In your assistant, add this remote MCP server and choose OAuth when prompted.</p>
            <code className="block select-all rounded-2xl border border-border bg-card p-4 text-sm">https://mcp.money2time.com/mcp</code>
            {!answer.connections.length && <p>No assistants connected.</p>}
            {answer.connections.map(item => (
              <section key={item.id} className="space-y-3 rounded-[24px] border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-3">
                  <div><strong>{item.destination}</strong><p className="text-sm text-foreground-soft">{options[item.mode].title}</p></div>
                  <Button tone="danger" size="sm" disabled={busy} onClick={() => void decide("disconnect", item.id)}>Disconnect</Button>
                </div>
                {item.mode === "read" ? <p className="text-sm">Reconnect in your assistant to request write access.</p> : editing === item.id ? (
                  <>
                    <Choices mode={mode} onChange={setMode} busy={busy} />
                    {mode === "read" && <p>To restore write access later, reconnect in your assistant.</p>}
                    <div className="flex gap-3">
                      <Button tone="plain" disabled={busy} onClick={() => setEditing("")}>Cancel</Button>
                      <Button className="grow" disabled={busy || mode === item.mode} onClick={() => void decide("set_mode", item.id)}>Save access</Button>
                    </div>
                  </>
                ) : <button type="button" disabled={busy} className="font-semibold text-primary" onClick={() => { setMode(item.mode); setEditing(item.id); }}>Change access</button>}
              </section>
            ))}
          </>
        ) : (
          <>
            <section className="space-y-4 rounded-[24px] border border-border bg-card p-5 shadow-[var(--shadow-soft)]">
              <p><strong className="block text-[17px]">{answer.destination}</strong>
                will be able to read all your personal Cloud Sync records, including financial details, notes and locations, and the groups you share with friends.
              </p>
              {answer.mode === "read" ? <strong className="block">Read only</strong> : <Choices mode={mode} onChange={setMode} busy={busy} />}
              <p className="text-sm text-foreground-soft">Only connect if you started this request and trust this destination. You can disconnect at any time.</p>
            </section>
            <div className="flex gap-3">
              <Button className="flex-1" tone="plain" disabled={busy} onClick={() => void decide("decline")}>Decline</Button>
              <Button className="grow" disabled={busy} onClick={() => void decide("approve")}>{mode === "full" ? "Allow full access" : "Allow access"}</Button>
            </div>
          </>
        )}
        {connect && <button type="button" className="block w-full text-center text-sm font-semibold text-primary" onClick={() => go({ name: "mcp", kind: "connections", id: "" })}>Manage connections</button>}
      </main>
    </Page>
  );
}

function Choices({ mode, onChange, busy }: { mode: Mode; onChange: (next: Mode) => void; busy: boolean }) {
  return (
    <fieldset disabled={busy} className="space-y-1">
      <legend className="sr-only">Assistant access</legend>
      {(Object.keys(options) as Mode[]).map(key => (
        <label key={key} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3 ${mode === key ? "border-primary bg-background" : "border-transparent"}`}>
          <input className="mt-1 size-4 shrink-0 accent-primary" type="radio" name="access" checked={mode === key} onChange={() => onChange(key)} />
          <span><strong className="block">{options[key].title}</strong>
            <span className="block text-sm text-foreground-soft">{options[key].detail}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

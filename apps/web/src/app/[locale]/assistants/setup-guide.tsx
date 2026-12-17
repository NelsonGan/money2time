import type { ReactNode } from "react";

import { MEDIA_ORIGIN } from "@/lib/media";

// Browser captures live outside the web/ mirror so pruning local media leaves them intact.
const captures = MEDIA_ORIGIN + "/guides/mcp/2026-12-17";

function Website({ address }: { address: string }) {
  const split = address.lastIndexOf("/") + 1;
  return (
    <a className="font-semibold text-primary underline [overflow-wrap:anywhere]" href={`https://${address}`} target="_blank" rel="noopener noreferrer">
      {address.slice(0, split)}<wbr />{address.slice(split)}
    </a>
  );
}

type Step = [image: string, height: number, alt: string, instruction: ReactNode];

const finish: Step[] = [
  ["sign-in", 446, "Google and email sign-in options on Money2Time", <>
    When <strong>mcp.money2time.com</strong> opens, sign in with your Cloud Sync account. If you’re already signed in, check the email on the next screen.
  </>],
  ["access", 730, "Money2Time approval for Claude with Read only selected and Allow access highlighted", <>
    Check that the destination matches your assistant. The example shows Claude. Choose <strong>Read only</strong> to try it without allowing edits, then tap <strong>Allow access</strong>. Even read-only access shares your personal Cloud Sync records.
  </>],
];

const guides: { name: string; steps: Step[] }[] = [
  {
    name: "Claude",
    steps: [
      ["claude-add", 188, "Add beside the search field in Your plugins", <>
        In your browser, open <Website address="claude.ai/plugins/yours" />. On <strong>Your plugins</strong>, tap <strong>Add</strong>.
      </>],
      ["claude-menu", 154, "Add custom connector in Claude’s Add menu", <>
        Tap <strong>Add custom connector</strong>.
      </>],
      ["claude-url", 589, "Server URL field and Continue button in Claude", <>
        Paste the Money2Time address into <strong>Server URL</strong>. Review the warning and tap <strong>Continue</strong> if you trust the connector. If Claude asks for a name, enter Money2Time, then choose <strong>Connect</strong> when prompted.
      </>],
    ],
  },
  {
    name: "Gemini",
    steps: [
      ["gemini-add", 223, "Plus button beside Search on Gemini’s Connectors tab", <>
        In your browser, open <Website address="gemini.google.com/customize/connectors" />. On <strong>Connectors</strong>, tap <strong>+</strong> at the top right.
      </>],
      ["gemini-url", 448, "MCP Server URL field in Gemini’s connection dialog", <>
        Paste the address into <strong>MCP Server URL</strong>. Check that it ends in <strong>/mcp</strong>, then tap <strong>Next</strong>.
      </>],
      ["gemini-review", 376, "Risk acknowledgement above Connect in Gemini", <>
        Check the server address and Google account, then scroll through the permissions. If you agree, tick the box and tap <strong>Connect</strong>.
      </>],
    ],
  },
  {
    name: "ChatGPT",
    steps: [
      ["chatgpt-add", 178, "Add at the top right of ChatGPT’s Plugins page", <>
        In your browser, open <Website address="chatgpt.com/plugins" />. On <strong>Plugins</strong>, tap <strong>Add</strong>.
      </>],
      ["chatgpt-menu", 199, "Add custom MCP server in ChatGPT’s Add menu", <>
        Choose <strong>Add custom MCP server</strong>.
      </>],
      ["chatgpt-url", 448, "Money2Time name, server address and OAuth in ChatGPT", <>
        Enter <strong>Money2Time</strong> under Name. Choose <strong>Server URL</strong>, paste the address and leave Authentication set to <strong>OAuth</strong>.
      </>],
      ["chatgpt-review", 349, "Acknowledgement above Create as a plugin in ChatGPT", <>
        Scroll down and review the risks. If you agree, tick <strong>I understand and want to continue</strong>, then tap <strong>Create as a plugin</strong>. Choose <strong>Connect</strong> if prompted.
      </>],
    ],
  },
];

export function SetupGuide() {
  return (
    <>
      <p>Set up Money2Time on your assistant’s website using your phone’s browser. Choose a guide below and sign in if asked. If the option to add a server is missing, check whether your plan or workspace allows custom connectors.</p>
      {guides.map(({ name, steps }) => (
        <details key={name} name="assistant" className="rounded-2xl border border-border bg-card px-4">
          <summary className="cursor-pointer py-4 font-bold text-foreground">{name} · {steps.length + finish.length} steps</summary>
          <ol className="list-decimal space-y-6 pb-5 pl-5 marker:font-bold marker:text-primary">
            {[...steps, ...finish].map(([image, height, alt, instruction]) => (
              <li key={image}>
                <p className="mb-3">{instruction}</p>
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized for a phone */}
                <img className="h-auto w-full max-w-[390px] rounded-xl border border-border" src={`${captures}/${image}.webp`} alt={alt} width={390} height={height} loading="lazy" />
              </li>
            ))}
          </ol>
          <p className="pb-5">Back in {name}, start a chat and ask “Use Money2Time to show my account balances.” Compare the answer with your phone.</p>
        </details>
      ))}
    </>
  );
}

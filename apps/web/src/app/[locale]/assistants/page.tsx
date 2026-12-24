import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";

import { Footer, Header } from "@/components/site-chrome";
import { Link } from "@/i18n/navigation";
import { isLocale } from "@/i18n/routing";
import { CONTACT_EMAIL } from "@/lib/contact";
import {
  NO_CARD,
  pageAlternates,
  pageOpenGraph,
  pageTwitter,
  SITE_METADATA_BASE,
} from "@/lib/seo";
import { TUTORIALS } from "@/lib/tutorials";

/*
 * The public guide to the MCP connector, which the Claude, ChatGPT and Gemini
 * directories link to. In English for every locale for now, like the
 * connection pages on mcp.money2time.com. Keep it in step with the Worker's
 * tools (apps/cloudflare/workers/cloud-sync/src/mcp/server.ts) and README.md >
 * Connect an assistant with MCP.
 */
const SERVER_URL = "https://mcp.money2time.com/mcp";
const TITLE = "Money2Time for Claude, ChatGPT and Gemini";
const DESCRIPTION =
  "Connect your Money2Time data to an AI assistant: ask about spending, balances, budgets and bills, and add or fix entries, with every change confirmed by you.";

export async function generateMetadata({ params }: PageProps<"/[locale]/assistants">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return NO_CARD;
  return {
    alternates: pageAlternates("/assistants", locale),
    description: DESCRIPTION,
    metadataBase: SITE_METADATA_BASE,
    openGraph: pageOpenGraph({ description: DESCRIPTION, locale, path: "/assistants", title: TITLE }),
    title: TITLE,
    twitter: pageTwitter({ description: DESCRIPTION, locale, title: TITLE }),
  };
}

const READ_TOOLS: [string, string][] = [
  ["account_balances", "Every account's balance now, net worth, card due days, loans, goals, and your investments with their gain and what selling made."],
  ["balance_history", "Month-end balances and net worth for every month since your first entry."],
  ["summarize_transactions", "Spending or income totals by category, account, trip, merchant, month or weekday, with hours of work."],
  ["find_transactions", "Search entries by text, date, category, account, trip or amount."],
  ["budget_status", "This month's budget line by line, with what's left and your pace."],
  ["list_recurring", "Subscriptions, bills and salary, with the next date and the monthly cost."],
  ["split_balances", "Who owes you, and whom you owe, from split bills."],
  ["find_icons", "The app's logos, icons and card designs, and the pictures you added, to set on an account, category, subscription or investment."],
  ["app_help", "How to do something in the app, where a setting is, and whether a feature exists."],
  ["describe_data", "Your access mode, and the accounts, categories and trips to refer to."],
  ["read_rows", "Raw records, for anything the tools above don't cover."],
  ["get_profile", "Which Money2Time account is connected."],
  ["change_status", "Whether a proposed change was saved."],
];
const WRITE_TOOLS: [string, string][] = [
  ["write_changes", "Adds, edits, deletes or restores up to 20 records at once. In Confirm in agent, nothing is saved until you approve it."],
  ["upload_receipts", "Takes receipt PDFs and photos (up to 15 MB each) from the assistant, or from you through an upload box in the chat or a one-hour link, for write_changes to attach to transactions or tax claims. With Full allow, receipts for a transaction you name attach as they arrive."],
  ["upload_images", "The same upload for your own picture, as a logo, an icon, or the cover of a trip or goal."],
  ["upload_chat_files", "In ChatGPT, saves files you attached to the chat, with no upload box needed."],
  ["confirm_changes", "Passes on your approval or decline of a pending change, in assistants that can't show a confirmation form."],
];
const EXAMPLES = [
  "How much did I spend last month, and on what?",
  "Show my net worth for every month since 2019.",
  "Am I on track with my food budget this month?",
  "How are my investments doing, and what did I make by selling?",
  "What subscriptions do I pay for, and what do they cost a year?",
  "How many hours of work did my Grab rides cost this year?",
  "How do I split a dinner bill with friends in Money2Time?",
  "Log a RM 18.50 lunch at ZUS Coffee today, paid with TNG.",
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-xl font-bold text-foreground mb-3">{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function ToolTable({ rows }: { rows: [string, string][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[14px]">
        <tbody>
          {rows.map(([name, what]) => (
            <tr key={name} className="border-b border-border align-top">
              <td className="py-2 pr-4 font-mono text-[13px] text-foreground whitespace-nowrap">{name}</td>
              <td className="py-2">{what}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function Assistants({ params }: PageProps<"/[locale]/assistants">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const link = "text-primary font-semibold hover:underline";
  return (
    <>
      <Header />
      <main className="pt-32 pb-24 max-w-3xl mx-auto px-6">
        <h1 className="text-4xl font-extrabold tracking-tight mb-4">{TITLE}</h1>
        <p className="text-foreground-soft text-[17px] leading-relaxed mb-12">
          Money2Time connects to AI assistants through the Model Context Protocol (MCP). Ask about your spending, balances, budgets and bills in plain words, and have your assistant add or fix entries. You choose what it may do, and you can disconnect it at any time.
        </p>

        <div className="prose-m2t space-y-10 text-foreground-soft text-[15px] leading-relaxed">
          <Section title="What you need">
            <ul className="list-disc pl-5 space-y-1">
              <li>Money2Time on your phone with an active Pro plan.</li>
              <li>Cloud Sync turned on in Settings, with your phone done syncing. Your assistant reads your Cloud Sync copy, so it sees what your phone last synced.</li>
              <li>An assistant that supports remote MCP connectors with sign-in, such as Claude, ChatGPT or Gemini.</li>
            </ul>
            <p>
              Copy the server address below, or use the copy button in Money2Time under Settings → Data → MCP.
            </p>
            <code className="block select-all break-all rounded-xl border border-border bg-card p-3 text-sm text-foreground">{SERVER_URL}</code>
          </Section>

          <Section title="Connect your assistant">
            <p>Use your phone’s browser to set up the connection on your assistant’s website. Choose a tutorial to see each step.</p>
            <ul className="list-disc space-y-2 pl-5">
              {TUTORIALS.filter((tutorial) => tutorial.assistant).map(({ id, title }) => (
                <li key={id}><Link className={link} href={`/tutorials/${id}`}>{title}</Link></li>
              ))}
            </ul>
          </Section>

          <Section title="Choose what your assistant may do">
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-foreground">Read only:</strong> answers questions and changes nothing.
              </li>
              <li>
                <strong className="text-foreground">Confirm in agent:</strong> proposes changes and shows you each one before it is saved. Turn off automatic approvals in your assistant if you want to confirm every edit yourself.
              </li>
              <li>
                <strong className="text-foreground">Full allow:</strong> adds, edits and deletes immediately. Only the account owner can choose it.
              </li>
            </ul>
            <p>
              Change the access or disconnect any assistant at <a href="https://mcp.money2time.com/" className={link}>mcp.money2time.com</a>. Changing it cancels changes still waiting for you. To give a read-only assistant more access, connect it again.
            </p>
          </Section>

          <Section title="Things to ask">
            <ul className="list-disc pl-5 space-y-1">
              {EXAMPLES.map((example) => (
                <li key={example}>“{example}”</li>
              ))}
            </ul>
            <p>
              Answers are counted the way the app counts them: spending includes transfers you marked as spending, months follow your own month start, and other currencies convert at your manual rate or the day&apos;s rate. Changes you approve reach your phone through ordinary sync.
            </p>
          </Section>

          <Section title="Tools">
            <p>Read-only tools, which never change your data:</p>
            <ToolTable rows={READ_TOOLS} />
            <p>Tools that change your data, only with Confirm in agent or Full allow:</p>
            <ToolTable rows={WRITE_TOOLS} />
            <p>
              The connector can&apos;t move money, pay bills or make trades: it only records entries in Money2Time. It can&apos;t read your sign-in details, images, device preferences or other people&apos;s shared ledgers and albums.
            </p>
          </Section>

          <Section title="Privacy">
            <p>
              What your assistant reads is sent to the company that runs it, under that company&apos;s own terms and privacy policy. Money2Time keeps only what the connection needs. See{" "}
              <Link href="/privacy" className={link}>
                our privacy policy
              </Link>{" "}
              (section 13) for what is stored and for how long.
            </p>
          </Section>

          <Section title="Troubleshooting">
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong className="text-foreground">“Turn on Cloud Sync…” when connecting:</strong> sign in with the same account as on your phone, check Pro is active, and let your phone finish syncing.
              </li>
              <li>
                <strong className="text-foreground">Answers miss recent entries:</strong> open Money2Time on your phone so it syncs, then ask again.
              </li>
              <li>
                <strong className="text-foreground">The assistant stops working after a while:</strong> a connection lasts 30 days and renews while you use it. Connect again if it lapsed.
              </li>
            </ul>
          </Section>

          <Section title="Support">
            <p>
              Write to{" "}
              <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("MCP connector")}`} className={link}>
                {CONTACT_EMAIL}
              </a>{" "}
              or use the{" "}
              <Link href="/contact" className={link}>
                contact form
              </Link>
              .
            </p>
          </Section>
        </div>
      </main>
      <Footer />
    </>
  );
}

import { useTranslations } from "next-intl";

import type { Tutorial } from "@/lib/tutorials";

/** How long a guide is, and whether it needs Pro or an iPhone. */
export function TutorialMeta({
  tutorial,
  className = "",
}: {
  tutorial: Tutorial;
  className?: string;
}) {
  const t = useTranslations("tutorials");

  return (
    <span className={`flex flex-wrap gap-x-3 text-[15px] text-foreground-muted ${className}`}>
      <span>{t("stepCount", { count: tutorial.steps.length })}</span>
      {tutorial.pro ? <span>{t("badgePro")}</span> : null}
      {tutorial.platform === "ios" ? <span>{t("badgeIos")}</span> : null}
    </span>
  );
}

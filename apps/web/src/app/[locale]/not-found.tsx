import { useTranslations } from "next-intl";

import { PageHead } from "@/components/page-head";
import { SiteShell } from "@/components/site-shell";
import { Link } from "@/i18n/navigation";
import { NO_CARD, SITE_NAME } from "@/lib/seo";

export const metadata = { ...NO_CARD, title: `404 - ${SITE_NAME}` };

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <SiteShell>
      <PageHead title={t("title")} lead={t("body")}>
        <Link href="/" className="button mt-8">
          {t("home")}
        </Link>
      </PageHead>
    </SiteShell>
  );
}

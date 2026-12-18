import { useTranslations } from "next-intl";
import { useDashboard } from "../state";
import { Segmented } from "../ui";

type Choice = "none" | "expense" | "income";

export function TransferReporting({ value, onChange }: { value: Choice; onChange: (choice: Choice) => void }) {
  const t = useTranslations("dashboard.edit");
  const { link } = useDashboard();
  const options: { value: Choice; label: string }[] = [
    { value: "none", label: t("account.none") },
    { value: "expense", label: t("expense") },
  ];
  if (link.incomeTransfers) options.push({ value: "income", label: t("income") });
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 px-1 py-2">
      <span className="text-[12.5px] font-bold text-foreground-soft">{t("transferCountAs")}</span>
      <Segmented label={t("transferCountAs")} value={value} options={options} onChange={onChange} />
    </div>
  );
}

import { useTranslations } from "next-intl";
import { useDashboard } from "../state";
import { Select } from "../ui";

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
    <label className="flex items-center justify-between gap-2 px-1 py-1">
      <span className="text-[12.5px] font-bold text-foreground-soft">{t("transferCountAs")}</span>
      <Select value={value} onChange={(event) => onChange(event.target.value as Choice)}>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </Select>
    </label>
  );
}

import Image from "next/image";
import { useTranslations } from "next-intl";

import { resizedMedia } from "@/lib/media";

/** Why the app exists, in the developer's own words, beside the book that started it. */
export function Letter() {
  const t = useTranslations("home.why");

  return (
    <section className="grid gap-x-12 gap-y-14 border-t border-border px-(--gutter) py-24 lg:grid-cols-[5fr_7fr] lg:py-36">
      <div>
        <h2 className="heading">{t("title")}</h2>
        <figure className="mt-12 flex items-end gap-6">
          <Image
            src={resizedMedia("/book-cover.jpg", 520)}
            alt={t("bookAlt")}
            width={520}
            height={780}
            loading="lazy"
            className="aspect-[2/3] w-[132px] rounded-[3px] object-cover"
          />
          <figcaption className="max-w-[13em] text-[15px] text-foreground-soft">
            <q className="text-foreground">{t("quote")}</q>
            <br />
            {t("quoteAuthor")}
          </figcaption>
        </figure>
      </div>

      <div className="max-w-[38em] space-y-5 text-[clamp(17px,1.35vw,20px)] leading-[1.6] text-pretty">
        <p>{t.rich("paragraph1", { book: (chunks) => <cite>{chunks}</cite> })}</p>
        <p>
          {t.rich("paragraph2", {
            cost: (chunks) => <b className="font-semibold">{chunks}</b>,
            time: (chunks) => <b className="font-semibold text-primary">{chunks}</b>,
          })}
        </p>
        <p>{t("paragraph3")}</p>
        <p>{t("paragraph4")}</p>
      </div>
    </section>
  );
}

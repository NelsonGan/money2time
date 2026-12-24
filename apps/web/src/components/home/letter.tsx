import Image from "next/image";
import { useTranslations } from "next-intl";

import { resizedMedia } from "@/lib/media";

/** Why the app exists, in the developer's own words, beside the book that started it. */
export function Letter() {
  const t = useTranslations("home.why");

  return (
    <section className="letter">
      <div className="book">
        <div>
          <Image
            src={resizedMedia("/book-cover.jpg", 520)}
            alt={t("bookAlt")}
            width={520}
            height={780}
            loading="lazy"
          />
        </div>
      </div>

      <div>
        <h2 className="heading">{t("title")}</h2>
        <figure className="mt-8 lg:mt-10">
          <blockquote className="letter-quote">
            <q>{t("quote")}</q>
          </blockquote>
          <figcaption className="mt-3 text-foreground-soft">{t("quoteAuthor")}</figcaption>
        </figure>

        <div className="letter-text mt-8 max-w-[36em] space-y-5 text-[17px] lg:text-[18px] leading-[1.6] text-pretty lg:mt-10">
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
      </div>
    </section>
  );
}

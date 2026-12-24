import { useFormatter, useTranslations } from "next-intl";

import { Shelf } from "@/components/home/shelf";
import { SOCIAL_PROOF, TESTIMONIALS } from "@/components/home/testimonials-data";
import { StarIcon } from "@/components/icons";

/** What people wrote in the stores, set as plain text. */
export function Reviews() {
  const t = useTranslations("home.testimonials");
  const ts = useTranslations("storeButtons");
  const format = useFormatter();

  return (
    <section className="border-t border-border py-24 lg:py-36">
      <Shelf
        title={
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <h2 className="heading">{t("eyebrow")}</h2>
            {SOCIAL_PROOF.rating ? (
              <p className="flex items-center gap-1.5 text-[20px] font-semibold tracking-[-0.02em]">
                {format.number(SOCIAL_PROOF.rating, {
                  maximumFractionDigits: 1,
                  minimumFractionDigits: 1,
                })}
                <StarIcon width={20} height={20} />
              </p>
            ) : null}
          </div>
        }
        label={t("eyebrow")}
        className="reviews"
      >
        {TESTIMONIALS.map((review) => (
          <li key={`${review.author}-${review.date}`} className="border-t border-border pt-6">
            <figure>
              <blockquote className="text-pretty">{review.quote}</blockquote>
              <figcaption className="mt-5 text-[15px] text-foreground-muted">
                {review.author}
                <br />
                {ts(review.store)},{" "}
                <time dateTime={review.date}>
                  {format.dateTime(new Date(review.date), {
                    month: "long",
                    timeZone: "UTC",
                    year: "numeric",
                  })}
                </time>
              </figcaption>
            </figure>
          </li>
        ))}
      </Shelf>
    </section>
  );
}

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
    <section className="testimonials">
      <Shelf
        title={
          <div>
            <h2 className="heading">{t("eyebrow")}</h2>
            {SOCIAL_PROOF.rating ? (
              <p className="rating figure">
                {format.number(SOCIAL_PROOF.rating, {
                  maximumFractionDigits: 1,
                  minimumFractionDigits: 1,
                })}
                <StarIcon />
              </p>
            ) : null}
          </div>
        }
        label={t("eyebrow")}
        className="reviews"
      >
        {TESTIMONIALS.map((review) => (
          <li key={`${review.author}-${review.date}`} className="border-t border-foreground pt-6">
            <figure>
              <blockquote className="text-[clamp(18px,1.4vw,20px)] leading-[1.5] text-pretty">{review.quote}</blockquote>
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

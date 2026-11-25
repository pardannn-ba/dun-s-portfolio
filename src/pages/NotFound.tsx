import { CornerDownLeft } from "lucide-react";
import { keyClass } from "@/components/Key";
import { Magnetic } from "@/components/Magnetic";
import { Headline } from "@/components/Reveal";
import { useI18n } from "@/lib/i18n";
import { Link } from "@/lib/router";

export function NotFound() {
  const { content } = useI18n();

  return (
    <section className="container-x pt-16 md:pt-24">
      <p className="label text-muted">{content.notFound.eyebrow}</p>
      <Headline
        className="mt-4 text-[clamp(3.25rem,13vw,10rem)]"
        lines={[
          content.notFound.headline.line1,
          <>
            {content.notFound.headline.beforeKeyword}
            <span className="keyword">{content.notFound.headline.keyword}</span>
            {content.notFound.headline.afterKeyword}
          </>,
        ]}
      />
      <p className="mt-8 max-w-[44ch] text-[1.15rem]">{content.notFound.body}</p>
      <div className="mt-8 flex flex-wrap gap-4">
        <Magnetic>
          <Link to="/" className={keyClass({ variant: "accent", size: "lg" })}>
            {content.notFound.backHome}
            <CornerDownLeft className="size-[1.1rem]" aria-hidden="true" />
          </Link>
        </Magnetic>
        <Magnetic>
          <Link to="/portfolio" className={keyClass({ size: "lg" })}>
            {content.notFound.seeProjects}
          </Link>
        </Magnetic>
      </div>
    </section>
  );
}

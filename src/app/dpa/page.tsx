import { PageHero } from "@/components/Blocks";
import { pageMetadata } from "@/lib/metadata";
import { readLegal, renderLegal } from "@/lib/legal-markdown";
import { siteUrl } from "@/lib/site";
import { jsonLd, webPageSchema } from "@/lib/structured-data";

const TITLE = "Data processing agreement";
const DESCRIPTION = "How WINJO DIGITAL processes personal data on behalf of customers who run a website with us.";

export const metadata = pageMetadata("/dpa", TITLE, DESCRIPTION);

/* The full text lives in content/legal/dpa.md. */
export default function DpaPage() {
  const schema = webPageSchema(siteUrl() ?? "https://winjodigital.co.uk", "/dpa", TITLE, DESCRIPTION);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) }} />
      <PageHero eyebrow="Legal" title="Data processing agreement." lede="How we handle personal data for your website." />
      <section className="section--tight" style={{ paddingTop: 0 }}>
        <div className="container container--wide">
          <div className="prose">{renderLegal(readLegal("dpa"))}</div>
        </div>
      </section>
    </>
  );
}

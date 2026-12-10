import Image from "next/image";
import Link from "next/link";
import { CtaBand, PageHero, SectionHead } from "@/components/Blocks";
import { BrowserFrame } from "@/components/Devices";
import { ArrowRight } from "@/components/Icons";
import { PlanChooser } from "@/components/pricing/PlanChooser";
import { ServiceData } from "@/components/ServiceData";
import { TrustCues } from "@/components/TrustCues";
import { articles } from "@/lib/articles";
import { LOCAL_PAGES, type LocalPageId } from "@/lib/local-pages";
import { ONE_OFF_TIERS, SUBSCRIPTIONS, WEBSITE_PLANS, formatGBP } from "@/lib/pricing";
import { projectBySlug } from "@/lib/projects";
import { faqSchema, jsonLd } from "@/lib/structured-data";

const evexec = projectBySlug("ev-exec")!;
const fystay = projectBySlug("fystay")!;
/** The local guides, shown at the foot of both pages. */
const GUIDES = ["how-much-does-a-website-cost-in-blackpool", "local-seo-google-business-profile-checklist-blackpool"];

/**
 * A local landing page (Blackpool, or the wider Fylde Coast): the promise and real local work first, then the plans,
 * who we build for there, the other services, direct answers to local questions, and one closing action.
 */
export function LocalLanding({ id }: { id: LocalPageId }) {
  const page = LOCAL_PAGES[id];
  const guides = articles.filter((a) => GUIDES.includes(a.slug));
  return (
    <>
      <ServiceData page={id} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema(page.faqs)) }} />

      <PageHero
        eyebrow={page.eyebrow}
        title={
          <>
            {page.heading} <span className="serif-em">{page.headingEm}</span>
          </>
        }
        lede={page.lede}
        visual={
          <BrowserFrame
            src={evexec.desktop}
            host={evexec.host}
            name={evexec.name}
            showAddress={evexec.showAddress}
            alt={`The ${evexec.name} website, designed and looked after by WINJO DIGITAL for a ${evexec.location} business`}
            sizes="(min-width: 64rem) 560px, 100vw"
            preload
          />
        }
      >
        <div className="btn-row">
          <Link href="/pricing" className="btn btn--primary">
            Get your website from {formatGBP(WEBSITE_PLANS.bronze.monthly)} a month
          </Link>
          <Link href="/contact?topic=website" className="btn btn--secondary">
            Talk to us
          </Link>
        </div>
      </PageHero>

      {/* The three managed plans, the same as on the homepage. */}
      <section className="tile home-tile tile--soft" aria-labelledby="local-plans-title">
        <div className="container container--wide tile__head" data-reveal>
          <p className="tile__name">Plans</p>
          <h2 id="local-plans-title" className="tile__title">
            One monthly price, <span className="serif-em">no minimum term.</span>
          </h2>
          <div className="tile__aside">
            <p className="tile__line">Design, hosting, updates and support included.</p>
            <p className="tile__more">
              <Link href="/pricing#compare" className="arrow-link">
                Compare the plans <ArrowRight />
              </Link>
            </p>
          </div>
        </div>
        <div className="container container--wide tile__visual" data-reveal>
          <PlanChooser />
          <TrustCues />
        </div>
      </section>

      {/* Who or where, as a labelled table rather than a list. */}
      <section className="section section--ruled" aria-labelledby="local-rows-title">
        <div className="container container--wide">
          <SectionHead eyebrow="Local" title={<span id="local-rows-title">{page.rows.caption}.</span>} split>
            <p>And businesses across the UK, remotely.</p>
          </SectionHead>
          <div className="table-wrap" data-reveal>
            <table className="table table--stack">
              <caption className="visually-hidden">{page.rows.caption}</caption>
              <thead>
                <tr>
                  <th scope="col">{page.rows.columns[0]}</th>
                  <th scope="col">{page.rows.columns[1]}</th>
                </tr>
              </thead>
              <tbody>
                {page.rows.items.map(([who, what]) => (
                  <tr key={who}>
                    <th scope="row">{who}</th>
                    <td>{what}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Real Fylde Coast work. */}
      <section className="section section--ruled" aria-labelledby="local-work-title">
        <div className="container container--wide">
          <SectionHead eyebrow="Local work" title={<span id="local-work-title">Built on the Fylde Coast.</span>} split>
            <p>
              <Link href="/work">See all our work</Link>
            </p>
          </SectionHead>
          <div className="home-ways" data-reveal>
            {[evexec, fystay].map((p) => (
              <article key={p.slug} className="home-way">
                <h3 className="home-way__name">
                  <Image src={p.logo} alt={`${p.name} logo`} width={32} height={32} sizes="32px" style={{ verticalAlign: "-0.35em", borderRadius: "var(--radius-sm)" }} />{" "}
                  {p.name}
                </h3>
                <p className="home-way__text">
                  {p.sector}, {p.location}. {p.summary}
                </p>
                <Link href={`/work#${p.slug}`} className="arrow-link">
                  View project<span className="visually-hidden">: {p.name}</span> <ArrowRight />
                </Link>
              </article>
            ))}
            <article className="home-way">
              <h3 className="home-way__name">Beyond websites</h3>
              <p className="home-way__text">
                Bespoke websites from {formatGBP(ONE_OFF_TIERS.essential.from)}. Booking systems from{" "}
                {formatGBP(SUBSCRIPTIONS.simplify.monthly)} a month. Custom apps and business software, quoted in writing.
              </p>
              <Link href="/website-projects" className="arrow-link">
                Own your website <ArrowRight />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* Local questions, each with a direct answer. Works without JavaScript. */}
      <section className="section section--ruled" aria-labelledby="local-faq-title">
        <div className="container container--wide" style={{ maxWidth: "64rem" }}>
          <SectionHead eyebrow="Questions" title={<span id="local-faq-title">Questions, answered.</span>} />
          <div className="faq" data-reveal>
            {page.faqs.map((item) => (
              <details key={item.q} className="faq__item">
                <summary>
                  <span className="faq__q">{item.q}</span>
                  <span className="faq__short">{item.short}</span>
                  <span className="faq__more">
                    Full answer <span className="faq__icon" aria-hidden="true" />
                  </span>
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
          {guides.length > 0 && (
            <div className="home-ways" data-reveal>
              {guides.map((a) => (
                <article key={a.slug} className="home-way">
                  <h3 className="home-way__name">{a.title}</h3>
                  <p className="home-way__text">{a.description}</p>
                  <Link href={`/resources/${a.slug}`} className="arrow-link">
                    Read the guide <ArrowRight />
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <CtaBand
        title={<>Let us look after your website.</>}
        body={
          <>
            Based in Thornton-Cleveleys, working across{" "}
            {id === "web-design-blackpool" ? (
              <>
                Blackpool and <Link href="/web-design-fylde-coast">the Fylde Coast</Link>.
              </>
            ) : (
              <>
                the Fylde Coast and <Link href="/web-design-blackpool">Blackpool</Link>.
              </>
            )}
          </>
        }
      >
        <Link href="/pricing" className="btn btn--primary">
          Choose a plan
        </Link>
        <Link href="/build/project" className="btn btn--secondary">
          Get a written proposal
        </Link>
      </CtaBand>
    </>
  );
}

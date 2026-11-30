import Icon from "./Icon";
import SiteLink from "./SiteLink";
import { uiClasses } from "../tailwindClasses";

export default function HomeContentSections({
  config,
  brand,
  onPost,
  onService,
  onSearch,
}) {
  const text = config.text;
  return (
    <>
      {config.visibility.localities && (
        <section
          className="locality-section bg-[#f4f8fd] bg-none [border-block:1px_solid_#edf2f9] [&_.section]:py-[53px] max-[721px]:[&_.section]:py-[37px]"
          id="home-localities"
        >
          <div className="page-container w-[min(1320px,_calc(100%_-_96px))] mx-auto max-[721px]:w-[calc(100%_-_36px)] min-[721px]:max-[1201px]:w-[calc(100%_-_64px)] section py-[68px] max-[721px]:py-10">
            <div className={`section-top ${uiClasses.sectionHeading}`}>
              <div>
                <span className="eyebrow block text-[11px] tracking-[0.16em] font-extrabold text-gold mb-3 max-[721px]:text-[9px] max-[721px]:tracking-[0.12em] max-[721px]:mb-2">
                  {text.localitiesEyebrow}
                </span>
                <h2 className="premium-heading m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-gold">
                  {text.localitiesTitle}
                </h2>
                <p className="m-0 leading-[1.7]">{text.localitiesSubtitle}</p>
              </div>
              <span className="location-tag flex gap-1.5 items-center text-[12px] text-[#64778f] max-[721px]:hidden">
                <Icon name="pin" size={17} />
                {brand.city}, {brand.region}
              </span>
            </div>
            <div
              className={`locality-grid ${homeContentSectionsClasses.localityGrid}`}
            >
              {config.localities
                .filter((item) => item.active)
                .map((item) => (
                  <SiteLink
                    key={item.id}
                    className={`locality-card ${homeContentSectionsClasses.localityCard}`}
                    href={
                      "/properties?location=" + encodeURIComponent(item.name)
                    }
                    onClick={(event) => {
                      if (!onSearch) return;
                      event.preventDefault();
                      onSearch(
                        "/properties?location=" + encodeURIComponent(item.name),
                      );
                    }}
                  >
                    <img
                      src={item.image}
                      alt=""
                      loading="lazy"
                      width="500"
                      height="400"
                      className={homeContentSectionsClasses.localityImage}
                    />
                    <div className="flex flex-1 items-start gap-2.5 p-3 sm:gap-3 sm:p-4">
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-base leading-tight font-extrabold break-words text-navy group-hover:text-brand sm:text-lg">
                          {item.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
                          {item.description}
                        </p>
                      </div>
                      <span
                        className={homeContentSectionsClasses.localityArrow}
                      >
                        <Icon name="chevron" size={17} className="-rotate-90" />
                      </span>
                    </div>
                  </SiteLink>
                ))}
            </div>
          </div>
        </section>
      )}
      {config.visibility.services && (
        <section
          className="section py-[68px] max-[721px]:py-10 page-container w-[min(1320px,_calc(100%_-_96px))] mx-auto max-[721px]:w-[calc(100%_-_36px)] min-[721px]:max-[1201px]:w-[calc(100%_-_64px)]"
          id="services"
        >
          <div className={`section-top ${uiClasses.sectionHeading}`}>
            <div>
              <span className="eyebrow block text-[11px] tracking-[0.16em] font-extrabold text-gold mb-3 max-[721px]:text-[9px] max-[721px]:tracking-[0.12em] max-[721px]:mb-2">
                {text.servicesEyebrow}
              </span>
              <h2 className="premium-heading m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-gold">
                {text.servicesTitle}
              </h2>
              <p className="m-0 leading-[1.7]">{text.servicesSubtitle}</p>
            </div>
          </div>
          <div
            className={`services-grid ${homeContentSectionsClasses.servicesGrid}`}
          >
            {config.services.map((item) => (
              <div
                className={`service-card ${homeContentSectionsClasses.serviceCard}`}
                key={item.id}
              >
                <div className="flex items-start gap-3.5 sm:gap-4">
                  <span className={homeContentSectionsClasses.serviceIcon}>
                    <Icon name={item.icon} size={24} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-extrabold break-words text-navy sm:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>
                {item.action === "link" ? (
                  <SiteLink
                    className={homeContentSectionsClasses.serviceAction}
                    href={item.href || "/properties"}
                  >
                    {item.label}
                    <Icon name="chevron" size={16} className="-rotate-90" />
                  </SiteLink>
                ) : (
                  <button
                    type="button"
                    className={`${uiClasses.buttonReset} ${homeContentSectionsClasses.serviceAction}`}
                    onClick={() =>
                      item.action === "post" ? onPost() : onService("emi")
                    }
                  >
                    {item.label}
                    <Icon name="chevron" size={16} className="-rotate-90" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
      {config.visibility.owner && (
        <section className="page-container w-[min(1320px,_calc(100%_-_96px))] mx-auto max-[721px]:w-[calc(100%_-_36px)] min-[721px]:max-[1201px]:w-[calc(100%_-_64px)]">
          <div
            className={`owner-banner ${homeContentSectionsClasses.ownerBanner}`}
          >
            <div className={`owner-art ${homeContentSectionsClasses.ownerArt}`}>
              <Icon name="home" size={68} />
              <span>
                <Icon name="key" size={28} />
              </span>
            </div>
            <div>
              <span className="eyebrow block text-[11px] tracking-[0.16em] font-extrabold text-gold mb-3 max-[721px]:text-[9px] max-[721px]:tracking-[0.12em] max-[721px]:mb-2">
                {text.ownerEyebrow}
              </span>
              <h2 className="premium-heading m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-gold">
                {text.ownerTitle}
              </h2>
              <p className="m-0 leading-[1.7]">{text.ownerSubtitle}</p>
            </div>
            <button
              className={`button ${uiClasses.primaryButton}`}
              onClick={onPost}
            >
              {text.ownerButton}
              <span className="free-label text-[9px] tracking-[0.04em] bg-[#d8fbe7] bg-none text-[#046c43] py-[3px] px-[5px] rounded-[3px] font-extrabold">
                FREE
              </span>
            </button>
          </div>
        </section>
      )}
      {config.visibility.faq && (
        <section
          className={`section page-container faq-section ${homeContentSectionsClasses.section}`}
        >
          <div>
            <span className="eyebrow block text-[11px] tracking-[0.16em] font-extrabold text-gold mb-3 max-[721px]:text-[9px] max-[721px]:tracking-[0.12em] max-[721px]:mb-2">
              {text.faqEyebrow}
            </span>
            <h2 className="premium-heading m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-gold">
              {text.faqTitle}
            </h2>
            <p className="m-0 leading-[1.7]">{text.faqSubtitle}</p>
          </div>
          <div className={`faqs ${homeContentSectionsClasses.faqs}`}>
            {config.faqs.map((item) => (
              <details key={item.id}>
                <summary className="focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]">
                  {item.question}
                  <Icon name="chevron" size={18} />
                </summary>
                <p className="m-0 leading-[1.7]">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}
      {(brand.email || brand.phone || brand.address) && (
        <section
          className={`page-container site-contact ${homeContentSectionsClasses.pageContainer}`}
        >
          <h2 className="premium-heading m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-gold">
            Contact {brand.name}
          </h2>
          <div>
            {brand.phone && (
              <a
                href={"tel:" + brand.phone}
                className="[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
              >
                <Icon name="phone" size={18} />
                {brand.phone}
              </a>
            )}
            {brand.email && (
              <a
                href={"mailto:" + brand.email}
                className="[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
              >
                <Icon name="mail" size={18} />
                {brand.email}
              </a>
            )}
            {brand.address && (
              <p className="m-0 leading-[1.7]">
                <Icon name="pin" size={18} />
                {brand.address}
              </p>
            )}
          </div>
        </section>
      )}
    </>
  );
}

// Tailwind utilities used by this component.
const homeContentSectionsClasses = {
  localityGrid: "grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4",
  localityCard: `group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200
  bg-white shadow-[0_4px_16px_#142e4b0a] transition-colors hover:border-blue-300
  motion-safe:transition-[border-color,box-shadow,transform] motion-safe:hover:-translate-y-0.5
  hover:shadow-[0_12px_28px_#142e4b18]`,
  localityImage: `aspect-[1.55] w-full object-cover bg-slate-100
  sm:aspect-[1.75]`,
  localityArrow: `hidden size-8 shrink-0 place-items-center rounded-full bg-blue-50
  text-navy transition-colors group-hover:bg-navy group-hover:text-white sm:grid`,
  servicesGrid:
    "grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(215px,1fr))] xl:gap-5",
  serviceCard: `flex min-w-0 flex-col gap-4 rounded-2xl border border-slate-200 bg-white
  p-4 shadow-[0_3px_14px_#142e4b08] transition-colors
  focus-within:border-blue-300 hover:border-blue-300 sm:p-5 lg:p-6`,
  serviceIcon: `grid size-10 shrink-0 place-items-center rounded-xl bg-ivory
  text-gold sm:size-12`,
  serviceAction: `mt-auto flex min-h-10 w-fit items-center gap-1.5 self-start rounded-lg
  bg-[#f1f6fc] px-3 text-left text-sm font-bold text-navy transition-colors
  hover:bg-[#e2eefc] hover:text-brand`,
  ownerBanner: `flex gap-[30px] items-center bg-transparent bg-[linear-gradient(110deg,_#091724,_#1c3b50)] border border-gold-line/40
rounded-[15px] py-[37px] px-[38px] text-white relative overflow-hidden max-[721px]:gap-5
min-[721px]:max-[1201px]:gap-[25px] max-[721px]:items-start max-[721px]:rounded-[12px]
max-[721px]:py-7 min-[721px]:max-[1201px]:py-[30px] max-[721px]:px-[23px]
min-[721px]:max-[1201px]:px-7 max-[721px]:flex-col [&:after]:content-[''] [&:after]:w-[300px]
[&:after]:h-[300px] [&:after]:rounded-full [&:after]:border-[45px] [&:after]:border-solid
[&:after]:border-[#ffffff06] [&:after]:absolute [&:after]:right-[-130px] [&:after]:bottom-[-200px]
[&:after]:pointer-events-none [&_.premium-heading]:text-gold-light [&_.eyebrow]:text-gold-light [&_.eyebrow]:text-[9px]
max-[721px]:[&_.eyebrow]:text-[8px] [&_h2]:text-[23px] [&_h2]:tracking-[-0.7px]
max-[721px]:[&_h2]:text-[25px] min-[721px]:max-[961px]:[&_h2]:text-[22px]
min-[961px]:max-[1201px]:[&_h2]:text-[20px] max-[721px]:[&_h2]:leading-[1.4] [&_p]:text-[12px]
[&_p]:text-[#d0dbe2] [&_p]:mt-2 max-[721px]:[&_p]:leading-[1.8] [&_>_.button]:ml-auto
[&_>_.button]:bg-gold-light [&_>_.button]:bg-none [&_>_.button]:text-navy [&_>_.button]:shrink-0
[&_>_.button]:text-[12px] [&_>_.button]:relative [&_>_.button]:z-[1] max-[721px]:[&_>_.button]:m-0
max-[721px]:[&_>_.button]:text-[11px] max-[721px]:[&_>_.button]:min-h-[43px]
max-[961px]:[&_.button]:text-[11px]`,
  ownerArt: `relative shrink-0 bg-[#ffffff12] bg-none border border-solid border-[#ffffff36] rounded-[20px] p-5
text-gold-light [transform:rotate(-5deg)] max-[1201px]:p-[15px] max-[961px]:hidden [&_>_span]:absolute
[&_>_span]:right-[-11px] [&_>_span]:bottom-[-9px] [&_>_span]:bg-gold-light [&_>_span]:bg-none
[&_>_span]:text-navy [&_>_span]:rounded-full [&_>_span]:p-[9px] [&_>_span]:flex`,
  section: `w-[min(1320px,_calc(100%_-_96px))] mx-auto max-[721px]:w-[calc(100%_-_36px)]
min-[721px]:max-[1201px]:w-[calc(100%_-_64px)] grid [grid-template-columns:1fr_1.5fr] gap-[80px]
py-[77px] max-[721px]:[grid-template-columns:1fr] max-[721px]:gap-[30px]
min-[721px]:max-[961px]:gap-[45px] max-[721px]:py-[44px] [&_>_div_>_p]:text-muted
[&_>_div_>_p]:text-[12px] [&_>_div_>_p]:mt-[13px] max-[721px]:[&_>_div_>_p]:text-[11px]
max-[721px]:[&_h2_br]:hidden`,
  faqs: `[&_details]:border-b [&_details]:border-solid [&_details]:border-b-line [&_details]:py-[19px]
[&_details]:px-0 [&_details:first-child]:pt-0 [&_summary]:text-[0.875rem] [&_summary]:font-[650]
[&_summary]:flex [&_summary]:justify-between [&_summary]:items-center [&_summary]:gap-[15px]
[&_summary]:cursor-pointer [&_summary]:list-none [&_summary::-webkit-details-marker]:hidden
[&_details[open]_summary_svg]:[transform:rotate(180deg)] [&_details_p]:text-[0.8125rem]
[&_details_p]:text-muted [&_details_p]:mt-[13px] [&_details_p]:leading-[1.8]`,
  pageContainer: `w-[min(1320px,_calc(100%_-_96px))] mx-auto max-[721px]:w-[calc(100%_-_36px)]
min-[721px]:max-[1201px]:w-[calc(100%_-_64px)] py-[45px] [&_h2]:text-[23px] [&_h2]:mb-5
[&_>_div]:flex [&_>_div]:flex-wrap [&_>_div]:gap-5 [&_>_div]:text-[14px] [&_>_div]:text-[#627d98]
[&_a]:flex [&_a]:items-center [&_a]:gap-2 [&_p]:flex [&_p]:items-center [&_p]:gap-2`,
};

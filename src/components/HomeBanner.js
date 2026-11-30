import { cn, money } from "../lib";
import { useEffect, useState } from "react";
import Icon from "./Icon";
import SiteLink from "./SiteLink";
import { uiClasses } from "../tailwindClasses";

export default function HomeBanner({ config, properties }) {
  const [active, setActive] = useState(0),
    [paused, setPaused] = useState(false);
  const slides = config.banners
    .filter((b) => b.active)
    .map((b) => {
      const property = properties.find((p) => p.id === b.propertyId);
      return {
        id: b.id,
        title: b.title || property?.title,
        image: b.image || property?.image,
        subtitle:
          b.subtitle ||
          (property
            ? [
                property.bhk ? property.bhk + " BHK" : "",
                property.type,
                "at",
                property.locality,
                property.city,
              ]
                .filter(Boolean)
                .join(" ")
            : ""),
        price:
          b.priceText ||
          (property
            ? money(property.price, property.purpose === "rent") +
              (property.purpose === "rent" ? " / month" : "")
            : ""),
        href: b.href || (property ? "/property/" + property.id : "/properties"),
        ctaLabel: b.ctaLabel || "Explore property",
        sample: property?.sample,
        status: property?.status,
      };
    })
    .filter((b) => b.title && b.image);
  const count = slides.length,
    slide = slides[active % count];
  useEffect(() => {
    if (paused || count < 2) return;
    const timer = setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % count);
    }, config.autoplayMs);
    return () => clearInterval(timer);
  }, [paused, count, active, config.autoplayMs]);
  if (!slide) return null;
  return (
    <section
      className={`property-promo ${homeBannerClasses.propertyPromo}`}
      style={{
        "--banner-desktop": config.bannerHeightDesktop + "px",
        "--banner-mobile": config.bannerHeightMobile + "px",
      }}
      aria-label="Property highlights"
      aria-roledescription="carousel"
    >
      {count > 1 && (
        <button
          className={`promo-playback ${homeBannerClasses.playback}`}
          onClick={() => setPaused((value) => !value)}
          aria-label={
            paused ? "Play banner slideshow" : "Pause banner slideshow"
          }
        >
          {paused ? "Play" : "Pause"}
        </button>
      )}
      <div
        key={slide.id}
        className={`promo-picture ${homeBannerClasses.picture}`}
      >
        <img
          src={slide.image}
          alt={slide.title}
          fetchPriority="high"
          width="1200"
          height="700"
          className="max-w-full block"
        />
      </div>

      <div className={`promo-blue-overlay ${homeBannerClasses.blueOverlay}`} />

      <div className={`promo-copy ${homeBannerClasses.copy}`}>
        <span className="promo-label text-[11px] font-[750] tracking-[0.14em] text-[#d7edff] max-[781px]:text-[9px]">
          {config.text.heroEyebrow}
        </span>

        <h1 className="m-0 font-display tracking-[-0.045em] font-extrabold">
          {config.text.heroHeadline}
        </h1>

        <h2 className="m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-brand">
          {slide.title}
        </h2>

        <p className="m-0 leading-[1.7]">{slide.subtitle}</p>
        {slide.price && (
          <p className={`promo-price ${homeBannerClasses.price}`}>
            {slide.price}
            <span>
              {slide.sample ? "Illustrative sample listing" : slide.status}
            </span>
          </p>
        )}
        <SiteLink
          href={slide.href}
          className={`promo-explore ${homeBannerClasses.explore}`}
        >
          {slide.ctaLabel}
          <Icon name="search" size={16} />
        </SiteLink>
      </div>
      {count > 1 && (
        <>
          <button
            className={`promo-control previous ${homeBannerClasses.control}`}
            aria-label="Previous banner"
            onClick={() => setActive((i) => (i + count - 1) % count)}
          >
            <Icon name="chevron" size={20} />
          </button>
          <button
            className={`promo-control next ${homeBannerClasses.control}`}
            aria-label="Next banner"
            onClick={() => setActive((i) => (i + 1) % count)}
          >
            <Icon name="chevron" size={20} />
          </button>
          <div className={`promo-dots ${homeBannerClasses.dots}`}>
            {slides.map((item, index) => (
              <button
                key={item.id}
                className={cn(
                  uiClasses.buttonReset,
                  active % count === index ? "active" : "",
                )}
                aria-label={"Show " + item.title}
                aria-pressed={active % count === index}
                onClick={() => setActive(index)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

// Tailwind utilities used by this component.
const homeBannerClasses = {
  propertyPromo: `h-[var(--banner-desktop,_440px)] bg-transparent
bg-[linear-gradient(100deg,_#387cba_25%,_#2379b9_58%,_#0073d1)] relative overflow-hidden text-white
max-[721px]:bg-[#397dc2] max-[721px]:bg-none max-[721px]:isolate`,
  playback: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer
disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px] absolute right-[120px] bottom-4 z-[3] min-h-8 py-1.5 px-3 border
border-solid border-[#ffffff80] rounded-[5px] bg-[#064b8a40] bg-none text-white text-[12px]
font-semibold max-[721px]:right-3 max-[721px]:bottom-2 max-[721px]:min-h-7 max-[721px]:py-1
max-[721px]:px-2 max-[721px]:text-[10px] hover:bg-[#064b8a80] hover:bg-none`,
  picture: `absolute top-0 right-auto bottom-0 left-0 w-[52%]
[mask-image:linear-gradient(90deg,_#000_80%,_transparent)]
[-webkit-mask-image:linear-gradient(90deg,_#000_80%,_transparent)] animate-banner-reveal
max-[721px]:right-0 max-[721px]:bottom-auto max-[721px]:w-full min-[721px]:max-[781px]:w-[57%]
max-[721px]:[mask-image:none] max-[721px]:[-webkit-mask-image:none] max-[721px]:h-[204px]
motion-reduce:animate-none [&_img]:w-full [&_img]:h-full [&_img]:object-cover
[&_img]:[object-position:center_58%] max-[721px]:[&_img]:[object-position:center_52%]`,
  blueOverlay: `absolute top-0 right-0 bottom-0 left-0 bg-transparent
bg-[linear-gradient(180deg,_#08263840,_transparent_35%),_linear-gradient(90deg,_transparent_30%,_#237ab940_47%,_transparent_75%)]
max-[721px]:bg-transparent
max-[721px]:bg-[linear-gradient(_180deg,_transparent_45%,_#357dc180_63%,_#397dc2_83%_)]
max-[721px]:z-[0]`,
  copy: `relative ml-[49%] pt-[120px] max-w-[620px] pr-[65px] max-[721px]:absolute max-[721px]:m-0
min-[721px]:max-[781px]:ml-[45%] min-[781px]:max-[1201px]:ml-[48%] max-[721px]:py-0
min-[721px]:max-[1025px]:pt-[115px] max-[721px]:max-w-[none] max-[721px]:px-[25px]
min-[721px]:max-[1025px]:pr-[45px] max-[721px]:bottom-[26px] max-[721px]:left-0 max-[721px]:right-0
max-[721px]:w-full max-[721px]:z-[1] [&_h1]:text-[16px] [&_h1]:font-medium [&_h1]:tracking-[0]
[&_h1]:mt-2.5 [&_h1]:mx-0 [&_h1]:mb-2 [&_h1]:text-[#e2effe] max-[781px]:[&_h1]:text-[13px]
max-[721px]:[&_h1]:m-[-1px] max-[721px]:[&_h1]:absolute max-[721px]:[&_h1]:w-px
max-[721px]:[&_h1]:h-px max-[721px]:[&_h1]:p-0 max-[721px]:[&_h1]:overflow-hidden
max-[721px]:[&_h1]:[clip:rect(0,_0,_0,_0)] max-[721px]:[&_h1]:whitespace-nowrap
max-[721px]:[&_h1]:border-0 [&_h2]:text-[29px] [&_h2]:tracking-[-0.6px] [&_h2]:font-extrabold
[&_h2]:text-white [&_h2]:mb-[9px] max-[721px]:[&_h2]:text-[13px]
min-[721px]:max-[781px]:[&_h2]:text-[22px] min-[781px]:max-[1201px]:[&_h2]:text-[25px]
max-[721px]:[&_h2]:tracking-[0] max-[721px]:[&_h2]:font-[750] max-[721px]:[&_h2]:mb-[3px]
max-[721px]:[&_h2]:leading-[1.35] max-[721px]:[&_h2]:mt-0 max-[721px]:[&_h2]:mx-0
max-[721px]:[&_h2]:whitespace-nowrap max-[721px]:[&_h2]:overflow-hidden
max-[721px]:[&_h2]:text-ellipsis [&_>_p]:text-[14px] [&_>_p]:leading-[1.6]
max-[601px]:[&_>_p]:text-[12px] min-[601px]:max-[1025px]:[&_>_p]:text-[13px]
max-[721px]:[&_.promo-label]:hidden max-[721px]:[&_>_p:not(.promo-price)]:text-[10px]
max-[721px]:[&_>_p:not(.promo-price)]:leading-[1.5] max-[721px]:[&_>_p:not(.promo-price)]:max-w-full
max-[721px]:[&_>_p:not(.promo-price)]:whitespace-nowrap
max-[721px]:[&_>_p:not(.promo-price)]:overflow-hidden
max-[721px]:[&_>_p:not(.promo-price)]:text-ellipsis`,
  price: `mx-0 mb-0 leading-[1.7] mt-[5px] max-[721px]:mt-0.5 max-[721px]:text-[10px]!
max-[721px]:leading-[1.4]! max-[721px]:mx-0 max-[721px]:mb-0 [&_>_span]:text-[11px]
[&_>_span]:inline-block [&_>_span]:ml-[15px] [&_>_span]:text-[#c8e3fc]
max-[721px]:[&_>_span]:text-[9px] max-[721px]:[&_>_span]:[display:inline]
min-[721px]:max-[1025px]:[&_>_span]:block max-[721px]:[&_>_span]:ml-2
min-[721px]:max-[1025px]:[&_>_span]:ml-0 max-[721px]:[&_>_span]:text-[#e0effc]
max-[381px]:[&_>_span]:mt-[3px] min-[381px]:max-[1025px]:[&_>_span]:mt-1 max-[1025px]:[&_>_span]:mr-0
max-[1025px]:[&_>_span]:mb-0`,
  explore: `inline-flex items-center gap-3 border border-solid border-[#ffffffc0] py-[9px] px-3.5 text-[13px]
mt-4 rounded-[2px] bg-[#ffffff08] bg-none max-[721px]:hidden max-[781px]:py-2 max-[781px]:px-3
max-[781px]:text-[12px] max-[781px]:mt-[13px] hover:bg-[#ffffff20] hover:bg-none`,
  control: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer border-0
disabled:opacity-[0.65] disabled:cursor-wait focus-visible:[outline:3px_solid_#51a6ff]
focus-visible:[outline-offset:4px] absolute top-[48%] w-10 h-10 flex items-center justify-center
rounded-full bg-white bg-none text-[#173d67] shadow-[0_2px_7px_#07336015] max-[721px]:top-[95px]
max-[721px]:w-[29px] max-[721px]:h-[35px] max-[721px]:bg-[#ffffffdb] max-[721px]:bg-none
[&.previous]:left-5 max-[721px]:[&.previous]:left-[7px] [&.next]:right-5
max-[721px]:[&.next]:right-[7px] [&.previous_svg]:[transform:rotate(90deg)]
[&.next_svg]:[transform:rotate(-90deg)] max-[601px]:[&_svg]:w-4 max-[721px]:[&_>_svg]:w-4`,
  dots: `absolute right-12 bottom-[25px] flex gap-[7px] max-[721px]:right-auto max-[721px]:bottom-[15px]
max-[721px]:gap-[5px] max-[721px]:left-[50%] max-[721px]:[transform:translateX(-50%)]
max-[721px]:z-[2] [&_button]:w-[7px] [&_button]:h-[7px] [&_button]:p-0 [&_button]:rounded-full
[&_button]:bg-[#ffffff65] [&_button]:bg-none max-[721px]:[&_button]:w-1.5
max-[721px]:[&_button]:h-1.5 max-[721px]:[&_button]:bg-[#c9e0f5] max-[721px]:[&_button]:bg-none
[&_button.active]:bg-white [&_button.active]:bg-none [&_button.active]:w-[21px]
[&_button.active]:rounded-[8px] max-[721px]:[&_button.active]:w-1.5`,
};

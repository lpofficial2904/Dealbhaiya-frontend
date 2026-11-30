import Image from "next/image";
import styles from "./Footer.module.css";
import useWebsite from "../hooks/useWebsite";
import { cn } from "../lib";
import { uiClasses } from "../tailwindClasses";
import Icon from "./Icon";
import { Brand } from "./Navbar";
import SiteLink from "./SiteLink";

const footerWidth = "mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12";
const footerLink = `${styles.footerLink} inline-flex min-h-9 items-center gap-2 rounded-md text-sm text-slate-300
  underline-offset-4 transition-colors hover:text-[#f4dec0] hover:underline
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300`;
const contactIcon = styles.contactIcon;
const socialPlatforms = [
  ["facebook", "Facebook"],
  ["whatsapp", "WhatsApp"],
  ["instagram", "Instagram"],
  ["youtube", "YouTube"],
];
const socialLinkClass = `${styles.socialLink} inline-flex min-h-10 items-center gap-2 rounded-full border
  border-white/15 bg-white/5 px-3 text-sm font-semibold text-slate-100 transition-colors
  hover:border-[#f4dec0] hover:bg-[#f4dec0] hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-2
  focus-visible:outline-sky-300`;

export default function Footer({ onPost }) {
  const { site } = useWebsite();
  const { brand, footer } = site;
  const location = brand.address || footer.locationLabel;
  const showContact = brand.email || brand.phone || location;
  const socialLinks = socialPlatforms.filter(
    ([platform]) => footer.socialLinks?.[platform],
  );

  return (
    <footer className={`site-footer ${styles.footer}`}>
      <div className={`${footerWidth} pt-6 sm:pt-9 lg:pt-10`}>
        <section
          aria-labelledby="footer-search-heading"
          className={styles.banner}
        >
          <div className={styles.bannerImage}>
            <Image
              src="/footer-jaipur-home.webp"
              alt=""
              fill
              sizes="(min-width: 1400px) 900px, (min-width: 768px) 70vw, 100vw"
              className={styles.propertyImage}
            />
          </div>
          <div className={styles.bannerContent}>
            <p className={styles.eyebrow}>
              <span aria-hidden="true" /> YOUR NEXT CHAPTER STARTS HERE
            </p>
            <h2 id="footer-search-heading" className={styles.headline}>
              Find your next
              <br />
              <em>property.</em>
            </h2>
            <p className={styles.description}>
              Buy, rent or list your property with {brand.name}.
            </p>
            <div className={styles.actions}>
              <SiteLink href="/properties" className={styles.primaryAction}>
                Browse properties
                <Icon name="search" size={16} />
              </SiteLink>
              <button
                type="button"
                onClick={onPost}
                className={cn(uiClasses.buttonReset, styles.secondaryAction)}
              >
                <Icon name="tag" size={16} /> Post a property
              </button>
            </div>
          </div>
        </section>

        <div
          className={cn(
            "grid items-start gap-7 py-8 md:grid-cols-[minmax(170px,1fr)_minmax(0,2.6fr)] md:py-9 xl:gap-8",
            showContact &&
              "xl:grid-cols-[minmax(170px,1fr)_minmax(0,2.55fr)_minmax(236px,1.18fr)]",
          )}
        >
          <div className="min-w-0">
            <div className="[&_.brand-logo]:h-auto [&_.brand-logo]:w-48 [&_.brand-logo]:max-w-full">
              <Brand />
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-300">
              {footer.description}
            </p>
            {socialLinks.length > 0 && (
              <nav
                aria-label="Social media"
                className="mt-4 flex flex-wrap gap-2 border-t border-white/12 pt-3"
              >
                {socialLinks.map(([platform, name]) => (
                  <SiteLink
                    key={platform}
                    href={footer.socialLinks[platform]}
                    aria-label={name}
                    title={name}
                    className={socialLinkClass}
                  >
                    <Icon name={platform} size={18} />
                    {name}
                  </SiteLink>
                ))}
              </nav>
            )}
          </div>
          <nav
            aria-label="Footer navigation"
            className="grid gap-x-5 gap-y-6 border-t border-white/12 pt-5 min-[390px]:grid-cols-2 sm:grid-cols-[repeat(auto-fit,minmax(128px,1fr))] md:border-t-0 md:pt-1"
          >
            {footer.groups.map((group) => (
              <section key={group.id} className="min-w-0">
                <h2 className="border-b border-white/12 pb-2 text-sm leading-tight font-bold text-[#f4dec0]">
                  {group.title}
                </h2>
                <ul className="mt-2">
                  {group.links.map((link) => (
                    <li key={link.id}>
                      {link.action === "post" ? (
                        <button
                          type="button"
                          onClick={onPost}
                          className={cn(
                            uiClasses.buttonReset,
                            footerLink,
                            "text-left",
                          )}
                        >
                          {link.label}
                        </button>
                      ) : (
                        <SiteLink
                          href={link.href || "/"}
                          className={footerLink}
                        >
                          {link.label}
                        </SiteLink>
                      )}
                    </li>
                  ))}
                </ul>
                {group.id === "legal" && footer.safetyText && (
                  <p className="mt-2 max-w-xs border-t border-white/12 pt-2 text-xs leading-relaxed text-slate-300">
                    {footer.safetyText}
                  </p>
                )}
              </section>
            ))}
          </nav>
          {showContact && (
            <section
              className={cn(styles.contactCard, "md:col-span-2 xl:col-span-1")}
            >
              <h2 className="text-sm font-bold text-white">
                {brand.email || brand.phone
                  ? `Contact ${brand.name}`
                  : "Location"}
              </h2>
              <address className="mt-3 grid gap-2 text-sm leading-relaxed text-slate-300 not-italic sm:grid-cols-2 xl:grid-cols-1">
                {brand.phone && (
                  <a
                    href={`tel:${brand.phone.replace(/[^+\d]/g, "")}`}
                    className={footerLink}
                  >
                    <span className={contactIcon}>
                      <Icon name="phone" size={15} />
                    </span>
                    {brand.phone}
                  </a>
                )}
                {brand.email && (
                  <a
                    href={`mailto:${encodeURIComponent(brand.email).replace("%40", "@")}`}
                    className={footerLink}
                  >
                    <span className={contactIcon}>
                      <Icon name="mail" size={15} />
                    </span>
                    <span className="[overflow-wrap:anywhere]">
                      {brand.email}
                    </span>
                  </a>
                )}
                {location && (
                  <div className="flex items-start gap-2 py-1 sm:col-span-2 xl:col-span-1">
                    <span className={contactIcon}>
                      <Icon name="pin" size={15} />
                    </span>
                    <span className="self-center">{location}</span>
                  </div>
                )}
              </address>
            </section>
          )}
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div
          className={`${footerWidth} flex flex-wrap justify-between gap-x-5 gap-y-2 py-4 text-xs text-slate-300`}
        >
          <span>
            © {new Date().getFullYear()} {footer.copyrightOwner}. All rights
            reserved.
          </span>
          {footer.bottomTagline && (
            <span className="font-semibold text-[#e8dbc8]">
              {footer.bottomTagline}
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}

"use client";

import useWebsite from "../hooks/useWebsite";
import { navigate } from "../lib";
import PageNotFound from "./PageNotFound";
import { uiClasses } from "../tailwindClasses";

export default function ContentPage({ slug = "about" }) {
  const { site } = useWebsite(),
    content = site.pages[slug];
  if (!content || !content.published) return <PageNotFound />;
  return (
    <article
      className={`page-container prose-page ${contentPageClasses.pageContainer}`}
    >
      <span className="eyebrow block text-[11px] tracking-[0.16em] font-extrabold text-brand mb-3 max-[721px]:text-[9px] max-[721px]:tracking-[0.12em] max-[721px]:mb-2">
        {site.brand.name} | {site.brand.tagline}
      </span>
      <h1 className="m-0 font-display tracking-[-0.045em] font-extrabold">
        {content.title}
      </h1>
      <p className="mx-0 mb-0 leading-[1.7] prose-intro text-[17px] text-[#687d97] mt-[22px] max-[721px]:text-[14px]">
        {content.intro}
      </p>
      {content.sections.map((section) => (
        <section key={section.id}>
          <h2 className="m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-brand">
            {section.title}
          </h2>
          <p className="m-0 leading-[1.7] cms-paragraph whitespace-pre-line">
            {section.body}
          </p>
        </section>
      ))}
      <button
        className={`button ${uiClasses.primaryButton}`}
        onClick={() => navigate("/properties")}
      >
        Explore properties
      </button>
    </article>
  );
}

// Tailwind utilities used by this component.
const contentPageClasses = {
  pageContainer: `w-[min(1320px,_calc(100%_-_96px))] mx-auto max-[721px]:w-[calc(100%_-_36px)]
min-[721px]:max-[1201px]:w-[calc(100%_-_64px)] max-w-[850px] py-[70px] max-[721px]:py-10
[&_h1]:text-[42px] [&_h1]:leading-[1.25] max-[721px]:[&_h1]:text-[31px] [&_section]:mt-[35px]
[&_section_h2]:text-[23px] [&_section_h2]:mb-3.5 max-[721px]:[&_section_h2]:text-[21px]
[&_section_p]:text-[14px] [&_section_p]:text-[#6f8199] [&_section_p]:leading-[1.9]
max-[721px]:[&_section_p]:text-[13px] [&_.button]:mt-[35px]`,
};

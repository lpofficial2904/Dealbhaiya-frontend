"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { areaLabel } from "../propertyArea";
import { money } from "../lib";
import useWebsite from "../hooks/useWebsite";
import Icon from "./Icon";

export default function PropertyMoreDetails({ property }) {
  const [tab, setTab] = useState("about");
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const about =
    property.moreDetails?.about ||
    property.description ||
    "No detailed description has been provided.";
  const specifications = property.moreDetails?.specifications || [];
  const preview =
    about.length > 280 ? about.slice(0, 280).trimEnd() + "…" : about;
  function show(next) {
    setTab(next);
    setOpen(true);
  }
  return (
    <section
      id="more-about-property"
      className="my-6 scroll-mt-24 rounded-2xl border border-line bg-white p-5 sm:p-7"
      aria-labelledby="more-about-heading"
    >
      <h2
        id="more-about-heading"
        className="mb-4 text-xl font-bold text-navy sm:text-2xl"
      >
        <button
          type="button"
          onClick={() => show("about")}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="cursor-pointer text-left hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
        >
          More about {property.title}
        </button>
      </h2>
      <p className="text-sm leading-7 whitespace-pre-line text-slate-600">
        {preview}{" "}
        <button
          type="button"
          onClick={() => show("about")}
          aria-haspopup="dialog"
          className="cursor-pointer font-semibold text-brand hover:underline"
        >
          Read more
        </button>
      </p>
      <button
        type="button"
        onClick={() => show("specifications")}
        aria-haspopup="dialog"
        className="mt-6 block w-full cursor-pointer border-t border-line pt-5 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
      >
        <span className="flex items-center gap-2 text-sm font-bold text-navy">
          Interiors and other specifications
          <Icon name="chevron" size={16} className="-rotate-90 text-brand" />
        </span>
        <span className="mt-2 block truncate text-sm text-slate-500">
          {specifications.length
            ? specifications
                .map(
                  (entry) =>
                    `${entry.title}: ${entry.details.replace(/\s+/g, " ")}`,
                )
                .join(" · ")
            : "View property overview and available specifications"}
        </span>
      </button>
      {open && (
        <ProjectDetailsPanel
          property={property}
          about={about}
          specifications={specifications}
          tab={tab}
          setTab={setTab}
          onClose={close}
        />
      )}
    </section>
  );
}

function ProjectDetailsPanel({
  property,
  about,
  specifications,
  tab,
  setTab,
  onClose,
}) {
  const dialog = useRef(null);
  const { user, enquireProperty, editProperty, site } = useWebsite();
  const id = `project-details-${property.id}`;
  const own = user?.id === property.ownerId;
  const showBrochure =
    property.brochureUrl &&
    site.propertyPage?.visibility?.brochure !== false &&
    property.pageContent?.visibility?.brochure !== false;
  const overview = property.moreDetails?.overview?.length
    ? property.moreDetails.overview
    : [
        { label: "Property type", value: property.type },
        {
          label: "Total property area",
          value: property.area > 0 ? areaLabel(property) : "",
        },
        { label: "Total units", value: property.projectDetails?.units },
        { label: "Status", value: property.status },
        { label: "Furnishing", value: property.furnishing },
      ].filter(
        (entry) =>
          entry.value !== undefined &&
          entry.value !== "" &&
          entry.value !== null,
      );
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  function tabKeys(event) {
    const tabs = ["about", "specifications"];
    let next;
    if (["ArrowLeft", "ArrowRight"].includes(event.key))
      next = tabs[1 - tabs.indexOf(tab)];
    else if (event.key === "Home") next = "about";
    else if (event.key === "End") next = "specifications";
    if (next) {
      event.preventDefault();
      setTab(next);
      document.getElementById(`${id}-${next}-tab`)?.focus();
    }
  }
  function enquire() {
    onClose();
    if (own) editProperty(property);
    else enquireProperty(property);
  }
  return (
    <dialog
      ref={dialog}
      id={id}
      aria-labelledby={`${id}-title`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < bounds.left ||
          event.clientX > bounds.right ||
          event.clientY < bounds.top ||
          event.clientY > bounds.bottom
        )
          onClose();
      }}
      className="fixed inset-0 m-0 ml-auto h-dvh max-h-dvh w-full max-w-[460px] border-0 border-l border-slate-200 bg-white p-0 text-navy shadow-[-12px_0_40px_#102b4c24] backdrop:bg-transparent"
    >
      <div className="flex h-full min-h-0 flex-col">
        <header className="shrink-0 border-b border-slate-200 bg-white px-5 pt-5 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id={`${id}-title`} className="text-lg font-bold">
                Project Details
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                {property.title}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close project details"
              className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-brand"
            >
              <Icon name="close" size={22} />
            </button>
          </div>
          <div
            role="tablist"
            aria-label="Project detail sections"
            onKeyDown={tabKeys}
            className="mt-4 flex gap-4"
          >
            {[
              ["about", "About Project"],
              ["specifications", "Specifications"],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                id={`${id}-${key}-tab`}
                role="tab"
                aria-selected={tab === key}
                aria-controls={`${id}-${key}-panel`}
                tabIndex={tab === key ? 0 : -1}
                onClick={() => setTab(key)}
                className={`min-h-11 cursor-pointer border-b-[3px] px-2 py-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-brand ${tab === key ? "border-brand text-brand" : "border-transparent text-slate-600 hover:text-brand"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </header>
        <div
          id={`${id}-about-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-about-tab`}
          hidden={tab !== "about"}
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 text-sm leading-7 focus-visible:outline-none sm:px-6"
        >
          <div className="space-y-4 text-slate-600">
            {about
              .split(/\n\s*\n/)
              .filter(Boolean)
              .map((paragraph, index) => (
                <p key={index} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
          </div>
          {property.floorPlans?.length > 0 && (
            <section className="mt-6">
              <h3 className="mb-3 font-bold">{property.title} price list</h3>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm [&_th]:border [&_th]:border-slate-200 [&_th]:bg-slate-50 [&_th]:p-2 [&_td]:border [&_td]:border-slate-200 [&_td]:p-2">
                  <thead>
                    <tr>
                      <th>Configuration</th>
                      <th>Size</th>
                      <th>Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {property.floorPlans.map((plan, index) => (
                      <tr key={index}>
                        <td>{plan.name}</td>
                        <td>
                          {plan.area
                            ? `${Number(plan.area).toLocaleString("en-IN")} sq.ft.`
                            : "On enquiry"}
                        </td>
                        <td>
                          {plan.price
                            ? money(plan.price, property.purpose === "rent")
                            : "On enquiry"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
          {showBrochure && (
            <a
              href="#property-brochure"
              onClick={onClose}
              className="mt-6 inline-block font-semibold text-brand underline"
            >
              View property brochure
            </a>
          )}
        </div>
        <div
          id={`${id}-specifications-panel`}
          role="tabpanel"
          aria-labelledby={`${id}-specifications-tab`}
          hidden={tab !== "specifications"}
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 text-sm leading-7 focus-visible:outline-none sm:px-6"
        >
          <h3 className="mb-3 font-bold">Overview</h3>
          {overview.length ? (
            <dl>
              {overview.map((entry, index) => (
                <div
                  key={index}
                  className={`grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-4 px-2 py-2 ${index % 2 ? "bg-slate-100" : "bg-white"}`}
                >
                  <dt className="break-words text-slate-500">{entry.label}</dt>
                  <dd className="break-words font-medium text-slate-700">
                    {entry.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-slate-500">
              No overview details have been provided.
            </p>
          )}
          <div className="mt-6 space-y-6">
            {specifications.length ? (
              specifications.map((entry, index) => (
                <section key={index}>
                  <h3 className="mb-2 text-sm font-bold tracking-wide text-slate-700 uppercase">
                    {entry.title}
                  </h3>
                  <p className="whitespace-pre-line text-slate-600">
                    {entry.details}
                  </p>
                </section>
              ))
            ) : (
              <p className="text-slate-500">
                Additional interior specifications have not been provided for
                this property.
              </p>
            )}
          </div>
        </div>
        <footer className="shrink-0 border-t border-slate-200 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-5">
          <button
            type="button"
            disabled={property.sample}
            onClick={enquire}
            className="min-h-11 w-full cursor-pointer rounded-lg bg-brand px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-default disabled:opacity-50"
          >
            {property.sample
              ? "Sample listing"
              : own
                ? "Edit this property"
                : "I'm interested in this property"}
          </button>
        </footer>
      </div>
    </dialog>
  );
}

import { useCallback, useState } from "react";
import { cn, money } from "../lib";
import { areaLabel, hasSquareFootArea } from "../propertyArea";
import Icon from "./Icon";
import Modal from "./Modal";
import { uiClasses } from "../tailwindClasses";

export default function PropertyFloorPlans({ property, onEnquire }) {
  const plans = property.floorPlans || [];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [failedImages, setFailedImages] = useState([]);
  const close = useCallback(() => setIsOpen(false), []);
  const activeIndex = Math.min(selectedIndex, plans.length - 1);
  const plan = plans[activeIndex];
  const isRental = property.purpose === "rent";
  const isPlot = property.type === "Plot";
  const title =
    plan?.name ||
    (property.bhk ? `${property.bhk} BHK ${property.type}` : property.type);
  const image = !failedImages.includes(plan?.image) && plan?.image;
  const area = plan ? plan.area : property.area;
  const price = plan ? plan.price : property.price;
  const maxPrice = plan?.maxPrice > price ? plan.maxPrice : null;
  const displayPrice = price
    ? maxPrice
      ? `${money(price, isRental)} – ${money(maxPrice, isRental)}`
      : money(price, isRental)
    : "On enquiry";
  const priceKind = isRental
    ? "Monthly rent"
    : plan
      ? "Plan price"
      : "Asking price";
  const priceLabel = maxPrice ? `${priceKind} range` : priceKind;
  const pricePerSquareFoot =
    !isRental &&
    !maxPrice &&
    price > 0 &&
    area > 0 &&
    (plan || hasSquareFootArea(property))
      ? Math.round(price / area)
      : null;

  function movePlan(offset) {
    setSelectedIndex((activeIndex + offset + plans.length) % plans.length);
  }

  return (
    <section
      id="floor-plans"
      aria-labelledby="floor-plans-title"
      className="min-w-0 overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
    >
      <div className="border-b border-line bg-[#edf4fc] px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="floor-plans-title"
            className="font-display text-xl font-extrabold tracking-tight text-navy sm:text-2xl"
          >
            {isPlot ? "Plot plans & dimensions" : "Floor plans & pricing"}
          </h2>
          {!!plans.length && (
            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-600">
              {plans.length}{" "}
              {plans.length === 1 ? "configuration" : "configurations"}
            </span>
          )}
        </div>
        {plans.length > 1 && (
          <div
            role="group"
            aria-label="Choose a floor plan"
            className="mt-3 flex flex-wrap gap-2"
          >
            {plans.map((option, index) => (
              <button
                key={index}
                type="button"
                aria-pressed={option === plan}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  planClasses.selector,
                  option === plan &&
                    "border-navy bg-navy text-white hover:bg-navy",
                )}
              >
                {option.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="max-w-full font-display text-lg font-extrabold text-navy [overflow-wrap:anywhere] sm:text-xl">
            {title}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {property.status && (
              <span className="rounded-full border border-line bg-slate-50 px-2.5 py-1 text-xs font-semibold text-navy">
                {property.status}
              </span>
            )}
            {plans.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => movePlan(-1)}
                  aria-label="Previous plan"
                  className={planClasses.step}
                >
                  <Icon name="chevron" size={15} className="rotate-90" />
                </button>
                <button
                  type="button"
                  onClick={() => movePlan(1)}
                  aria-label="Next plan"
                  className={planClasses.step}
                >
                  <Icon name="chevron" size={15} className="-rotate-90" />
                </button>
              </div>
            )}
          </div>
        </div>

        {image ? (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-haspopup="dialog"
            aria-label={`Enlarge floor plan: ${title}`}
            className={planClasses.imageButton}
          >
            <img
              src={image}
              alt={`${title} floor plan`}
              loading="lazy"
              className="h-52 w-full object-contain sm:h-72 lg:h-80"
              onError={() => setFailedImages((images) => [...images, image])}
            />
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-navy px-3 py-2 text-xs font-semibold text-white group-hover:bg-brand">
              <Icon name="area" size={15} /> View full plan
            </span>
          </button>
        ) : (
          <p className="flex items-center gap-2 rounded-xl border border-dashed border-line bg-slate-50 p-3 text-sm text-slate-600">
            <Icon name="area" size={17} className="text-brand" />
            {plan?.image
              ? "The plan image could not be loaded."
              : "Floor plan images haven’t been added for this listing."}
          </p>
        )}

        <div className="mt-4 rounded-xl border border-line bg-slate-50 p-3">
          <h3 className="mb-2 text-sm font-bold text-navy">
            Configuration & price
          </h3>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(135px,1fr))]">
            <PlanFact
              icon="area"
              label={
                isPlot ? "Plot area" : plan ? "Plan area" : "Property area"
              }
              value={
                area
                  ? plan
                    ? `${Number(area).toLocaleString("en-IN")} sq.ft.`
                    : areaLabel(property)
                  : "On enquiry"
              }
            />
            {plan?.dimensions && (
              <PlanFact
                icon="area"
                label="Dimensions"
                value={plan.dimensions}
              />
            )}
            <PlanFact icon="tag" label={priceLabel} value={displayPrice} />
            {pricePerSquareFoot > 0 && (
              <PlanFact
                icon="building"
                label="Approximate price per sq. ft."
                value={`₹${pricePerSquareFoot.toLocaleString("en-IN")}`}
              />
            )}
          </dl>
        </div>

        {(price || image || onEnquire) && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            {price && (
              <div>
                <p className="text-xs font-semibold text-slate-600">
                  {priceLabel}
                </p>
                <p className="font-display text-lg font-extrabold text-navy sm:text-xl">
                  {displayPrice}
                </p>
              </div>
            )}
            <div className="ml-auto flex flex-wrap gap-2">
              {image && (
                <button
                  type="button"
                  onClick={() => setIsOpen(true)}
                  aria-haspopup="dialog"
                  className={uiClasses.outlineButtonSmall}
                >
                  <Icon name="area" size={16} /> View plan
                </button>
              )}
              {onEnquire && (
                <button
                  type="button"
                  onClick={() => onEnquire(plan?.name)}
                  className={uiClasses.primaryButton}
                >
                  <Icon name="mail" size={16} />{" "}
                  {plan
                    ? "Enquire about this plan"
                    : "Enquire about this property"}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {isOpen && image && (
        <Modal title={title} wide onClose={close}>
          <img
            src={image}
            alt={`${title} floor plan`}
            className="max-h-[70dvh] w-full rounded-xl object-contain"
          />
        </Modal>
      )}
    </section>
  );
}

function PlanFact({ icon, label, value }) {
  return (
    <div className="relative min-w-0 rounded-lg border border-line bg-white py-2.5 pr-2.5 pl-8 sm:p-3 sm:pl-9">
      <dt className="text-xs text-slate-600 [overflow-wrap:anywhere]">
        <Icon
          name={icon}
          size={16}
          className="absolute top-2.5 left-2.5 text-brand sm:top-3 sm:left-3"
        />
        {label}
      </dt>
      <dd className="mt-0.5 text-sm font-bold text-navy [overflow-wrap:anywhere]">
        {value}
      </dd>
    </div>
  );
}

const planClasses = {
  step: "grid size-8 cursor-pointer place-items-center rounded-full border border-line bg-white text-navy hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-brand",
  selector:
    "max-w-full rounded-lg border border-line px-3 py-2 text-left text-sm font-semibold text-navy [overflow-wrap:anywhere] hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-brand",
  imageButton:
    "group relative block w-full cursor-zoom-in rounded-xl border border-line bg-slate-50 p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
};

import { useCallback, useState } from "react";
import Icon from "./Icon";
import Modal from "./Modal";

export default function PropertyAmenities({ amenities = [], photos = [] }) {
  const [selected, setSelected] = useState(null);
  const close = useCallback(() => setSelected(null), []);
  if (!amenities.length && !photos.length) return null;

  const photographed = new Set(photos.map(({ name }) => name.toLowerCase()));
  const otherAmenities = amenities.filter(
    (name) => !photographed.has(name.toLowerCase()),
  );

  return (
    <section
      id="amenities"
      aria-labelledby="property-amenities-title"
      className="rounded-2xl border border-line bg-white p-4 sm:p-6"
    >
      <h2
        id="property-amenities-title"
        className="font-display text-xl font-extrabold tracking-tight text-navy sm:text-2xl"
      >
        Amenities & features
      </h2>
      {photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {photos.map((photo, index) => (
            <li key={`${photo.image}-${index}`} className="min-w-0">
              <button
                type="button"
                onClick={() => setSelected(photo)}
                aria-haspopup="dialog"
                aria-label={`View ${photo.name} photo`}
                className="group flex h-full w-full cursor-zoom-in flex-col overflow-hidden rounded-xl border border-line bg-slate-50 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <img
                  src={photo.image}
                  alt=""
                  loading="lazy"
                  className="aspect-[4/3] w-full bg-blue-50 object-cover transition-transform motion-safe:group-hover:scale-[1.025]"
                />
                <span className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-sm font-semibold text-navy [overflow-wrap:anywhere] sm:px-4">
                  {photo.name}{" "}
                  <Icon name="photos" size={16} className="text-brand" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {otherAmenities.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {otherAmenities.map((name) => (
            <li
              key={name}
              className="flex items-center gap-1.5 rounded-md bg-blue-50 px-3 py-2 text-sm font-medium text-navy [overflow-wrap:anywhere]"
            >
              <Icon name="check" size={15} className="text-brand" /> {name}
            </li>
          ))}
        </ul>
      )}
      {selected && (
        <Modal title={selected.name} wide onClose={close}>
          <img
            src={selected.image}
            alt={selected.name}
            className="max-h-[70dvh] w-full rounded-xl bg-slate-50 object-contain"
          />
        </Modal>
      )}
    </section>
  );
}

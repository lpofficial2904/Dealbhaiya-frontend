import { useCallback, useState } from "react";
import { cn } from "../lib";
import Icon from "./Icon";
import Modal from "./Modal";

export default function PropertyGallery({ property, children }) {
  const photos = getPropertyPhotos(property);
  const [selectedPhoto, setSelectedPhoto] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const close = useCallback(() => setIsOpen(false), []);
  const activeIndex = Math.min(selectedPhoto, photos.length - 1);

  return (
    <section className="min-w-0 overflow-hidden rounded-[1.25rem] border border-line bg-[#0e2644] shadow-sm">
      <div
        role="group"
        aria-label="Property photos"
        className={cn(
          "grid min-w-0 gap-2 bg-[#f1f6fc] p-2 sm:gap-3 sm:p-3",
          photos.length > 1 &&
            "md:grid-cols-[minmax(0,1fr)_8.5rem] xl:grid-cols-[minmax(0,1fr)_9.5rem]",
        )}
      >
        {photos.length ? (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className={galleryClasses.cover}
            aria-label={`Open photos of ${property.title}`}
            aria-haspopup="dialog"
          >
            <img
              src={photos[activeIndex]}
              alt={`${property.title}, photo ${activeIndex + 1}`}
              className="absolute inset-0 h-full w-full object-cover"
              width="1200"
              height="720"
              fetchPriority="high"
            />
            <span className="absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-lg bg-navy/90 px-3 py-2 text-xs font-semibold text-white sm:right-4 sm:bottom-4">
              <Icon name="photos" size={16} />
              {photos.length === 1
                ? "View photo"
                : `View ${photos.length} photos`}
            </span>
          </button>
        ) : (
          <div className="flex min-h-56 items-center justify-center gap-2 rounded-xl border border-line bg-slate-50 text-slate-600">
            <Icon name="building" size={20} /> No photos added
          </div>
        )}

        {photos.length > 1 && (
          <div className="relative min-h-0 min-w-0">
            <div
              role="group"
              aria-label="Choose a photo"
              className="flex gap-2 overflow-x-auto p-0.5 md:absolute md:inset-0 md:flex-col md:overflow-x-hidden md:overflow-y-auto"
            >
              {photos.map((photo, index) => (
                <button
                  key={photo}
                  type="button"
                  aria-label={`Show photo ${index + 1}`}
                  aria-pressed={index === activeIndex}
                  onClick={() => setSelectedPhoto(index)}
                  className={cn(
                    galleryClasses.thumbnail,
                    index === activeIndex
                      ? "border-brand opacity-100"
                      : "border-transparent opacity-85 hover:border-blue-300 hover:opacity-100",
                  )}
                >
                  <img
                    src={photo}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      {children}
      {property.videoUrl && (
        <div className="border-t border-white/10 p-3 sm:p-4">
          <h2 className="mb-3 text-base font-bold text-white">
            Property video
          </h2>
          <video
            controls
            playsInline
            preload="metadata"
            poster={property.image}
            className="max-h-[70vh] w-full rounded-xl bg-black"
            aria-label={`${property.title} video`}
          >
            <source src={property.videoUrl} type="video/mp4" />
            Your browser does not support video playback.
          </video>
        </div>
      )}

      {isOpen && (
        <PropertyPhotoDialog
          photos={photos}
          index={activeIndex}
          title={property.title}
          onSelect={setSelectedPhoto}
          onClose={close}
        />
      )}
    </section>
  );
}

export function getPropertyPhotos(property) {
  return [
    ...new Set(
      [property.image, ...(property.galleryImages || [])].filter(Boolean),
    ),
  ];
}

export function PropertyPhotoDialog({
  photos,
  index,
  title,
  onSelect,
  onClose,
}) {
  const activeIndex = Math.max(0, Math.min(index, photos.length - 1));
  function move(offset) {
    onSelect((activeIndex + offset + photos.length) % photos.length);
  }
  if (!photos.length) return null;
  return (
    <Modal
      title="Property photos"
      wide
      onClose={onClose}
      onKeyDown={(event) => {
        if (
          photos.length > 1 &&
          (event.key === "ArrowLeft" || event.key === "ArrowRight")
        ) {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <img
        src={photos[activeIndex]}
        alt={`${title}, photo ${activeIndex + 1}`}
        className="max-h-[60dvh] w-full rounded-xl bg-slate-100 object-contain"
      />
      {photos.length > 1 && (
        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            className={galleryClasses.step}
            onClick={() => move(-1)}
          >
            Previous
          </button>
          <span className="text-sm text-slate-600" aria-live="polite">
            {activeIndex + 1} of {photos.length}
          </span>
          <button
            type="button"
            className={galleryClasses.step}
            onClick={() => move(1)}
          >
            Next
          </button>
        </div>
      )}
    </Modal>
  );
}

const galleryClasses = {
  cover:
    "relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-xl bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:aspect-[16/9]",
  thumbnail:
    "h-14 w-21 shrink-0 overflow-hidden rounded-lg border-2 bg-slate-100 transition-opacity focus-visible:outline-2 focus-visible:outline-brand sm:h-17 sm:w-25 md:h-auto md:w-full md:aspect-[4/3]",
  step: "rounded-lg border border-line px-3 py-2 text-sm font-semibold text-navy hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-brand",
};

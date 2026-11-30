const maxAmenityPhotos = 8;
const actionClasses =
  "text-sm font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-brand";

export default function AmenityPhotosEditor({
  photos,
  setPhotos,
  onUpload,
  disabled,
  uploadTarget,
}) {
  function updatePhoto(index, changes) {
    setPhotos((current) =>
      current.map((photo, position) =>
        position === index ? { ...photo, ...changes } : photo,
      ),
    );
  }

  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 space-y-3 rounded-lg border border-line p-4"
    >
      <legend className="px-1 text-sm font-semibold">
        Amenity photos (optional)
      </legend>
      <p className="m-0 text-sm text-slate-600">
        Add up to {maxAmenityPhotos} named photos to showcase amenities on the
        property page.
      </p>
      {photos.map((photo, index) => {
        const uploadedImage = photo.image?.startsWith("/uploads/");
        return (
          <div
            key={index}
            className="space-y-3 rounded-lg border border-line bg-slate-50 p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-sm text-navy">Amenity {index + 1}</strong>
              <button
                type="button"
                aria-label={`Remove amenity ${index + 1}`}
                className={actionClasses}
                onClick={() =>
                  setPhotos((current) =>
                    current.filter((_, position) => position !== index),
                  )
                }
              >
                Remove
              </button>
            </div>
            <label>
              Amenity name
              <input
                required
                maxLength={80}
                value={photo.name}
                placeholder="e.g. Residents’ gym"
                onChange={(event) =>
                  updatePhoto(index, { name: event.target.value })
                }
              />
            </label>
            <label>
              Upload amenity photo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => onUpload(event, "amenity", index)}
              />
              <small role="status">
                {uploadTarget === `amenity-${index}`
                  ? "Uploading amenity photo…"
                  : "JPEG, PNG or WebP up to 5 MB."}
              </small>
            </label>
            {uploadedImage ? (
              <div className="flex flex-wrap items-center gap-3">
                <img
                  src={photo.image}
                  alt={photo.name || `Amenity photo ${index + 1}`}
                  className="h-16 w-24 rounded bg-white object-cover"
                />
                <button
                  type="button"
                  className={actionClasses}
                  onClick={() => updatePhoto(index, { image: "" })}
                >
                  Use an image URL instead
                </button>
              </div>
            ) : (
              <label>
                Or enter an HTTPS image URL
                <input
                  type="url"
                  required
                  pattern="https://.+"
                  maxLength={2000}
                  value={photo.image || ""}
                  placeholder="https://example.com/amenity.jpg"
                  onChange={(event) =>
                    updatePhoto(index, { image: event.target.value })
                  }
                />
              </label>
            )}
          </div>
        );
      })}
      {photos.length < maxAmenityPhotos && (
        <button
          type="button"
          className={actionClasses}
          onClick={() =>
            setPhotos((current) => [...current, { name: "", image: "" }])
          }
        >
          + Add amenity photo
        </button>
      )}
    </fieldset>
  );
}

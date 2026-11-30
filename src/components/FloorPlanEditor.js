const maxFloorPlans = 6;
const planFields = [
  { field: "area", label: "Area (sq. ft.)", max: 10000000 },
  { field: "price", label: "Price / starting price (₹)", max: 100000000000 },
  { field: "maxPrice", label: "Maximum price (₹)", max: 100000000000 },
];
const actionClasses =
  "text-sm font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-brand";

export default function FloorPlanEditor({
  plans,
  setPlans,
  onUpload,
  disabled,
  uploadTarget,
}) {
  function changePlan(index, field, value) {
    setPlans((current) =>
      current.map((plan, i) =>
        i === index ? { ...plan, [field]: value } : plan,
      ),
    );
  }

  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 space-y-3 rounded-lg border border-line p-4"
    >
      <legend className="px-1 text-sm font-semibold">
        Floor plans & pricing (optional)
      </legend>
      <p className="m-0 text-sm text-slate-600">
        Add up to {maxFloorPlans} configurations. Only the plan name is
        required.
      </p>
      {plans.map((plan, index) => {
        const uploadedImage = plan.image?.startsWith("/uploads/");
        return (
          <div
            key={index}
            className="space-y-3 rounded-lg border border-line bg-slate-50 p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-sm text-navy">Plan {index + 1}</strong>
              <button
                type="button"
                aria-label={`Remove floor plan ${index + 1}`}
                className={actionClasses}
                onClick={() =>
                  setPlans((current) => current.filter((_, i) => i !== index))
                }
              >
                Remove
              </button>
            </div>
            <label>
              Plan name
              <input
                required
                maxLength={80}
                value={plan.name || ""}
                placeholder="e.g. 3 BHK Corner Apartment"
                onChange={(event) =>
                  changePlan(index, "name", event.target.value)
                }
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              {planFields.map(({ field, label, max }) => (
                <label key={field}>
                  {label}
                  <input
                    type="number"
                    min="0.01"
                    max={max}
                    step="any"
                    value={plan[field] ?? ""}
                    onChange={(event) =>
                      changePlan(index, field, event.target.value)
                    }
                  />
                </label>
              ))}
              <label>
                Dimensions
                <input
                  maxLength={80}
                  placeholder="e.g. 30 ft × 50 ft"
                  value={plan.dimensions || ""}
                  onChange={(event) =>
                    changePlan(index, "dimensions", event.target.value)
                  }
                />
              </label>
            </div>
            <label>
              Upload floor plan image
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) => onUpload(event, "plan", index)}
              />
              <small role="status">
                {uploadTarget === `plan-${index}`
                  ? "Uploading floor plan…"
                  : "JPEG, PNG or WebP up to 5 MB."}
              </small>
            </label>
            {uploadedImage ? (
              <div className="flex flex-wrap items-center gap-3">
                <img
                  src={plan.image}
                  alt={`Floor plan ${index + 1}`}
                  className="h-16 w-24 rounded bg-white object-contain"
                />
                <button
                  type="button"
                  className={actionClasses}
                  onClick={() => changePlan(index, "image", "")}
                >
                  Remove plan image
                </button>
              </div>
            ) : (
              <label>
                Floor plan image URL
                <input
                  type="url"
                  maxLength={2000}
                  value={plan.image || ""}
                  placeholder="https://example.com/floor-plan.png"
                  onChange={(event) =>
                    changePlan(index, "image", event.target.value)
                  }
                />
              </label>
            )}
          </div>
        );
      })}
      {plans.length < maxFloorPlans && (
        <button
          type="button"
          className={actionClasses}
          onClick={() =>
            setPlans((current) => [
              ...current,
              { name: "", image: "", area: "", price: "" },
            ])
          }
        >
          + Add floor plan
        </button>
      )}
    </fieldset>
  );
}

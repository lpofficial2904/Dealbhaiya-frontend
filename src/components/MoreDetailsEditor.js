export default function MoreDetailsEditor({
  value = {},
  onChange,
  disabled = false,
}) {
  const update = (key, next) => onChange({ ...value, [key]: next });
  const updateRow = (key, index, field, next) =>
    update(
      key,
      (value[key] || []).map((entry, i) =>
        i === index ? { ...entry, [field]: next } : entry,
      ),
    );
  return (
    <fieldset
      disabled={disabled}
      className="min-w-0 space-y-5 rounded-xl border border-slate-200 p-4 sm:p-5"
    >
      <legend className="px-2 text-base font-bold text-[#123452]">
        More about & specifications
      </legend>
      <p className="text-sm leading-6 text-slate-600">
        These details appear in the About Project and Specifications tabs when
        visitors open More about on your listing.
      </p>
      <label className="grid gap-2 text-sm font-semibold">
        Detailed about the property
        <textarea
          value={value.about || ""}
          onChange={(event) => update("about", event.target.value)}
          maxLength={20000}
          rows={6}
          placeholder="Describe the property or project in detail. Use paragraphs for layout, accommodation, surroundings and other information."
        />
        <span className="text-xs font-normal text-slate-500">
          Optional. Leave blank to use the main description.
        </span>
      </label>
      <div className="space-y-3">
        <h3 className="text-sm font-bold">Specifications overview</h3>
        <p className="text-sm text-slate-500">
          Add facts such as towers, floors, tents, units, total land area or
          open area.
        </p>
        {(value.overview || []).map((entry, index) => (
          <div
            key={index}
            className="grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-[1fr_1fr_auto]"
          >
            <input
              aria-label={`Overview label ${index + 1}`}
              required
              maxLength={100}
              placeholder="e.g. Total tents"
              value={entry.label}
              onChange={(event) =>
                updateRow("overview", index, "label", event.target.value)
              }
            />
            <input
              aria-label={`Overview value ${index + 1}`}
              required
              maxLength={500}
              placeholder="e.g. 25"
              value={entry.value}
              onChange={(event) =>
                updateRow("overview", index, "value", event.target.value)
              }
            />
            <button
              type="button"
              onClick={() =>
                update(
                  "overview",
                  value.overview.filter((_, i) => i !== index),
                )
              }
              className="cursor-pointer px-2 py-2 text-sm font-semibold text-red-700"
            >
              Remove row
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={(value.overview || []).length >= 30}
          onClick={() =>
            update("overview", [
              ...(value.overview || []),
              { label: "", value: "" },
            ])
          }
          className="cursor-pointer rounded-lg border border-sky-200 px-4 py-2 text-sm font-semibold text-sky-700 disabled:opacity-50"
        >
          Add overview detail
        </button>
      </div>
      <div className="space-y-3">
        <h3 className="text-sm font-bold">
          Interiors and other specifications
        </h3>
        <p className="text-sm text-slate-500">
          Add sections for flooring, bathrooms, kitchen, doors and windows,
          finishes or any other property specification.
        </p>
        {(value.specifications || []).map((entry, index) => (
          <div
            key={index}
            className="grid gap-3 rounded-lg border border-slate-200 p-3"
          >
            <label className="grid gap-2 text-sm">
              Section title
              <input
                aria-label={`Specification title ${index + 1}`}
                required
                maxLength={120}
                placeholder="e.g. Flooring"
                value={entry.title}
                onChange={(event) =>
                  updateRow(
                    "specifications",
                    index,
                    "title",
                    event.target.value,
                  )
                }
              />
            </label>
            <label className="grid gap-2 text-sm">
              Specification details
              <textarea
                aria-label={`Specification details ${index + 1}`}
                required
                maxLength={4000}
                rows={4}
                placeholder="Enter the materials, features or details for this section."
                value={entry.details}
                onChange={(event) =>
                  updateRow(
                    "specifications",
                    index,
                    "details",
                    event.target.value,
                  )
                }
              />
            </label>
            <button
              type="button"
              onClick={() =>
                update(
                  "specifications",
                  value.specifications.filter((_, i) => i !== index),
                )
              }
              className="cursor-pointer justify-self-start py-1 text-sm font-semibold text-red-700"
            >
              Remove specification
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={(value.specifications || []).length >= 20}
          onClick={() =>
            update("specifications", [
              ...(value.specifications || []),
              { title: "", details: "" },
            ])
          }
          className="cursor-pointer rounded-lg border border-sky-200 px-4 py-2 text-sm font-semibold text-sky-700 disabled:opacity-50"
        >
          Add specification section
        </button>
      </div>
    </fieldset>
  );
}

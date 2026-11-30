import { cn } from "../lib";
import { useState } from "react";
import Icon from "./Icon";
import useWebsite from "../hooks/useWebsite";
import { uiClasses } from "../tailwindClasses";

export default function PropertyFeaturesEditor({ value, onChange }) {
  const { site } = useWebsite(),
    catalog = site.catalogs;
  const [custom, setCustom] = useState("");
  const [message, setMessage] = useState("");
  const selected = value.topFacilities;
  const all = [
    ...catalog.facilities,
    ...selected
      .filter((name) => !catalog.facilities.some((item) => item.name === name))
      .map((name) => ({ name, icon: "check" })),
  ];
  function toggle(name) {
    onChange({
      ...value,
      topFacilities: selected.includes(name)
        ? selected.filter((x) => x !== name)
        : [...selected, name],
    });
  }
  function addCustom() {
    const name = custom.trim();
    if (!name) return;
    if (selected.length >= 40) {
      setMessage("You can add up to 40 facilities.");
      return;
    }
    if (!selected.some((item) => item.toLowerCase() === name.toLowerCase()))
      onChange({ ...value, topFacilities: [...selected, name] });
    setCustom("");
    setMessage("");
  }
  function update(index, field, newValue) {
    onChange({
      ...value,
      locationAdvantages: value.locationAdvantages.map((item, i) =>
        i === index ? { ...item, [field]: newValue } : item,
      ),
    });
  }
  return (
    <>
      <fieldset
        className={`listing-feature-field ${propertyFeaturesEditorClasses.listingFeatureField}`}
      >
        <legend>
          Top Facilities <span>(optional)</span>
        </legend>
        <p className="m-0 leading-[1.7]">
          Select the facilities actually available at this property.
        </p>
        <div className="facility-checkbox-grid grid [grid-template-columns:repeat(3,_minmax(0,_1fr))] gap-[9px] max-[721px]:[grid-template-columns:repeat(2,_minmax(0,_1fr))] max-[721px]:gap-2">
          {all.map((item) => (
            <label
              key={item.name}
              className={cn(
                `facility-choice ${propertyFeaturesEditorClasses.facilityChoice}`,
                selected.includes(item.name) && "selected",
              )}
            >
              <input
                type="checkbox"
                checked={selected.includes(item.name)}
                onChange={() => toggle(item.name)}
                disabled={
                  !selected.includes(item.name) && selected.length >= 40
                }
                className={uiClasses.inputReset}
              />
              <Icon name={item.icon} size={21} />
              <span>{item.name}</span>
            </label>
          ))}
        </div>
        <div
          className={`custom-facility ${propertyFeaturesEditorClasses.customFacility}`}
        >
          <label>
            Other facility
            <input
              value={custom}
              maxLength={60}
              onChange={(e) => setCustom(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustom();
                }
              }}
              placeholder="e.g. EV charging station"
              className={uiClasses.inputReset}
            />
          </label>
          <button
            type="button"
            className={`button button-outline button-small ${uiClasses.outlineButtonSmall}`}
            onClick={addCustom}
          >
            Add facility
          </button>
        </div>
        {message && (
          <p role="status" className="m-0 leading-[1.7]">
            {message}
          </p>
        )}
      </fieldset>
      <fieldset
        className={`listing-feature-field ${propertyFeaturesEditorClasses.listingFeatureField}`}
      >
        <legend>
          Location Advantages <span>(optional)</span>
        </legend>
        <p className="m-0 leading-[1.7]">
          Add nearby places and their approximate distances from the property.
          Add only details you have checked.
        </p>
        <div className="advantage-editor-list flex flex-col gap-[13px]">
          {value.locationAdvantages.map((item, index) => (
            <div
              className={`advantage-editor-row ${propertyFeaturesEditorClasses.advantageEditorRow}`}
              key={index}
            >
              <label>
                Category
                <select
                  value={item.category}
                  onChange={(e) => update(index, "category", e.target.value)}
                  className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
                >
                  {catalog.locationCategories.map((option) => (
                    <option key={option.name}>{option.name}</option>
                  ))}
                </select>
              </label>
              <label>
                Place / landmark name
                <input
                  value={item.name}
                  onChange={(e) => update(index, "name", e.target.value)}
                  placeholder="e.g. nearby hospital or metro"
                  minLength={2}
                  maxLength={120}
                  required
                  className={uiClasses.inputReset}
                />
              </label>
              <label>
                Distance (km)
                <input
                  type="number"
                  min="0"
                  max="10000"
                  step="0.01"
                  value={item.distanceKm}
                  onChange={(e) => update(index, "distanceKm", e.target.value)}
                  placeholder="e.g. 2.9"
                  required
                  className={uiClasses.inputReset}
                />
              </label>
              <button
                type="button"
                className={`icon-button remove-advantage ${uiClasses.iconButton}`}
                aria-label={"Remove location advantage " + (index + 1)}
                onClick={() =>
                  onChange({
                    ...value,
                    locationAdvantages: value.locationAdvantages.filter(
                      (_, i) => i !== index,
                    ),
                  })
                }
              >
                <Icon name="close" size={18} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className={`button button-outline button-small ${uiClasses.outlineButtonSmall}`}
          disabled={value.locationAdvantages.length >= 20}
          onClick={() =>
            onChange({
              ...value,
              locationAdvantages: [
                ...value.locationAdvantages,
                { category: "Hospital", name: "", distanceKm: "" },
              ],
            })
          }
        >
          <Icon name="pin" size={17} />
          Add nearby place
        </button>
        <small className="feature-entry-note block mt-2.5 text-[11px] text-[#8b9caf] max-[721px]:text-[10px]">
          Up to 20 places. Example: 500 metres = 0.5 km.
        </small>
      </fieldset>
    </>
  );
}

// Tailwind utilities used by this component.
const propertyFeaturesEditorClasses = {
  listingFeatureField: `min-w-0 border border-solid border-[#dfe8f3] rounded-[10px] p-4.5 m-0 max-[721px]:py-[15px]
max-[721px]:px-3 [&_legend]:text-[16px] [&_legend]:font-[750] [&_legend]:text-[#234363]
[&_legend]:py-0 [&_legend]:px-1.5 max-[721px]:[&_legend]:text-[15px] [&_legend_>_span]:text-[12px]
[&_legend_>_span]:font-normal [&_legend_>_span]:text-[#8397ad] [&_>_p]:text-[12px]
[&_>_p]:text-[#7a8ba2] [&_>_p]:leading-[1.8] [&_>_p]:mb-4 [&_>_.button]:mt-[15px]`,
  facilityChoice: `[&_input]:w-[15px] [&_input]:h-[15px] [&_input]:shrink-0 [&_input]:accent-[#0b83d4] [&_input]:m-0
max-[721px]:[&_input]:w-3.5 max-[721px]:[&_input]:h-3.5 [&_svg]:text-[#6d8fae] [&_svg]:shrink-0
max-[721px]:[&_svg]:w-4.5 max-[721px]:[&_svg]:h-4.5 max-[360px]:[&_svg]:hidden
[&.selected]:border-[#9bcdf1] [&.selected]:bg-[#f1f9ff] [&.selected]:bg-none
[&.selected]:text-[#146fa9] [&.selected_svg]:text-[#0086cc] [&_span]:min-w-0
[&_span]:[overflow-wrap:anywhere]`,
  customFacility: `flex items-end gap-3 mt-4 max-[721px]:gap-2 max-[721px]:flex-wrap [&_>_label]:[flex:1]
[&_>_label]:min-w-0 max-[721px]:[&_>_label]:basis-full [&_>_.button]:shrink-0
[&_>_.button]:text-[12px] max-[721px]:[&_.button]:min-h-[39px]`,
  advantageEditorRow: `grid [grid-template-columns:1fr_1.35fr_0.65fr_25px] gap-[9px] p-[13px] border border-solid
border-[#e5ecf5] rounded-[8px] bg-[#fafcff] bg-none min-w-0
max-[721px]:[grid-template-columns:minmax(0,_1fr)_27px] max-[721px]:p-3 [&_>_label]:min-w-0
max-[721px]:[&_>_label]:[grid-column:1] [&_>_button]:self-end [&_>_button]:mb-[3px]
[&_>_button]:p-[5px] [&_>_button]:text-[#b55d68] max-[721px]:[&_>_button]:self-start
max-[721px]:[&_>_button]:[grid-column:2] max-[721px]:[&_>_button]:[grid-row:1]
max-[721px]:[&_>_button]:mt-[25px]`,
};

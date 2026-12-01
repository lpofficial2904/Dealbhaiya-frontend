"use client";

import { cn, api } from "../lib";
import { useState } from "react";
import Icon from "./Icon";
import AmenityPhotosEditor from "./AmenityPhotosEditor";
import FloorPlanEditor from "./FloorPlanEditor";
import PropertyFeaturesEditor from "./PropertyFeaturesEditor";
import { getDevicePosition } from "../location";
import useWebsite from "../hooks/useWebsite";
import { uiClasses } from "../tailwindClasses";
import MoreDetailsEditor from "./MoreDetailsEditor";

const maxGalleryPhotos = 32;

export default function PropertyListingForm({ onSuccess, existing }) {
  const [moreDetails, setMoreDetails] = useState(existing?.moreDetails || {});
  const { site, user } = useWebsite();
  const propertyTypes = [
    ...new Set([
      ...site.catalogs.propertyTypes,
      ...(existing?.type ? [existing.type] : []),
    ]),
  ];
  const [features, setFeatures] = useState({
    topFacilities: existing?.topFacilities || [],
    locationAdvantages: existing?.locationAdvantages || [],
  });
  const [pinLatitude, setPinLatitude] = useState(
    existing?.coordinates?.latitude ?? "",
  );
  const [pinLongitude, setPinLongitude] = useState(
    existing?.coordinates?.longitude ?? "",
  );
  const [pinLoading, setPinLoading] = useState(false);
  async function locateProperty() {
    if (!window.isSecureContext) {
      setError("Open HTTPS or localhost to add a map location.");
      return;
    }
    setPinLoading(true);
    setError("");
    try {
      const position = await getDevicePosition();
      setPinLatitude(position.latitude);
      setPinLongitude(position.longitude);
    } catch (err) {
      setError(err.message);
    } finally {
      setPinLoading(false);
    }
  }

  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [purpose, setPurpose] = useState(existing?.purpose || "buy"),
    [image, setImage] = useState(existing?.image || ""),
    [galleryImages, setGalleryImages] = useState(existing?.galleryImages || []),
    [floorPlans, setFloorPlans] = useState(existing?.floorPlans || []),
    [amenityPhotos, setAmenityPhotos] = useState(existing?.amenityPhotos || []),
    [uploadTarget, setUploadTarget] = useState(null);
  const [brochureUrl, setBrochureUrl] = useState(existing?.brochureUrl || "");
  const [brochureName, setBrochureName] = useState(
    existing?.brochureUrl ? "Saved property brochure.pdf" : "",
  );
  async function uploadBrochure(event) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    if (!/\.pdf$/i.test(file.name) && file.type !== "application/pdf") {
      setError("Choose a PDF file for the property brochure.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("PDF brochures must be 10 MB or smaller.");
      return;
    }
    setUploadTarget("brochure");
    setError("");
    try {
      const data = await api("/brochures", {
        method: "POST",
        body: file,
        headers: { "Content-Type": "application/pdf" },
      });
      setBrochureUrl(data.url);
      setBrochureName(file.name);
    } catch (error) {
      setError(error.message);
    } finally {
      setUploadTarget(null);
    }
  }
  const uploading = uploadTarget !== null;
  async function submit(e) {
    e.preventDefault();
    if (busy || uploading || pinLoading) return;
    setError("");
    setBusy(true);
    const {
      publicPhone,
      publicWhatsApp,
      publicEmail,
      developer,
      possession,
      reraNumber,
      society,
      units,
      ...values
    } = Object.fromEntries(new FormData(e.currentTarget));
    values.projectDetails = {
      developer,
      possession,
      reraNumber,
      units,
      society,
    };
    values.listingContact = {
      phone: publicPhone,
      whatsapp: publicWhatsApp,
      email: publicEmail,
    };
    values.purpose = purpose;
    values.moreDetails = moreDetails;
    values.brochureUrl = brochureUrl;
    values.image = image;
    values.galleryImages = galleryImages;
    values.amenityPhotos = amenityPhotos.map(({ name, image }) => ({
      name: name.trim(),
      image: image.trim(),
    }));
    values.floorPlans = floorPlans.map((plan) => ({
      name: plan.name.trim(),
      image: plan.image?.trim() || "",
      area: plan.area === "" || plan.area == null ? null : Number(plan.area),
      price:
        plan.price === "" || plan.price == null ? null : Number(plan.price),
      maxPrice: plan.maxPrice,
      dimensions: plan.dimensions,
    }));
    values.topFacilities = features.topFacilities;
    values.locationAdvantages = features.locationAdvantages.map((item) => ({
      ...item,
      distanceKm: Number(item.distanceKm),
    }));
    values.amenities = values.amenities
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    try {
      const { property } = await api(
        existing ? `/properties/${existing.id}` : "/properties",
        {
          method: existing ? "PUT" : "POST",
          body: JSON.stringify(values),
        },
      );
      onSuccess(property);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  async function upload(e, target, itemIndex) {
    const files = Array.from(e.currentTarget.files || []);
    e.currentTarget.value = "";
    if (!files.length) return;
    if (
      target === "gallery" &&
      galleryImages.length + files.length > maxGalleryPhotos
    ) {
      setError(`Add up to ${maxGalleryPhotos} gallery photos.`);
      return;
    }
    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setError("Each photo must be 5 MB or smaller.");
      return;
    }
    setUploadTarget(
      itemIndex === undefined ? target : `${target}-${itemIndex}`,
    );
    setError("");
    try {
      for (const file of files) {
        const { url } = await api("/uploads", {
          method: "POST",
          body: file,
          headers: { "Content-Type": "application/octet-stream" },
        });
        if (target === "gallery")
          setGalleryImages((photos) => [...photos, url]);
        else if (target === "plan")
          setFloorPlans((plans) =>
            plans.map((plan, index) =>
              index === itemIndex ? { ...plan, image: url } : plan,
            ),
          );
        else if (target === "amenity")
          setAmenityPhotos((photos) =>
            photos.map((photo, index) =>
              index === itemIndex ? { ...photo, image: url } : photo,
            ),
          );
        else setImage(url);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadTarget(null);
    }
  }
  return (
    <>
      <p className="m-0 leading-[1.7] muted text-muted text-[13px]">
        Give your space a great introduction. Add the property basics, then
        select facilities and nearby places. Map location, facilities, location
        advantages and amenities are optional.
      </p>
      <form onSubmit={submit} className={`stack-form ${uiClasses.formStack}`}>
        <div className={`form-tabs ${uiClasses.formTabs}`}>
          <button
            type="button"
            className={cn(
              uiClasses.buttonReset,
              purpose === "buy" ? "active" : "",
            )}
            onClick={() => setPurpose("buy")}
          >
            Sell property
          </button>
          <button
            type="button"
            className={cn(
              uiClasses.buttonReset,
              purpose === "rent" ? "active" : "",
            )}
            onClick={() => setPurpose("rent")}
          >
            Rent property
          </button>
        </div>
        <label>
          Property / project name
          <input
            name="title"
            required
            maxLength={100}
            defaultValue={existing?.title}
            placeholder="e.g. Spacious family apartment"
            className={uiClasses.inputReset}
          />
        </label>
        <div className="form-grid grid [grid-template-columns:1fr_1fr] gap-[17px] max-[360px]:[grid-template-columns:1fr] max-[721px]:gap-3.5 max-[721px]:min-w-0 max-[721px]:[&_label]:text-[0.8125rem]">
          <label>
            Property type
            <select
              name="type"
              defaultValue={existing?.type || "Apartment"}
              className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
            >
              {propertyTypes.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Posted by
            <select
              name="postedBy"
              defaultValue={existing?.postedBy || "Owner"}
              className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
            >
              <option>Owner</option>
              <option>Dealer</option>
              <option>Builder</option>
            </select>
          </label>
          <label>
            City
            <input
              name="city"
              required
              maxLength={80}
              defaultValue={existing?.city || ""}
              placeholder="e.g. Jaipur, Mumbai or Delhi"
              className={uiClasses.inputReset}
            />
          </label>
          <label>
            State / Union Territory
            <input
              name="state"
              maxLength={80}
              defaultValue={existing?.state || ""}
              placeholder="e.g. Rajasthan or Maharashtra"
              className={uiClasses.inputReset}
            />
          </label>
          <label>
            Locality
            <input
              name="locality"
              required
              maxLength={80}
              defaultValue={existing?.locality}
              placeholder="Enter the property neighbourhood"
              className={uiClasses.inputReset}
            />
          </label>
          <label>
            {purpose === "rent" ? "Monthly rent (₹)" : "Total price (₹)"}
            <input
              type="number"
              min="1"
              max="100000000000"
              name="price"
              required
              defaultValue={existing?.price}
              placeholder="e.g. 7250000"
              className={uiClasses.inputReset}
            />
          </label>
          <label>
            Area
            <input
              type="number"
              min="1"
              max="10000000"
              name="area"
              required
              defaultValue={existing?.area}
              className={uiClasses.inputReset}
            />
          </label>
          <label>
            Area unit
            <select name="areaUnit" defaultValue={existing?.areaUnit || "sqft"}>
              <option value="sqft">Square feet</option>
              <option value="bigha">Bigha</option>
            </select>
          </label>
          <input
            type="hidden"
            name="videoUrl"
            value={existing?.videoUrl || ""}
          />
          <label>
            Bedrooms
            <select
              name="bhk"
              defaultValue={existing?.bhk ?? 2}
              className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
            >
              {[0, 1, 2, 3, 4, 5, 6].map((x) => (
                <option key={x} value={x}>
                  {x === 0 ? "Not applicable" : `${x} BHK`}
                </option>
              ))}
            </select>
          </label>
          <label>
            Availability
            <select
              name="status"
              defaultValue={existing?.status || "Ready to move"}
              className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
            >
              <option>Ready to move</option>
              <option>Under construction</option>
              <option>Ready to build</option>
            </select>
          </label>
        </div>
        <fieldset className="min-w-0 rounded-xl border border-slate-200 p-4">
          <legend className="px-1 text-sm font-bold">
            Property brochure (PDF)
          </legend>
          <p className="mb-3 text-sm text-slate-600">
            Upload the original brochure supplied by the advertiser. Visitors
            can preview and download it after publication. PDF up to 10 MB.
          </p>
          <input
            type="file"
            accept="application/pdf,.pdf"
            disabled={uploading || busy}
            onChange={uploadBrochure}
            aria-label="Upload property PDF brochure"
            className="block w-full rounded-xl border border-dashed border-[#d5b579] bg-[#faf6ee] p-4 text-sm file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#10283a] file:px-4 file:py-2 file:text-[#edce9e]"
          />
          {uploadTarget === "brochure" && (
            <p role="status" className="mt-2 text-sm">
              Uploading PDF...
            </p>
          )}
          {brochureUrl && (
            <p
              role="status"
              className="mt-3 text-xs font-semibold text-emerald-700"
            >
              PDF ready: {brochureName}. Save the property to publish its
              brochure.
            </p>
          )}
          {brochureUrl && (
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <a
                href={brochureUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold underline"
              >
                View uploaded PDF
              </a>
              <button
                type="button"
                disabled={uploading || busy}
                onClick={() => {
                  setBrochureUrl("");
                  setBrochureName("");
                }}
                className="text-sm font-semibold text-red-700"
              >
                Remove brochure from listing
              </button>
            </div>
          )}
        </fieldset>
        <fieldset className="min-w-0 rounded-xl border border-slate-200 p-4">
          <legend className="px-1 text-sm font-bold text-slate-900">
            Additional property details
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              Furnishing
              <select
                name="furnishing"
                defaultValue={existing?.furnishing || ""}
              >
                <option value="">Not specified</option>
                {["Unfurnished", "Semi-furnished", "Furnished"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Transaction type
              <select
                name="transactionType"
                defaultValue={existing?.transactionType || ""}
              >
                <option value="">Not specified</option>
                {["New booking", "Resale"].map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            {[
              ["bathrooms", "Bathrooms"],
              ["balconies", "Balconies"],
              ["parking", "Parking spaces"],
            ].map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  type="number"
                  min="0"
                  max="20"
                  step="1"
                  name={key}
                  defaultValue={existing?.[key] ?? ""}
                  placeholder="Optional"
                />
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="min-w-0 rounded-xl border border-slate-200 p-4">
          <legend className="px-1 text-sm font-bold text-slate-900">
            Interior & listing details
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              Furnishing
              <select
                name="furnishing"
                defaultValue={existing?.furnishing || ""}
              >
                <option value="">Not specified</option>
                {["Unfurnished", "Semi-furnished", "Furnished"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Transaction type
              <select
                name="transactionType"
                defaultValue={existing?.transactionType || ""}
              >
                <option value="">Not specified</option>
                <option>New booking</option>
                <option>Resale</option>
              </select>
            </label>
            {[
              ["bathrooms", "Bathrooms"],
              ["balconies", "Balconies"],
              ["parking", "Parking spaces"],
            ].map(([name, label]) => (
              <label key={name}>
                {label}
                <input
                  name={name}
                  type="number"
                  min="0"
                  max="20"
                  step="1"
                  defaultValue={existing?.[name] ?? ""}
                  placeholder="Not specified"
                />
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="min-w-0 rounded-xl border border-slate-200 p-4">
          <legend className="px-1 text-sm font-bold text-slate-900">
            Technical details (optional)
          </legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              Society / Project name
              <input
                name="society"
                maxLength={120}
                defaultValue={existing?.projectDetails?.society || ""}
                placeholder="Actual society or project name"
              />
            </label>
            <label>
              Developer / builder name
              <input
                name="developer"
                maxLength={100}
                defaultValue={existing?.projectDetails?.developer || ""}
              />
            </label>
            <label>
              Possession month
              <input
                type="month"
                name="possession"
                placeholder="YYYY-MM"
                defaultValue={existing?.projectDetails?.possession || ""}
              />
            </label>
            <label>
              RERA registration number
              <input
                name="reraNumber"
                maxLength={80}
                defaultValue={existing?.projectDetails?.reraNumber || ""}
              />
            </label>
            <label>
              Total plots / units
              <input
                type="number"
                name="units"
                min="1"
                max="1000000"
                step="1"
                defaultValue={existing?.projectDetails?.units ?? ""}
              />
            </label>
          </div>
        </fieldset>
        <fieldset className="min-w-0 rounded-xl border border-line p-4">
          <legend className="px-1 text-sm font-bold text-navy">
            Public listing contact
          </legend>
          <p className="mb-3 text-sm text-slate-600">
            {user?.name ? `Listed by ${user.name}. ` : ""}
            Only add a phone number or email you want shown to visitors. Buyers
            can call or WhatsApp this number directly, or send an enquiry
            through DealBhaiya.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              Phone for Call / WhatsApp{existing ? " (optional)" : ""}
              <input
                type="tel"
                name="publicPhone"
                required={!existing}
                maxLength={30}
                defaultValue={
                  existing?.listingContact?.phone ||
                  user?.publicProfile?.phone ||
                  ""
                }
                className={uiClasses.inputReset}
              />
            </label>
            <label>
              WhatsApp number (optional)
              <input
                type="tel"
                name="publicWhatsApp"
                maxLength={30}
                placeholder="Uses contact number if blank"
                defaultValue={existing?.listingContact?.whatsapp || ""}
                className={uiClasses.inputReset}
              />
            </label>
            <label>
              Public email (optional)
              <input
                type="email"
                name="publicEmail"
                maxLength={254}
                defaultValue={existing?.listingContact?.email || ""}
                className={uiClasses.inputReset}
              />
            </label>
          </div>
        </fieldset>
        <fieldset
          className={`property-map-field ${propertyListingFormClasses.propertyMapField}`}
        >
          <legend>Property map location (optional)</legend>
          <p className="m-0 leading-[1.7]">
            Add the property map position to appear in nearby searches. Use your
            current location only when you are at the property.
          </p>
          <button
            type="button"
            className={`button button-outline button-small ${uiClasses.outlineButtonSmall}`}
            onClick={locateProperty}
            disabled={pinLoading}
          >
            <Icon name="pin" size={17} />
            {pinLoading
              ? "Finding location..."
              : "Use current property location"}
          </button>
          <div className="form-grid grid [grid-template-columns:1fr_1fr] gap-[17px] max-[360px]:[grid-template-columns:1fr] max-[721px]:gap-3.5 max-[721px]:min-w-0 max-[721px]:[&_label]:text-[0.8125rem]">
            <label>
              Latitude
              <input
                type="number"
                step="any"
                min="-90"
                max="90"
                name="latitude"
                value={pinLatitude}
                onChange={(e) => setPinLatitude(e.target.value)}
                required={pinLongitude !== ""}
                className={uiClasses.inputReset}
              />
            </label>
            <label>
              Longitude
              <input
                type="number"
                step="any"
                min="-180"
                max="180"
                name="longitude"
                value={pinLongitude}
                onChange={(e) => setPinLongitude(e.target.value)}
                required={pinLatitude !== ""}
                className={uiClasses.inputReset}
              />
            </label>
          </div>
        </fieldset>
        <label>
          Cover photo
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy || uploading}
            onChange={(e) => upload(e, "cover")}
            className={uiClasses.inputReset}
          />
          <small>
            {uploadTarget === "cover"
              ? "Uploading photo…"
              : "Upload a JPEG, PNG or WebP image up to 5 MB, or enter an HTTPS photo URL below."}
          </small>
        </label>
        {image.startsWith("/uploads/") ? (
          <div
            className={`upload-preview ${propertyListingFormClasses.uploadPreview}`}
          >
            <img
              src={image}
              alt="Your property photo"
              className="max-w-full block"
            />
            <button
              type="button"
              className={uiClasses.textButton}
              onClick={() => setImage("")}
            >
              Remove photo
            </button>
          </div>
        ) : (
          <label>
            Cover photo URL
            <input
              type="url"
              required
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://example.com/property.jpg"
              className={uiClasses.inputReset}
            />
            <small>Only use photographs you own or are permitted to use.</small>
          </label>
        )}
        <fieldset
          disabled={busy || uploading}
          className="min-w-0 space-y-3 rounded-lg border border-line p-4"
        >
          <legend className="px-1 text-sm font-semibold">Gallery photos</legend>
          <label>
            Add gallery photos ({galleryImages.length}/{maxGalleryPhotos})
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={galleryImages.length >= maxGalleryPhotos}
              onChange={(e) => upload(e, "gallery")}
              className={uiClasses.inputReset}
            />
            <small role="status">
              {uploadTarget === "gallery"
                ? "Uploading gallery photos…"
                : `Optional. Upload up to ${maxGalleryPhotos} JPEG, PNG or WebP photos, 5 MB each.`}
            </small>
          </label>
          {galleryImages.length > 0 && (
            <ul className="m-0 grid grid-cols-2 gap-3 p-0 sm:grid-cols-4">
              {galleryImages.map((url, index) => (
                <li key={url} className="grid gap-1">
                  <img
                    src={url}
                    alt={`Gallery photo ${index + 1}`}
                    className="aspect-[4/3] w-full rounded-md object-cover"
                  />
                  <button
                    type="button"
                    aria-label={`Remove gallery photo ${index + 1}`}
                    onClick={() =>
                      setGalleryImages((photos) =>
                        photos.filter((photo) => photo !== url),
                      )
                    }
                    className="justify-self-start text-xs font-semibold text-brand hover:underline disabled:opacity-60"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </fieldset>
        <label>
          Description
          <textarea
            name="description"
            rows="3"
            minLength={30}
            maxLength={3000}
            required
            defaultValue={existing?.description}
            placeholder="Tell buyers about your property, location and features…"
            className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
          />
        </label>
        <MoreDetailsEditor
          value={moreDetails}
          onChange={setMoreDetails}
          disabled={busy || uploading}
        />
        <FloorPlanEditor
          plans={floorPlans}
          setPlans={setFloorPlans}
          onUpload={upload}
          disabled={busy || uploading}
          uploadTarget={uploadTarget}
        />
        <PropertyFeaturesEditor value={features} onChange={setFeatures} />
        <AmenityPhotosEditor
          photos={amenityPhotos}
          setPhotos={setAmenityPhotos}
          onUpload={upload}
          disabled={busy || uploading}
          uploadTarget={uploadTarget}
        />
        <label>
          Amenities{" "}
          <span className="muted text-muted text-[13px]">
            (optional, comma separated)
          </span>
          <input
            name="amenities"
            maxLength={500}
            defaultValue={existing?.amenities?.join(", ")}
            placeholder="Parking, lift, garden"
            className={uiClasses.inputReset}
          />
        </label>
        <label className="checkbox-label [&_input]:mt-[3px] [&_input]:accent-brand">
          <input type="checkbox" required className={uiClasses.inputReset} />I
          am authorised to list this property and confirm these details are
          accurate.
        </label>
        {error && (
          <p
            className="m-0 leading-[1.7] form-error text-[#bd3641] bg-[#fff1f2] bg-none border border-solid border-[#ffdfe2] py-2.5 px-3 rounded-[6px] text-[12px]"
            role="alert"
          >
            {error}
          </p>
        )}
        <button
          className={`button ${uiClasses.primaryButton}`}
          disabled={busy || uploading || pinLoading || !image}
        >
          {busy
            ? "Saving…"
            : existing
              ? "Save changes"
              : site.moderation.requireApproval
                ? "Submit property for review"
                : "Publish property for free"}
        </button>
      </form>
    </>
  );
}

// Tailwind utilities used by this component.
const propertyListingFormClasses = {
  propertyMapField: `min-w-0 border border-solid border-[#e0e8f2] rounded-[9px] p-4 [&_legend]:text-[13px]
[&_legend]:font-semibold [&_legend]:py-0 [&_legend]:px-[5px] [&_>_p]:text-[12px]
[&_>_p]:text-[#778a9f] [&_>_p]:leading-[1.7] [&_>_.button]:mt-3 [&_>_.button]:mx-0
[&_>_.button]:mb-[15px] [&_.form-grid]:gap-3.5`,
  uploadPreview: `flex items-center gap-[15px] p-3 bg-[#f4f8fe] bg-none rounded-[8px] [&_img]:w-[110px]
[&_img]:h-[75px] [&_img]:object-cover [&_img]:rounded-[6px] [&_.text-link]:text-[12px]`,
};

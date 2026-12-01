"use client";

import { useState } from "react";
import { api } from "../lib";
import useWebsite from "../hooks/useWebsite";
import Icon from "./Icon";

export default function AccountProfile({ user }) {
  const { profileUpdated } = useWebsite();
  const [photoUrl, setPhotoUrl] = useState(user.publicProfile?.photoUrl || "");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Choose a profile photo up to 5 MB.");
      return;
    }
    setUploading(true);
    setError("");
    setSaved(false);
    try {
      const result = await api("/uploads", {
        method: "POST",
        body: file,
        headers: { "Content-Type": "application/octet-stream" },
      });
      setPhotoUrl(result.url);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setUploading(false);
    }
  }
  async function save(event) {
    event.preventDefault();
    if (uploading || busy) return;
    const { name, ...profile } = Object.fromEntries(
      new FormData(event.currentTarget),
    );
    setBusy(true);
    setError("");
    setSaved(false);
    try {
      const result = await api("/account/profile", {
        method: "PUT",
        body: JSON.stringify({ name, publicProfile: { ...profile, photoUrl } }),
      });
      profileUpdated(result.user);
      setSaved(true);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      id="public-profile"
      className="my-6 scroll-mt-24 rounded-2xl border border-line bg-white p-5 sm:p-7"
      aria-labelledby="public-profile-heading"
    >
      <h2 id="public-profile-heading" className="text-xl font-bold text-navy">
        Your public advertiser profile
      </h2>
      <p className="mt-2 text-sm leading-7 text-slate-600">
        Your name and these details appear below your property listings. Add
        only contact details and an address you want visitors to see. Your login
        email stays private unless you add it as a listing contact.
      </p>
      <form
        onSubmit={save}
        className="mt-5 grid gap-4 sm:grid-cols-2 [&_label]:grid [&_label]:gap-2 [&_label]:text-sm [&_label]:font-semibold [&_input]:w-full [&_input]:min-w-0 [&_input]:rounded-lg [&_input]:border [&_input]:border-line [&_input]:p-3 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-line [&_textarea]:p-3"
      >
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-sky-50 text-sky-600">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt="Your public profile"
                className="size-full object-cover"
              />
            ) : (
              <Icon name="user" size={42} />
            )}
          </div>
          <label className="flex-1">
            Profile photo
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={upload}
              disabled={busy || uploading}
            />
            <span className="text-xs font-normal text-slate-500">
              {uploading
                ? "Uploading photo…"
                : "JPEG, PNG or WebP, up to 5 MB. Save profile to publish."}
            </span>
          </label>
          {photoUrl && (
            <button
              type="button"
              onClick={() => setPhotoUrl("")}
              disabled={busy || uploading}
              className="cursor-pointer text-sm font-semibold text-brand"
            >
              Remove photo
            </button>
          )}
        </div>
        <label>
          Public name
          <input
            name="name"
            defaultValue={user.name}
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
          />
        </label>
        <label>
          Company / agency
          <input
            name="companyName"
            defaultValue={user.publicProfile?.companyName || ""}
            maxLength={120}
          />
        </label>
        <label>
          Public phone number
          <input
            name="phone"
            type="tel"
            defaultValue={user.publicProfile?.phone || ""}
            maxLength={30}
            autoComplete="tel"
          />
        </label>
        <label>
          RERA number (optional)
          <input
            name="reraNumber"
            defaultValue={user.publicProfile?.reraNumber || ""}
            maxLength={100}
          />
          <span className="text-xs font-normal text-slate-500">
            Shown as supplied by you; this does not create a verified badge.
          </span>
        </label>
        <label className="sm:col-span-2">
          Public address / service area
          <input
            name="address"
            defaultValue={user.publicProfile?.address || ""}
            maxLength={250}
          />
        </label>
        <label className="sm:col-span-2">
          About you or your business
          <textarea
            name="about"
            defaultValue={user.publicProfile?.about || ""}
            maxLength={2000}
            rows={3}
          />
        </label>
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700 sm:col-span-2"
          >
            {error}
          </p>
        )}
        {saved && (
          <p role="status" className="text-sm text-teal-700 sm:col-span-2">
            Public profile saved. Your listings will show the updated details.
          </p>
        )}
        <button
          disabled={busy || uploading}
          className="min-h-11 cursor-pointer rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white disabled:opacity-60 sm:justify-self-start"
        >
          {busy ? "Saving…" : "Save public profile"}
        </button>
      </form>
    </section>
  );
}

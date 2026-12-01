"use client";

import { api } from "../lib";
import { useState } from "react";
import Icon from "./Icon";
import { uiClasses } from "../tailwindClasses";

export default function PropertyEnquiryForm({
  property,
  planName,
  initialKind = "enquiry",
  user,
  onSuccess,
  embedded = false,
}) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [kind, setKind] = useState(initialKind);
  const [{ today, lastDay }] = useState(() => {
    const now = new Date();
    const format = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return {
      today: format.format(now),
      lastDay: format.format(new Date(now.getTime() + 30 * 86400000)),
    };
  });
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/enquiries", {
        method: "POST",
        body: JSON.stringify({
          ...Object.fromEntries(new FormData(e.currentTarget)),
          propertyId: property.id,
          kind,
        }),
      });
      onSuccess();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={submit}
      className={
        embedded
          ? `grid gap-4 sm:grid-cols-2 [&_label]:flex [&_label]:flex-col [&_label]:gap-2 [&_label]:text-sm [&_label]:font-semibold [&_input]:min-w-0 [&_input]:rounded-lg [&_input]:border [&_input]:border-slate-200 [&_input]:bg-white [&_input]:p-3 [&_textarea]:rounded-lg [&_textarea]:border [&_textarea]:border-slate-200 [&_textarea]:bg-white [&_textarea]:p-3 [&_select]:rounded-lg [&_select]:border [&_select]:border-slate-200 [&_select]:bg-white [&_select]:p-3 [&_p]:sm:col-span-2 [&_fieldset]:sm:col-span-2 [&_.checkbox-label]:flex-row [&_.checkbox-label]:sm:col-span-2`
          : `stack-form ${uiClasses.formStack}`
      }
    >
      <p className="m-0 leading-[1.7] muted text-muted text-[13px]">
        Interested in {property.title}? Send your details to the property
        advertiser.
      </p>
      <label>
        Your name
        <input
          name="name"
          required
          minLength={2}
          maxLength={80}
          defaultValue={user?.name}
          className={uiClasses.inputReset}
        />
      </label>
      <label>
        How can the owner help?
        <select value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="enquiry">Get property details</option>
          <option value="visit">Request a site visit</option>
        </select>
      </label>
      {kind === "visit" && (
        <fieldset className="grid gap-3 rounded-xl border border-line bg-slate-50 p-4 sm:grid-cols-2">
          <legend className="px-1 text-sm font-bold text-navy">
            Preferred visit · India time (IST)
          </legend>
          <label>
            Visit date
            <input
              type="date"
              name="visitDate"
              min={today}
              max={lastDay}
              required
            />
          </label>
          <label>
            Time slot
            <select name="visitSlot" required>
              <option value="">Choose a time</option>
              {[
                "Morning (9am–12pm)",
                "Afternoon (12pm–4pm)",
                "Evening (4pm–7pm)",
              ].map((slot) => (
                <option key={slot}>{slot}</option>
              ))}
            </select>
          </label>
          <p className="text-sm text-slate-600 sm:col-span-2">
            The owner will confirm your visit in your account. A request does
            not reserve the property.
          </p>
        </fieldset>
      )}
      <label>
        Email
        <input
          type="email"
          name="email"
          required
          defaultValue={user?.email}
          className={uiClasses.inputReset}
        />
      </label>
      <label>
        Mobile number
        <input
          type="tel"
          name="phone"
          defaultValue={user?.publicProfile?.phone || ""}
          required
          pattern="[6-9][0-9]{9}"
          maxLength={10}
          placeholder="10-digit Indian mobile number"
          className={uiClasses.inputReset}
        />
      </label>
      <label className={embedded ? "sm:col-span-2" : undefined}>
        Message
        <textarea
          name="message"
          required
          maxLength={1000}
          rows="3"
          defaultValue={
            planName
              ? `Hi, I am interested in the ${planName} floor plan. Please share more details and a suitable time for a visit.`
              : "Hi, I am interested in this property. Please share more details and a suitable time for a visit."
          }
          className="[-webkit-tap-highlight-color:transparent] focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
        />
      </label>
      <label className="checkbox-label [&_input]:mt-[3px] [&_input]:accent-brand">
        <input type="checkbox" required className={uiClasses.inputReset} />I
        consent to sharing these details with the property owner.
      </label>
      {error && (
        <p
          className="m-0 leading-[1.7] form-error text-[#bd3641] bg-[#fff1f2] bg-none border border-solid border-[#ffdfe2] py-2.5 px-3 rounded-[6px] text-[12px]"
          role="alert"
        >
          {error}
        </p>
      )}
      <button className={`button ${uiClasses.primaryButton}`} disabled={busy}>
        <Icon name="mail" size={18} />
        {busy
          ? "Sending…"
          : kind === "visit"
            ? "Request site visit"
            : "Send enquiry"}
      </button>
    </form>
  );
}

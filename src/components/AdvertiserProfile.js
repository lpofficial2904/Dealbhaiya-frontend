"use client";

import { useState } from "react";
import useWebsite from "../hooks/useWebsite";
import Icon from "./Icon";
import SiteLink from "./SiteLink";
import PropertyEnquiryForm from "./PropertyEnquiryForm";

export default function AdvertiserProfile({ property }) {
  const { user, enquireProperty, notify } = useWebsite();
  const [showPhone, setShowPhone] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [photoFailed, setPhotoFailed] = useState("");
  const [sent, setSent] = useState(false);
  if (property.sample) return null;
  const profile = property.advertiser || {
    ...property.listedBy,
    id: property.ownerId,
    propertyCount: 0,
    localities: [],
  };
  const role = profile.role || "Owner";
  const localities = profile.localities || [];
  const own = user?.id === property.ownerId;
  return (
    <section
      id="advertiser-profile"
      aria-labelledby="advertiser-heading"
      className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-[#f4f7fb] sm:mt-12"
    >
      <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
        <div className="min-w-0">
          <p
            className="mb-5 text-lg font-bold text-navy"
            id="advertiser-heading"
          >
            {role} details
          </p>
          <div className="flex items-start gap-5">
            <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-sky-100 bg-white text-sky-600 sm:size-28">
              {profile.photoUrl && photoFailed !== profile.photoUrl ? (
                <img
                  src={profile.photoUrl}
                  alt={`${profile.name} profile`}
                  className="size-full object-cover"
                  loading="lazy"
                  onError={() => setPhotoFailed(profile.photoUrl)}
                />
              ) : (
                <Icon name="user" size={64} />
              )}
            </div>
            <div className="min-w-0 pt-1">
              <h2 className="text-xl font-bold break-words text-brand">
                {profile.name || "Property advertiser"}
              </h2>
              {profile.companyName && (
                <p className="mt-1 break-words text-sm text-slate-600">
                  {profile.companyName}
                </p>
              )}
              <span className="mt-2 inline-block rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-800">
                {role}
              </span>
              <div className="mt-4">
                {profile.phone ? (
                  showPhone ? (
                    <a
                      href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`}
                      className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 font-semibold text-white"
                    >
                      <Icon name="phone" size={17} />
                      {profile.phone}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowPhone(true)}
                      className="min-h-11 cursor-pointer rounded-lg bg-teal-600 px-4 py-2 text-sm font-bold text-white hover:bg-teal-700"
                    >
                      View phone number
                    </button>
                  )
                ) : (
                  <p className="text-sm text-slate-500">
                    Send an enquiry to connect.
                  </p>
                )}
              </div>
            </div>
          </div>
          {profile.reraNumber && (
            <p className="mt-4 text-sm text-teal-800">
              <span className="inline-block rounded border border-teal-300 bg-white px-2 py-1">
                RERA number: {profile.reraNumber}
              </span>
              <span className="mt-1 block text-xs text-slate-500">
                Provided by advertiser; registration has not been verified.
              </span>
            </p>
          )}
          <SiteLink
            href={`/properties?advertiser=${encodeURIComponent(profile.id || property.ownerId)}`}
            className="mt-5 inline-flex min-h-10 items-center gap-2 text-base font-semibold text-brand hover:underline"
          >
            Properties listed: <strong>{profile.propertyCount ?? 0}</strong>
          </SiteLink>
          <p className="mb-4 text-xs text-slate-500">
            Currently available public listings
          </p>
          {localities.length > 0 && (
            <p className="text-sm leading-7 text-slate-600">
              <strong className="text-slate-700">Localities: </strong>
              {(showAll ? localities : localities.slice(0, 4)).join(" · ")}
              {localities.length > 4 && (
                <button
                  type="button"
                  className="ml-2 cursor-pointer font-semibold text-brand"
                  onClick={() => setShowAll(!showAll)}
                >
                  {showAll ? "Show less" : "More"}
                </button>
              )}
            </p>
          )}
          {profile.about && (
            <div className="mt-4">
              <h3 className="text-sm font-bold text-slate-700">
                About {profile.companyName || profile.name}
              </h3>
              <p className="mt-1 text-sm leading-7 whitespace-pre-line text-slate-600">
                {profile.about}
              </p>
            </div>
          )}
          <p className="mt-4 text-sm leading-7 text-slate-600">
            <strong className="text-slate-700">Address: </strong>
            {profile.address || property.city}
          </p>
          {own && (
            <SiteLink
              href="/account#public-profile"
              className="mt-4 inline-block text-sm font-semibold text-brand hover:underline"
            >
              Edit your public profile
            </SiteLink>
          )}
        </div>
        <div className="min-w-0 border-t border-slate-200 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <h3 className="mb-4 text-lg font-bold text-navy">
            Send enquiry to {role}
          </h3>
          {own ? (
            <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-600">
              This is your listing. You can view received enquiries in your
              account.
            </p>
          ) : sent ? (
            <div
              role="status"
              className="rounded-xl border border-teal-200 bg-teal-50 p-5 text-sm leading-7 text-teal-900"
            >
              Your enquiry has been sent. You can track it in{" "}
              <SiteLink href="/account" className="font-bold underline">
                your account
              </SiteLink>
              .
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-3 block cursor-pointer font-semibold underline"
              >
                Send another enquiry
              </button>
            </div>
          ) : user ? (
            <PropertyEnquiryForm
              key={`${property.id}-${user.id}`}
              property={property}
              user={user}
              embedded
              onSuccess={() => {
                setSent(true);
                notify("Enquiry sent to the property advertiser.");
              }}
            />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <p className="mb-4 text-sm leading-7 text-slate-600">
                Sign up or log in to send your details and message to this
                advertiser.
              </p>
              <button
                type="button"
                onClick={() => enquireProperty(property)}
                className="min-h-11 cursor-pointer rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white"
              >
                Log in to send enquiry
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

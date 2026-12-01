"use client";

import useWebsite from "../hooks/useWebsite";
import { useEffect, useState } from "react";
import { api, money, navigate } from "../lib";
import Icon from "./Icon";
import AccountProfile from "./AccountProfile";
import { uiClasses } from "../tailwindClasses";
import { accountTypes } from "../accountTypes";
import PropertyOffers from "./PropertyOffers";
import ListingReadiness from "./ListingReadiness";
import { mergeViewedHistory } from "../viewHistory";
import {
  SavedSearchDashboard,
  EnquiryStatus,
  RecentAccountActivity,
} from "./BuyerDashboard";

export default function AccountDashboard() {
  const {
    user,
    openAuth: onAuth,
    postProperty: onPost,
    editProperty: onEdit,
    refresh,
    revision,
    notify,
    properties,
    viewedHistory,
  } = useWebsite();
  const [accountData, setData] = useState(null),
    [error, setError] = useState(""),
    [removing, setRemoving] = useState(null);
  const data = accountData?.accountId === user?.id ? accountData : null;
  useEffect(() => {
    if (user) {
      let active = true;
      api("/account")
        .then((result) => {
          if (active) setData({ ...result, accountId: user.id });
        })
        .catch((err) => {
          if (active) setError(err.message);
        });
      return () => {
        active = false;
      };
    }
  }, [user, revision]);
  async function remove(id) {
    try {
      await api(`/properties/${id}`, { method: "DELETE" });
      setData((d) => ({
        ...d,
        properties: d.properties.filter((p) => p.id !== id),
      }));
      setRemoving(null);
      notify("Property removed.");
      refresh();
    } catch (err) {
      setError(err.message);
    }
  }
  async function availability(property, value) {
    setError("");
    try {
      const result = await api(`/properties/${property.id}/availability`, {
        method: "PATCH",
        body: JSON.stringify({ availability: value }),
      });
      setData((d) => ({
        ...d,
        properties: d.properties.map((p) =>
          p.id === property.id ? result.property : p,
        ),
      }));
      notify(
        value === "available"
          ? "Listing availability updated. Publication review still applies."
          : "Listing removed from public results.",
      );
      refresh();
    } catch (e) {
      setError(e.message);
    }
  }
  function updateEnquiry(entry) {
    setData((d) => ({
      ...d,
      received: d.received.map((e) => (e.id === entry.id ? entry : e)),
      sent: d.sent.map((e) => (e.id === entry.id ? entry : e)),
    }));
  }
  if (!user)
    return (
      <div className={`page-container empty-state ${uiClasses.emptyState}`}>
        <Icon name="user" size={42} />
        <h1 className="m-0 font-display tracking-[-0.045em] font-extrabold">
          Your property dashboard
        </h1>
        <p className="m-0 leading-[1.7]">
          Login to manage your listings and enquiries.
        </p>
        <button
          className={`button ${uiClasses.primaryButton}`}
          onClick={onAuth}
        >
          Login / Create account
        </button>
      </div>
    );
  return (
    <div
      className={`page-container account-page section ${accountDashboardClasses.pageContainer}`}
    >
      <div className={`section-top ${uiClasses.sectionHeading}`}>
        <div>
          <span className="eyebrow block text-[11px] tracking-[0.16em] font-extrabold text-brand mb-3 max-[721px]:text-[9px] max-[721px]:tracking-[0.12em] max-[721px]:mb-2">
            {accountTypes[user.accountType] || "Your account"}
          </span>
          <h1 className="m-0 font-display tracking-[-0.045em] font-extrabold">
            Welcome, {user.name.split(" ")[0]}.
          </h1>
          <p className="m-0 leading-[1.7]">
            Manage your properties and connect with interested buyers and
            tenants.
          </p>
        </div>
        <button
          className={`button ${uiClasses.primaryButton}`}
          onClick={onPost}
        >
          Post a property
        </button>
      </div>
      {error && (
        <p
          className="m-0 leading-[1.7] form-error text-[#bd3641] bg-[#fff1f2] bg-none border border-solid border-[#ffdfe2] py-2.5 px-3 rounded-[6px] text-[12px]"
          role="alert"
        >
          {error}
        </p>
      )}
      <AccountProfile key={user.id} user={user} />
      {!data ? (
        <p className="m-0 leading-[1.7]">Loading your dashboard…</p>
      ) : (
        <>
          <div
            className={`dashboard-stats ${accountDashboardClasses.dashboardStats}`}
          >
            <div>
              <strong>{data.properties.length}</strong>
              <span>Your listings</span>
            </div>
            <div>
              <strong>{data.received.length}</strong>
              <span>Received enquiries</span>
            </div>
            <div>
              <strong>{data.sent.length}</strong>
              <span>Sent enquiries</span>
            </div>
          </div>
          <RecentAccountActivity
            searches={data.recentSearches || []}
            views={mergeViewedHistory(
              data.recentViews || [],
              viewedHistory,
              properties,
            )}
          />
          <h2 className="m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-brand">
            Your properties
          </h2>
          {!data.properties.length && (
            <p className="m-0 leading-[1.7] dashboard-empty p-[25px] bg-[#f8faff] bg-none rounded-[10px] text-[#7e8fa6] text-[13px]">
              Your first listing is a few details away. Post your property for
              free.
            </p>
          )}
          {data.properties.map((p) => (
            <article
              className={`account-listing ${accountDashboardClasses.listing}`}
              key={p.id}
            >
              <img src={p.image} alt={p.title} className="max-w-full block" />
              <div>
                <h3 className="m-0 font-display tracking-[-0.045em] font-[750]">
                  {!p.publicationStatus ||
                  p.publicationStatus === "published" ? (
                    <a
                      href={`/property/${p.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/property/${p.id}`);
                      }}
                      className="[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
                    >
                      {p.title}
                    </a>
                  ) : (
                    p.title
                  )}
                </h3>
                <p className="m-0 leading-[1.7]">
                  {p.locality} · {money(p.price, p.purpose === "rent")}
                  {p.purpose === "rent" ? "/month" : ""}
                </p>
                {p.publicationStatus === "draft" && (
                  <span className="text-xs font-semibold text-amber-800">
                    Pending review
                  </span>
                )}
                {p.publicationStatus === "archived" && (
                  <span className="text-xs font-semibold text-slate-600">
                    Archived
                  </span>
                )}
              </div>
              <div className="account-actions flex gap-4.5 ml-auto items-center max-[721px]:ml-0 max-[721px]:w-full max-[721px]:justify-end max-[721px]:flex-wrap">
                <label className="grid gap-1 text-xs text-slate-600">
                  Listing availability
                  <select
                    aria-label={`Availability of ${p.title}`}
                    value={p.availability || "available"}
                    onChange={(event) => availability(p, event.target.value)}
                    className="min-h-10 rounded-lg border border-line bg-white px-2 text-sm text-navy"
                  >
                    <option value="available">Available</option>
                    <option value="paused">Paused</option>
                    <option value={p.purpose === "rent" ? "rented" : "sold"}>
                      {p.purpose === "rent" ? "Rented" : "Sold"}
                    </option>
                  </select>
                </label>
                <button
                  className={`button button-outline button-small ${uiClasses.outlineButtonSmall}`}
                  onClick={() => onEdit(p)}
                >
                  Edit
                </button>
                {removing === p.id ? (
                  <>
                    <button
                      className={`delete-button ${accountDashboardClasses.deleteButton}`}
                      onClick={() => remove(p.id)}
                    >
                      Confirm delete
                    </button>
                    <button
                      className={uiClasses.textButton}
                      onClick={() => setRemoving(null)}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    className={`delete-button ${accountDashboardClasses.deleteButton}`}
                    onClick={() => setRemoving(p.id)}
                  >
                    Delete
                  </button>
                )}
              </div>
            </article>
          ))}
          <h2 className="m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-brand">
            Received enquiries
          </h2>
          {!data.received.length && (
            <p className="m-0 leading-[1.7] dashboard-empty p-[25px] bg-[#f8faff] bg-none rounded-[10px] text-[#7e8fa6] text-[13px]">
              New enquiries from your listings will appear here.
            </p>
          )}
          {data.received.map((e) => (
            <article
              className={`enquiry-card ${accountDashboardClasses.enquiryCard}`}
              key={e.id}
            >
              <span className="eyebrow block text-[11px] tracking-[0.16em] font-extrabold text-brand mb-3 max-[721px]:text-[9px] max-[721px]:tracking-[0.12em] max-[721px]:mb-2">
                {e.propertyTitle}
              </span>
              <h3 className="m-0 font-display tracking-[-0.045em] font-[750]">
                {e.name}
              </h3>
              <p className="m-0 leading-[1.7]">{e.message}</p>
              <EnquiryStatus enquiry={e} owner onUpdate={updateEnquiry} />
              <div>
                <a
                  href={`mailto:${e.email}`}
                  className="[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
                >
                  <Icon name="mail" size={16} />
                  {e.email}
                </a>
                <a
                  href={`tel:${e.phone}`}
                  className="[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] text-inherit no-underline focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px]"
                >
                  <Icon name="phone" size={16} />
                  {e.phone}
                </a>
                <span>{new Date(e.createdAt).toLocaleDateString("en-IN")}</span>
              </div>
            </article>
          ))}
          <h2 className="m-0 font-display tracking-[-0.045em] text-[30px] leading-[1.3] font-extrabold max-[721px]:text-[25px] [&_span]:text-brand">
            Your sent enquiries
          </h2>
          {!data.sent.length && (
            <p className="m-0 leading-[1.7] dashboard-empty p-[25px] bg-[#f8faff] bg-none rounded-[10px] text-[#7e8fa6] text-[13px]">
              Your property enquiries will appear here.
            </p>
          )}
          {data.sent.map((e) => (
            <article
              className={`enquiry-card ${accountDashboardClasses.enquiryCard}`}
              key={e.id}
            >
              <h3 className="m-0 font-display tracking-[-0.045em] font-[750]">
                {e.propertyTitle}
              </h3>
              <p className="m-0 leading-[1.7]">{e.message}</p>
              <EnquiryStatus enquiry={e} onUpdate={updateEnquiry} />
              <small>
                Sent on {new Date(e.createdAt).toLocaleDateString("en-IN")}
              </small>
            </article>
          ))}
          <SavedSearchDashboard />
          <PropertyOffers />
          <ListingReadiness properties={data.properties} onEdit={onEdit} />
        </>
      )}
    </div>
  );
}

// Tailwind utilities used by this component.
const accountDashboardClasses = {
  pageContainer: `w-[min(1320px,_calc(100%_-_96px))] mx-auto max-[721px]:w-[calc(100%_-_36px)]
min-[721px]:max-[1201px]:w-[calc(100%_-_64px)] [&_h1]:text-[36px] max-[721px]:[&_h1]:text-[29px]
[&_h2]:text-[23px] [&_h2]:mt-[35px] [&_h2]:mx-0 [&_h2]:mb-5 max-[721px]:[&_.section-top]:flex-col
py-[68px] max-[721px]:py-10`,
  dashboardStats: `grid [grid-template-columns:repeat(3,_1fr)] gap-5 mb-[45px] max-[360px]:gap-1.5
min-[360px]:max-[721px]:gap-2.5 max-[721px]:mb-[30px] [&_>_div]:bg-[#f2f7ff] [&_>_div]:bg-none
[&_>_div]:border [&_>_div]:border-solid [&_>_div]:border-[#e2ecfa] [&_>_div]:rounded-[10px]
[&_>_div]:p-[25px] [&_>_div]:flex [&_>_div]:flex-col [&_>_div]:gap-2.5 max-[360px]:[&_>_div]:py-3.5
min-[360px]:max-[721px]:[&_>_div]:py-4 max-[360px]:[&_>_div]:px-[9px]
min-[360px]:max-[721px]:[&_>_div]:px-3 max-[721px]:[&_>_div]:gap-1.5 [&_strong]:text-[32px]
[&_strong]:text-[#1463c6] max-[721px]:[&_strong]:text-[26px] [&_span]:text-[13px]
[&_span]:text-[#64809f] max-[721px]:[&_span]:text-[10px]`,
  listing: `border border-solid border-line rounded-[10px] p-3.5 flex items-center gap-5 mb-3.5 max-[721px]:gap-3
max-[721px]:flex-wrap [&_>_img]:w-[100px] [&_>_img]:h-[75px] [&_>_img]:object-cover
[&_>_img]:rounded-[7px] max-[721px]:[&_>_img]:w-[75px] max-[721px]:[&_>_img]:h-[65px]
[&_h3]:text-[16px] max-[721px]:[&_h3]:text-[13px] max-[721px]:[&_h3]:[overflow-wrap:anywhere]
[&_p]:text-[12px] [&_p]:text-[#8292a5] [&_p]:mt-2 max-[721px]:[&_p]:text-[10px]
max-[721px]:[&_>_div]:min-w-0`,
  deleteButton: `[-webkit-tap-highlight-color:transparent] [touch-action:manipulation] cursor-pointer border-0
bg-transparent bg-none disabled:opacity-[0.65] disabled:cursor-wait
focus-visible:[outline:3px_solid_#51a6ff] focus-visible:[outline-offset:4px] text-[12px]
text-[#be4852]`,
  enquiryCard: `border border-solid border-line p-[23px] rounded-[10px] mb-4 max-[721px]:p-[19px] [&_h3]:text-[17px]
[&_p]:text-[#6e819a] [&_p]:text-[13px] [&_p]:my-3 [&_p]:mx-0 max-[721px]:[&_p]:text-[12px]
[&_>_div]:flex [&_>_div]:gap-[25px] [&_>_div]:flex-wrap [&_>_div]:text-[11px]
[&_>_div]:text-[#7290b2] max-[721px]:[&_>_div]:gap-3 [&_a]:flex [&_a]:gap-[7px] [&_a]:items-center
max-[721px]:[&_a]:[overflow-wrap:anywhere] max-[721px]:[&_a]:min-w-0 [&_small]:text-[11px]
[&_small]:text-[#8496ac]`,
};

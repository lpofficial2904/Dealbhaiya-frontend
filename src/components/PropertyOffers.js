"use client";

import { useEffect, useState } from "react";
import useWebsite from "../hooks/useWebsite";
import { api, money, navigate } from "../lib";
import { uiClasses } from "../tailwindClasses";
import SiteLink from "./SiteLink";

export function PropertyOfferForm({ property }) {
  const { closeModal, notify, refresh } = useWebsite();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api("/offers", {
        method: "POST",
        body: JSON.stringify({
          ...Object.fromEntries(new FormData(event.currentTarget)),
          propertyId: property.id,
        }),
      });
      closeModal();
      refresh();
      notify("Your proposal was sent to the listing owner.");
      navigate("/account#offers");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="rounded-xl bg-slate-50 p-4">
        <h3 className="font-bold text-navy">{property.title}</h3>
        <p className="mt-1 text-sm text-slate-600">
          Asking {property.purpose === "rent" ? "monthly rent" : "price"}:{" "}
          {money(property.price, property.purpose === "rent")}
        </p>
      </div>
      <label className="grid gap-2 text-sm font-semibold text-navy">
        Your {property.purpose === "rent" ? "monthly rent" : "purchase price"}{" "}
        proposal (₹)
        <input
          name="amount"
          type="number"
          min="1"
          max="100000000000"
          step="1"
          required
          defaultValue={property.price}
          className="min-h-12 rounded-lg border border-line px-3 text-base"
        />
      </label>
      <label className="grid gap-2 text-sm font-semibold text-navy">
        Message to the owner
        <textarea
          name="message"
          required
          minLength={5}
          maxLength={1000}
          rows={4}
          placeholder="Introduce your proposal and any terms you would like to discuss."
          className="rounded-lg border border-line p-3 text-base font-normal"
        />
      </label>
      <p className="text-sm leading-relaxed text-slate-600">
        Proposals expire after 7 days. You can review counter-offers in My
        account. This expresses interest only; it does not create a sale,
        tenancy, reservation or payment.
      </p>
      <label className="flex items-start gap-2 text-sm text-slate-600">
        <input type="checkbox" required className="mt-1" />I understand this is
        a non-binding proposal shared with the listing owner.
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <button disabled={busy} className={uiClasses.primaryButton}>
        {busy ? "Sending..." : "Send proposal"}
      </button>
    </form>
  );
}

export default function PropertyOffers() {
  const { user, revision } = useWebsite();
  const [offers, setOffers] = useState(null),
    [error, setError] = useState(""),
    [reload, setReload] = useState(0);
  useEffect(() => {
    if (!user) return;
    let active = true;
    api("/account/offers")
      .then((data) => {
        if (active) {
          setOffers(data.offers);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [user, revision, reload]);
  return (
    <section id="offers" className="mt-10 scroll-mt-28">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-navy">
            Your negotiation room
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Private buyer-owner proposals, counter-offers and decision history.
          </p>
        </div>
        <button
          onClick={() => setReload((v) => v + 1)}
          className={uiClasses.outlineButtonSmall}
        >
          Refresh proposals
        </button>
      </div>
      {error && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {error}
        </p>
      )}
      {!offers ? (
        <p className="text-sm text-slate-500">Loading proposals...</p>
      ) : !offers.length ? (
        <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
          No proposals yet. Open an active property and choose Make a proposal.
        </p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {offers.map((offer) => (
            <Negotiation
              key={`${offer.id}-${offer.revision}-${offer.status}`}
              offer={offer}
              userId={user.id}
              onUpdate={(entry) =>
                setOffers((rows) =>
                  rows.map((o) =>
                    o.id === entry.id
                      ? { ...entry, propertyAvailable: o.propertyAvailable }
                      : o,
                  ),
                )
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}

function Negotiation({ offer, userId, onUpdate }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [counter, setCounter] = useState(false);
  const owner = offer.ownerId === userId,
    isNext = offer.proposedBy !== userId;
  const [expired, setExpired] = useState(
    () => Date.parse(offer.expiresAt) <= Date.now(),
  );
  useEffect(() => {
    if (expired) return;
    const delay = Math.max(0, Date.parse(offer.expiresAt) - Date.now());
    const timer = setTimeout(
      () => setExpired(true),
      Math.min(delay, 2147483647),
    );
    return () => clearTimeout(timer);
  }, [offer.expiresAt, expired]);
  const active = offer.status === "open" && !expired;
  const status = offer.status === "open" && expired ? "expired" : offer.status;
  async function action(type, fields = {}) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await api(`/offers/${offer.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          action: type,
          revision: offer.revision,
          ...fields,
        }),
      });
      onUpdate(result.offer);
      setCounter(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="min-w-0 rounded-2xl border border-line bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold tracking-wide text-brand uppercase">
            {owner ? "Received proposal" : "Your proposal"} ·{" "}
            {offer.purpose === "rent" ? "Rent" : "Buy"}
          </p>
          <SiteLink
            href={`/property/${offer.propertyId}`}
            className="mt-2 block font-bold text-navy hover:underline"
          >
            {offer.propertyTitle}
          </SiteLink>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-navy capitalize">
          {status === "accepted" ? "Agreed in principle" : status}
        </span>
      </div>
      <p className="mt-4 text-2xl font-extrabold text-navy">
        {money(offer.amount, offer.purpose === "rent")}
        {offer.purpose === "rent" && (
          <span className="text-sm font-normal"> / month</span>
        )}
      </p>
      <p className="mt-1 text-sm text-slate-500">
        Latest proposal by{" "}
        {offer.proposedBy === userId
          ? "you"
          : owner
            ? "the buyer"
            : "the owner"}
        . Expires {new Date(offer.expiresAt).toLocaleDateString("en-IN")}.
      </p>
      {!offer.propertyAvailable && (
        <p className="mt-3 text-sm text-amber-800">
          The listing is unavailable or its asking price or purpose changed.
          Review the current listing and send a fresh proposal after withdrawing
          this one.
        </p>
      )}
      <details className="mt-4 rounded-lg bg-slate-50 p-3">
        <summary className="cursor-pointer text-sm font-bold text-navy">
          Conversation history ({offer.history.length})
        </summary>
        <ol className="mt-3 space-y-3">
          {offer.history.map((h, i) => (
            <li
              key={`${h.at}-${i}`}
              className="border-l-2 border-blue-200 pl-3 text-sm"
            >
              <p className="font-semibold text-navy capitalize">
                {h.actor} · {h.action} ·{" "}
                {money(h.amount, offer.purpose === "rent")}
              </p>
              {h.message && (
                <p className="mt-1 leading-relaxed whitespace-pre-wrap text-slate-600 [overflow-wrap:anywhere]">
                  {h.message}
                </p>
              )}
              <p className="mt-1 text-xs text-slate-500">
                {new Date(h.at).toLocaleString("en-IN")}
              </p>
            </li>
          ))}
        </ol>
      </details>
      {active && (
        <div className="mt-4 flex flex-wrap gap-2">
          {isNext && offer.propertyAvailable && (
            <>
              <button
                disabled={busy}
                onClick={() => action("accept")}
                className={uiClasses.primaryButton}
              >
                Agree in principle
              </button>
              <button
                disabled={busy}
                onClick={() => setCounter(!counter)}
                className={uiClasses.outlineButtonSmall}
              >
                Counter-offer
              </button>
            </>
          )}
          {owner ? (
            <button
              disabled={busy}
              onClick={() => action("decline")}
              className={uiClasses.outlineButtonSmall}
            >
              Decline
            </button>
          ) : (
            <button
              disabled={busy}
              onClick={() => action("withdraw")}
              className={uiClasses.outlineButtonSmall}
            >
              Withdraw
            </button>
          )}
        </div>
      )}
      {active && isNext && counter && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            action(
              "counter",
              Object.fromEntries(new FormData(event.currentTarget)),
            );
          }}
          className="mt-4 grid gap-3"
        >
          <label className="grid gap-2 text-sm font-semibold text-navy">
            Counter amount (₹{offer.purpose === "rent" ? " / month" : ""})
            <input
              type="number"
              name="amount"
              min="1"
              max="100000000000"
              step="1"
              required
              defaultValue={offer.amount}
              className="min-h-11 rounded-lg border border-line px-3"
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-navy">
            Your message
            <textarea
              name="message"
              minLength={5}
              maxLength={1000}
              required
              rows={3}
              className="rounded-lg border border-line p-3"
            />
          </label>
          <button disabled={busy} className={uiClasses.primaryButton}>
            Send counter-offer
          </button>
        </form>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {error} Refresh proposals if this changed in another tab.
        </p>
      )}
      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        Non-binding discussion only. No payment or property reservation is made
        through this room.
      </p>
    </article>
  );
}

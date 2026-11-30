"use client";

import { startTransition, useEffect, useState } from "react";
import useWebsite from "../hooks/useWebsite";
import { api } from "../lib";
import { diligenceItems } from "../propertyIntelligence";
import { uiClasses } from "../tailwindClasses";

export default function PropertyDiligence({ property }) {
  const { user, openAuth, notify } = useWebsite();
  const [note, setNote] = useState(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [reload, setReload] = useState(0);
  useEffect(() => {
    startTransition(() => {
      setNote(null);
      setError("");
    });
    if (!user) return;
    let active = true;
    api(`/account/property-notes/${property.id}`)
      .then((data) => {
        if (active) setNote(data.note);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [property.id, user, reload]);
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const data = await api(`/account/property-notes/${property.id}`, {
        method: "PUT",
        body: JSON.stringify(note),
      });
      setNote(data.note);
      notify("Your private property checklist has been saved.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
      <h2 className="font-display text-2xl font-extrabold text-navy">
        Your private property notebook
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        Track your checks and questions before deciding. Visible only in your
        account; ticking an item records your own check, not a platform
        verification.
      </p>
      {!user ? (
        <button
          onClick={() => openAuth()}
          className={`${uiClasses.primaryButton} mt-4`}
        >
          Log in to start your checklist
        </button>
      ) : note ? (
        <form onSubmit={save} className="mt-5 grid gap-4">
          <p className="text-sm font-bold text-brand">
            {
              note.checked.filter((id) =>
                diligenceItems.some(([key]) => key === id),
              ).length
            }{" "}
            / {diligenceItems.length} checks complete
          </p>
          {diligenceItems.map(([id, label]) => (
            <label
              key={id}
              className="flex items-start gap-3 rounded-lg bg-slate-50 p-3 text-sm text-navy"
            >
              <input
                type="checkbox"
                disabled={busy}
                checked={note.checked.includes(id)}
                onChange={(e) =>
                  setNote((n) => ({
                    ...n,
                    checked: e.target.checked
                      ? [...n.checked, id]
                      : n.checked.filter((v) => v !== id),
                  }))
                }
                className="mt-0.5 size-4 shrink-0 accent-brand"
              />
              {label}
            </label>
          ))}
          <label className="grid gap-2 text-sm font-semibold text-navy">
            Private notes
            <textarea
              rows={4}
              maxLength={3000}
              disabled={busy}
              value={note.notes}
              onChange={(e) =>
                setNote((n) => ({ ...n, notes: e.target.value }))
              }
              placeholder="Questions for the owner, observations from your visit, costs to clarify..."
              className="rounded-lg border border-line p-3 text-base font-normal"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button disabled={busy} className={uiClasses.primaryButton}>
              {busy ? "Saving..." : "Save my checklist"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setReload((v) => v + 1)}
              className={uiClasses.outlineButtonSmall}
            >
              Reload saved notes
            </button>
          </div>
        </form>
      ) : (
        !error && (
          <p className="mt-4 text-sm text-slate-500">
            Loading your notebook...
          </p>
        )
      )}
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}{" "}
          <button
            type="button"
            onClick={() => setReload((v) => v + 1)}
            className="font-semibold underline"
          >
            Reload notes
          </button>
        </p>
      )}
    </section>
  );
}

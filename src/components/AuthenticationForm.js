"use client";

import { cn, api } from "../lib";
import { useState } from "react";
import { uiClasses } from "../tailwindClasses";
import { accountTypes } from "../accountTypes";

export default function AuthenticationForm({
  initialAccountType,
  initialMode = "login",
  onSuccess,
}) {
  const [accountType, setAccountType] = useState(initialAccountType);
  const [register, setRegister] = useState(initialMode === "register"),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    const form = e.currentTarget;
    try {
      const data = await api(`/auth/${register ? "register" : "login"}`, {
        method: "POST",
        body: JSON.stringify({
          ...Object.fromEntries(new FormData(form)),
          accountType,
        }),
      });
      if (register) {
        form.elements.password.value = "";
        setRegister(false);
        setMessage("Account created successfully. Log in to continue.");
      } else onSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <fieldset className="grid grid-cols-3 gap-2">
        <legend className="mb-2 text-sm font-semibold text-navy">
          Account type
        </legend>
        {Object.entries(accountTypes).map(([type, label]) => (
          <button
            key={type}
            type="button"
            aria-pressed={type === accountType}
            disabled={busy}
            onClick={() => {
              setAccountType(type);
              setError("");
              setMessage("");
            }}
            className={cn(
              "rounded-lg border border-line px-2 py-2.5 text-sm font-semibold text-navy hover:bg-blue-50 disabled:opacity-60",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
              type === accountType && "border-brand bg-blue-50 text-brand",
            )}
          >
            {label}
          </button>
        ))}
      </fieldset>
      {accountType && (
        <>
          <div className={`form-tabs ${uiClasses.formTabs}`}>
            <button
              disabled={busy}
              className={cn(uiClasses.buttonReset, register ? "active" : "")}
              onClick={() => {
                setRegister(true);
                setError("");
                setMessage("");
              }}
            >
              Sign up
            </button>
            <button
              disabled={busy}
              className={cn(uiClasses.buttonReset, !register ? "active" : "")}
              onClick={() => {
                setRegister(false);
                setError("");
                setMessage("");
              }}
            >
              Login
            </button>
          </div>
          <form
            key={accountType}
            onSubmit={submit}
            className={`stack-form ${uiClasses.formStack}`}
            aria-label={`${accountTypes[accountType]} ${register ? "registration" : "login"}`}
          >
            {register && (
              <label>
                Full name
                <input
                  name="name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder="Your name"
                  className={uiClasses.inputReset}
                />
              </label>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                className={uiClasses.inputReset}
              />
            </label>
            {register && (
              <label>
                Public phone number (optional)
                <input
                  name="publicPhone"
                  type="tel"
                  maxLength={30}
                  autoComplete="tel"
                  placeholder="Shown on your property listings"
                  className={uiClasses.inputReset}
                />
              </label>
            )}
            <label>
              Password
              <input
                name="password"
                type="password"
                required
                minLength={8}
                maxLength={128}
                autoComplete={register ? "new-password" : "current-password"}
                placeholder="At least 8 characters"
                className={uiClasses.inputReset}
              />
            </label>
            {register && (
              <label className="checkbox-label [&_input]:mt-[3px] [&_input]:accent-brand">
                <input
                  type="checkbox"
                  required
                  className={uiClasses.inputReset}
                />
                I agree to the terms of use and privacy policy.
              </label>
            )}
            {error && (
              <p
                className="m-0 leading-[1.7] form-error text-[#bd3641] bg-[#fff1f2] bg-none border border-solid border-[#ffdfe2] py-2.5 px-3 rounded-[6px] text-[12px]"
                role="alert"
              >
                {error}
              </p>
            )}
            {message && (
              <p
                role="status"
                className="rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800"
              >
                {message}
              </p>
            )}
            <button
              className={`button ${uiClasses.primaryButton}`}
              disabled={busy}
            >
              {busy
                ? "Please wait…"
                : register
                  ? `Create ${accountTypes[accountType]} account`
                  : `Log in as ${accountTypes[accountType]}`}
            </button>
          </form>
        </>
      )}
    </>
  );
}

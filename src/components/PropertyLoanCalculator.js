"use client";

import { useState } from "react";
import { calculateLoan, loanDefaults } from "../loanCalculator";
import Icon from "./Icon";
import base from "./LoanCalculatorShell.module.css";
import styles from "./PropertyLoanCalculator.module.css";

const rupees = (number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(number);

export default function PropertyLoanCalculator({ property }) {
  const [values, setValues] = useState(() => loanDefaults(property));
  let result, error;
  try {
    result = calculateLoan(values);
  } catch (err) {
    error = err.message;
  }
  const change = (key, value) =>
    setValues((current) => ({ ...current, [key]: value }));
  const principalShare = result?.total
    ? (result.principal / result.total) * 100
    : 100;
  const fields = [
    {
      key: "principal",
      label: "Loan amount",
      unit: "₹",
      min: 0,
      max: 1e11,
      sliderMax: Math.max(
        10000000,
        Number(property?.price) || 0,
        Number(values.principal) || 0,
      ),
      step: 10000,
    },
    {
      key: "rate",
      label: "Interest rate",
      unit: "% p.a.",
      min: 0,
      max: 40,
      sliderMax: 40,
      step: 0.1,
    },
    {
      key: "years",
      label: "Loan tenure",
      unit: "years",
      min: 1,
      max: 40,
      sliderMax: 40,
      step: 1,
    },
  ];
  return (
    <section
      id="loan-calculator"
      aria-labelledby="loan-calculator-title"
      className={base.calculator}
    >
      <span id="investment-calculator" className="scroll-mt-28" />
      <header className={base.header}>
        <div className={base.headerCopy}>
          <p className={base.kicker}>
            <span /> HOME FINANCE STUDIO
          </p>
          <h2
            id="loan-calculator-title"
            className="font-display font-extrabold"
          >
            Home loan EMI calculator
          </h2>
          <p>Plan a monthly payment that fits your next home.</p>
          <div className={base.actions}>
            <button
              type="button"
              onClick={() => setValues(loanDefaults(property))}
              className={base.primaryAction}
            >
              <Icon name="home" size={15} />
              Reset loan estimate
            </button>
          </div>
        </div>
        <div className={`${base.listingCard} ${styles.propertyCard}`}>
          <p>
            {property?.purpose === "buy"
              ? "LISTED PROPERTY PRICE"
              : "YOUR LOAN SCENARIO"}
          </p>
          <strong>
            {rupees(
              property?.purpose === "buy"
                ? Number(property.price) || 0
                : Number(values.principal) || 0,
            )}
          </strong>
          <span className={base.listingTitle}>
            {property?.title || "Your next home"}
          </span>
        </div>
      </header>
      <div className={styles.content}>
        <div className={styles.inputs}>
          <div className={styles.intro}>
            <h3>Build your loan plan</h3>
            <span>Adjust to calculate instantly</span>
          </div>
          {fields.map(({ key, label, unit, min, max, sliderMax, step }) => (
            <div key={key} className={styles.control}>
              <label htmlFor={`home-loan-${key}`}>{label}</label>
              <div className={styles.number}>
                <input
                  id={`home-loan-${key}`}
                  type="number"
                  min={min}
                  max={max}
                  step={key === "years" ? 1 : "any"}
                  value={values[key]}
                  onChange={(e) => change(key, e.target.value)}
                />
                <span>{unit}</span>
              </div>
              <input
                type="range"
                aria-label={`Adjust ${label.toLowerCase()}`}
                min={min}
                max={sliderMax}
                step={step}
                value={Math.max(
                  min,
                  Math.min(sliderMax, Number(values[key]) || 0),
                )}
                onChange={(e) => change(key, e.target.value)}
                className={styles.slider}
              />
              <div className={styles.rangeLabels}>
                <span>
                  {key === "principal"
                    ? rupees(min)
                    : `${min}${key === "rate" ? "%" : " yr"}`}
                </span>
                <span>
                  {key === "principal"
                    ? rupees(sliderMax)
                    : `${sliderMax}${key === "rate" ? "%" : " yr"}`}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className={styles.results} aria-live="polite">
          {error ? (
            <p role="alert" className={styles.error}>
              {error}
            </p>
          ) : (
            <>
              <div className={styles.emi}>
                <span>ESTIMATED MONTHLY EMI</span>
                <strong>
                  {rupees(result.emi)}
                  <small>/ month</small>
                </strong>
                <p>
                  For {values.years} years at {values.rate}% p.a.
                </p>
              </div>
              <div className={styles.breakdown}>
                <div
                  className={styles.donut}
                  role="img"
                  aria-label={`Repayment breakdown: principal ${rupees(result.principal)}, interest ${rupees(result.interest)}`}
                  style={{
                    background: `conic-gradient(#c5a368 0% ${principalShare}%, #25495d ${principalShare}% 100%)`,
                  }}
                >
                  <div>
                    <Icon name="home" size={21} />
                    <span>Loan split</span>
                  </div>
                </div>
                <dl className={styles.legend}>
                  <div>
                    <dt>
                      <i />
                      Principal amount
                    </dt>
                    <dd>{rupees(result.principal)}</dd>
                  </div>
                  <div>
                    <dt>
                      <i />
                      Total interest
                    </dt>
                    <dd>{rupees(result.interest)}</dd>
                  </div>
                </dl>
              </div>
              <div className={styles.total}>
                <span>
                  Total repayment<small>Principal + interest</small>
                </span>
                <strong>{rupees(result.total)}</strong>
              </div>
            </>
          )}
        </div>
      </div>
      <p className={styles.note}>
        Illustrative estimate at a fixed rate; fees and insurance are excluded.{" "}
        {property?.purpose === "buy"
          ? "Starting loan amount uses 80% of the listed price; this is editable and does not indicate eligibility."
          : "Enter your intended loan amount; the rental listing price is not a purchase valuation."}{" "}
        The starting 8.5% rate is an example, not a lender offer.
      </p>
    </section>
  );
}

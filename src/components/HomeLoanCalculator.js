"use client";

import { money } from "../lib";
import { useState } from "react";
import { uiClasses } from "../tailwindClasses";

export default function HomeLoanCalculator() {
  const [principal, setPrincipal] = useState(5000000),
    [rate, setRate] = useState(8.5),
    [years, setYears] = useState(20);
  const r = rate / 1200,
    n = years * 12,
    emi = r
      ? (principal * r * (1 + r) ** n) / ((1 + r) ** n - 1)
      : principal / n;
  return (
    <div className={`stack-form ${uiClasses.formStack}`}>
      <p className="m-0 leading-[1.7] muted text-muted text-[13px]">
        Plan your home budget with an illustrative EMI estimate.
      </p>
      <label>
        Loan amount (₹)
        <input
          type="number"
          min="10000"
          max="100000000"
          value={principal}
          onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value)))}
          className={uiClasses.inputReset}
        />
      </label>
      <label>
        Interest rate: {rate}% p.a.
        <input
          type="range"
          min="1"
          max="20"
          step="0.1"
          value={rate}
          onChange={(e) => setRate(Number(e.target.value))}
          className={uiClasses.inputReset}
        />
      </label>
      <label>
        Loan tenure: {years} years
        <input
          type="range"
          min="1"
          max="30"
          value={years}
          onChange={(e) => setYears(Number(e.target.value))}
          className={uiClasses.inputReset}
        />
      </label>
      <div className={`emi-result ${homeLoanCalculatorClasses.emiResult}`}>
        <span>Estimated monthly EMI</span>
        <strong>{money(Math.round(emi), true)}</strong>
        <div>
          <span>Principal: {money(principal)}</span>
          <span>Total interest: {money(Math.round(emi * n - principal))}</span>
        </div>
      </div>
      <small className="muted text-muted text-[13px]">
        Illustration only. Actual rates, eligibility and lender fees vary. No
        loan application is submitted.
      </small>
    </div>
  );
}

// Tailwind utilities used by this component.
const homeLoanCalculatorClasses = {
  emiResult: `p-[25px] bg-[#f0f6ff] bg-none rounded-[10px] text-center [&_>_span]:text-[12px]
[&_>_span]:text-[#5f7391] [&_strong]:block [&_strong]:text-[33px] [&_strong]:font-display
[&_strong]:text-brand [&_strong]:m-2.5 [&_>_div]:flex [&_>_div]:flex-col [&_>_div]:gap-2
[&_>_div]:text-[11px] [&_>_div]:text-[#6b7f9b]`,
};

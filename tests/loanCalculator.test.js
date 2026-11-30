import { test } from "node:test";
import assert from "node:assert/strict";
import { calculateLoan, loanDefaults } from "../src/loanCalculator.js";

test("loan EMI and totals follow reducing-balance monthly payments", () => {
  const result = calculateLoan({ principal: 5000000, rate: 8.5, years: 20 });
  assert.ok(Math.abs(result.emi - 43391.1617) < 0.01);
  assert.equal(result.months, 240);
  assert.equal(result.total, result.emi * 240);
  assert.ok(Math.abs(result.interest - (result.total - 5000000)) < 0.001);
});

test("zero interest, zero principal and very small rates stay finite", () => {
  assert.equal(
    calculateLoan({ principal: 120000, rate: 0, years: 1 }).emi,
    10000,
  );
  assert.equal(calculateLoan({ principal: 0, rate: 8.5, years: 20 }).total, 0);
  assert.ok(
    Math.abs(
      calculateLoan({ principal: 120000, rate: 1e-12, years: 1 }).emi - 10000,
    ) < 0.001,
  );
});

test("invalid inputs are rejected instead of displaying misleading amounts", () => {
  for (const invalid of [
    { principal: "" },
    { principal: -1 },
    { rate: "abc" },
    { rate: 41 },
    { years: 0 },
    { years: 1.5 },
    { years: Infinity },
  ]) {
    assert.throws(() =>
      calculateLoan({ principal: 5000000, rate: 8.5, years: 20, ...invalid }),
    );
  }
});

test("buy listings prefill an illustrative loan; rental asking rent is never treated as purchase value", () => {
  assert.equal(
    loanDefaults({ purpose: "buy", price: 16500000 }).principal,
    13200000,
  );
  assert.equal(
    loanDefaults({ purpose: "rent", price: 25000 }).principal,
    5000000,
  );
});

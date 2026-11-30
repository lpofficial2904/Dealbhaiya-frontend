export function loanDefaults(property) {
  return {
    principal:
      property?.purpose === "buy" && Number(property.price) > 0
        ? Math.round(Number(property.price) * 0.8)
        : 5000000,
    rate: 8.5,
    years: 20,
  };
}

export function calculateLoan({ principal, rate, years }) {
  const parse = (value, label, min, max) => {
    if (
      !["string", "number"].includes(typeof value) ||
      String(value).trim() === ""
    )
      throw new Error(`Enter ${label}.`);
    const number = Number(value);
    if (!Number.isFinite(number) || number < min || number > max)
      throw new Error(`Enter ${label} between ${min} and ${max}.`);
    return number;
  };
  const amount = parse(principal, "loan amount", 0, 100000000000);
  const interest = parse(rate, "annual interest rate", 0, 40);
  const term = parse(years, "loan tenure", 1, 40);
  if (!Number.isInteger(term))
    throw new Error("Loan tenure must be a whole number of years.");
  const months = term * 12;
  const monthlyRate = interest / 1200;
  const emi = monthlyRate
    ? (amount * monthlyRate) / -Math.expm1(-months * Math.log1p(monthlyRate))
    : amount / months;
  const total = emi * months;
  return {
    principal: amount,
    emi,
    total,
    interest: Math.max(0, total - amount),
    months,
  };
}

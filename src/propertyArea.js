export const areaLabel = (property) =>
  `${Number(property.area).toLocaleString("en-IN")} ${property.areaUnit === "bigha" ? "bigha" : "sq.ft."}`;
export const hasSquareFootArea = (property) =>
  !property.areaUnit || property.areaUnit === "sqft";

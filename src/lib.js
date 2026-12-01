export const money = (n, rent = false) =>
  rent
    ? `₹${Number(n).toLocaleString("en-IN")}`
    : n >= 10000000
      ? `₹${(n / 10000000).toFixed(2)} Cr`
      : `₹${(n / 100000).toFixed(2)} L`;
export async function api(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    credentials: "include",
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("Server se connection nahi ho pa raha. Please try again.");
  }
  if (!response.ok) {
    const error = new Error(
      data.error || "Something went wrong. Please try again.",
    );
    error.status = response.status;
    throw error;
  }
  return data;
}
let routerNavigate;

export function registerNavigation(handler) {
  routerNavigate = handler;
  return () => {
    routerNavigate = undefined;
  };
}

export function navigate(path) {
  if (routerNavigate) routerNavigate(path);
  else if (typeof window !== "undefined") window.location.assign(path);
}

export { twMerge as cn } from "tailwind-merge";

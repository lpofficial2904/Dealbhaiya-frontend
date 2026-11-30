import "server-only";
import { cache } from "react";

const apiOrigin = process.env.API_ORIGIN || "https://api.dealbhaiya.com";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export const readApi = cache(async function readApi(endpoint) {
  const response = await fetch(`${apiOrigin}/api${endpoint}`, {
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok)
    throw new ApiError("Unable to load website data.", response.status);
  return response.json();
});

export const getWebsiteData = cache(async function getWebsiteData() {
  const [content, inventory] = await Promise.all([
    readApi("/site"),
    readApi("/properties"),
  ]);
  return {
    site: content.site,
    revision: content.revision,
    properties: inventory.properties,
  };
});

export const getProperty = cache(async function getProperty(id) {
  try {
    const result = await readApi(`/properties/${encodeURIComponent(id)}`);
    return result.property;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
});

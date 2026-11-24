// API functions for handling listing-related operations, such as fetching, creating, and updating listings.
// Example usage:
// fetchListings();
// createListing(data);
// updateListing(id, data);

import { API_AUCTION } from "./constants.js";
import { loadApiKey, loadToken } from "../utils/storages.js";

// build headers
function getHeaders() {
  const headers = {};
  const token = loadToken();
  const apiKey = loadApiKey();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  if (apiKey) {
    headers["X-Noroff-API-Key"] = apiKey;
  }
  return headers;
}

// Fetch all listings
export async function getListings(_tag = "", sort = "") {
  const headers = getHeaders();
  const url = new URL(API_AUCTION.listing);

  if (sort === "ending") {
    url.searchParams.set("sort", "endsAt");
    url.searchParams.set("sortOrder", "asc");
  } else if (sort === "newest") {
    url.searchParams.set("sort", "created");
    url.searchParams.set("sortOrder", "desc");
  } else if (sort) {
    url.searchParams.set("sort", sort);
  }

  if (_tag) {
    url.searchParams.set("_tag", _tag);
  }

  const response = await fetch(url.toString(), { headers });
  const json = await response.json();

  if (!response.ok) {
    throw new Error(`Failed to fetch listings: ${response.statusText}`);
  }
  return json;
}

// Search listings by title or description (works without logging in)
export async function searchListings(text) {
  const url = `${API_AUCTION.listing}/search?q=${encodeURIComponent(text)}`;

  const response = await fetch(url, { headers: getHeaders() });
  const json = await response.json();

  if (!response.ok) {
    throw new Error(`Failed to search listings: ${response.statusText}`);
  }
  return json;
}

// Fetch a single listing by ID (works without logging in)
export async function getListingById(id) {
  const url = new URL(`${API_AUCTION.listing}/${id}`);
  url.searchParams.set("_seller", "true");
  url.searchParams.set("_bids", "true");

  const response = await fetch(url.toString(), {
    headers: getHeaders(),
  });
  const json = await response.json();

  if (!response.ok) {
    throw new Error(`Failed to fetch listing: ${response.statusText}`);
  }
  return json;
}

// Create a new listing (requires login)
export async function createListing(data) {
  const token = loadToken();

  if (!token) {
    throw new Error("You must be logged in to create a listing.");
  }

  const apiKey = loadApiKey();

  if (!apiKey) {
    throw new Error("API key is required to create a listing.");
  }

  const response = await fetch(API_AUCTION.listing, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "X-Noroff-API-Key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(`Failed to create listing: ${response.statusText}`);
  }
  return json;
}

// Update an existing listing (requires login)
export async function updateListing(id, data) {
  const token = loadToken();

  if (!token) {
    throw new Error("You must be logged in to update a listing.");
  }

  const apiKey = loadApiKey();

  if (!apiKey) {
    throw new Error("API key is required to update a listing. Please log in.");
  }

  const response = await fetch(`${API_AUCTION.listing}/${id}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "X-Noroff-API-Key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(`Failed to update listing: ${response.statusText}`);
  }
  return json;
}

// Delete a listing (requires login)
export async function deleteListing(id) {
  const token = loadToken();

  if (!token) {
    throw new Error("You must be logged in to delete a listing.");
  }

  const apiKey = loadApiKey();

  if (!apiKey) {
    throw new Error("API key is required to delete a listing.");
  }

  const response = await fetch(`${API_AUCTION.listing}/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "X-Noroff-API-Key": apiKey,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to delete listing: ${response.statusText}`);
  }
  return true;
}

//Place a bid on a listing (requires login)
export async function placeBid(id, bidAmount) {
  const token = loadToken();

  if (!token) {
    throw new Error("You must be logged in to place a bid.");
  }

  const apiKey = loadApiKey();

  if (!apiKey) {
    throw new Error("API key is required to place a bid. Please log in.");
  }

  const response = await fetch(`${API_AUCTION.listing}/${id}/bids`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "X-Noroff-API-Key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ amount: bidAmount }),
  });

  const json = await response.json();

  if (!response.ok) {
    throw new Error(`Failed to place bid: ${response.statusText}`);
  }
  return json;
}

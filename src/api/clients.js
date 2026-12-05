import { API_AUCTION } from "./constants.js";
import { loadToken, loadApiKey } from "../utils/storages.js";

export async function getProfile(username) {
  const token = loadToken();
  const apiKey = loadApiKey();

  if (!token) {
    throw new Error("You must be logged in to get the profile.");
  }

  if (!apiKey) {
    throw new Error("API key is required to get the profile.");
  }

  const response = await fetch(
    `${API_AUCTION.profiles}/${encodeURIComponent(username)}?_listings=true&_wins=true`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Noroff-API-Key": apiKey,
      },
    },
  );

  const json = await response.json();

  if (!response.ok) {
    const error = json;
    const message = error.errors?.[0]?.message ?? error.error?.[0]?.message;
    throw new Error(
      `Failed to load profile: ${message ?? response.statusText}`,
    );
  }

  return json.data;
}

export async function getProfileListings(name) {
  const token = loadToken();
  if (!token) {
    throw new Error("You must be logged in to get the profile listings.");
  }

  const apiKey = loadApiKey();
  if (!apiKey) {
    throw new Error("API key is required to get the profile listings.");
  }

  const response = await fetch(
    `${API_AUCTION.profiles}/${encodeURIComponent(name)}/listings?_bids=true&_seller=true`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Noroff-API-Key": apiKey,
      },
    },
  );

  const json = await response.json();

  if (!response.ok) {
    const message = json.errors?.[0]?.message;
    throw new Error(
      `Failed to load listings: ${message ?? response.statusText}`,
    );
  }

  return json.data;
}

export async function getProfileBids(name) {
  const token = loadToken();
  if (!token) {
    throw new Error("You must be logged in to view bids.");
  }

  const apiKey = loadApiKey();
  if (!apiKey) {
    throw new Error("No Noroff API key found. Please log in again.");
  }

  const response = await fetch(
    `${API_AUCTION.profiles}/${encodeURIComponent(name)}/bids?_listings=true`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Noroff-API-Key": apiKey,
      },
    },
  );

  const json = await response.json();

  if (!response.ok) {
    const message = json.errors?.[0]?.message;
    throw new Error(`Failed to load bids: ${message ?? response.statusText}`);
  }

  return json.data;
}

export async function updateProfile(name, data) {
  const token = loadToken();
  if (!token) {
    throw new Error("You must be logged in to update the profile.");
  }

  const apiKey = loadApiKey();
  if (!apiKey) {
    throw new Error("API key is required to update the profile.");
  }

  const response = await fetch(
    `${API_AUCTION.profiles}/${encodeURIComponent(name)}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "X-Noroff-API-Key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    },
  );

  const json = await response.json();

  if (!response.ok) {
    const message = json.errors?.[0]?.message;
    throw new Error(
      `Failed to update profile: ${message ?? response.statusText}`,
    );
  }

  return json.data;
}

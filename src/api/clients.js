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

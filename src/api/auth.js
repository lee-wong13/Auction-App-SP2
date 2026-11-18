// Authentication-related API functions for the Noroff API.

import { API_AUTH } from "./constants.js";
import { loadToken, saveApiKey, saveSession } from "../utils/storages.js";

function getApiErrorMessage(json, fallback) {
  return json.errors?.[0]?.message ?? json.error?.[0]?.message ?? fallback;
}

//error handling for API requests
export function handleApiError(response, json, fallbackMessage) {
  if (!response.ok) {
    const message = getApiErrorMessage(json, response.statusText);
    throw new Error(`${fallbackMessage}: ${message}`);
  }
}

//register a new user with the Noroff API
export async function registerUser(userData) {
  const response = await fetch(API_AUTH.register, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  const json = await response.json();
  handleApiError(response, json, "Registration failed");

  return json.data;
}

// Login a user with the Noroff API
export async function loginUser(credentials) {
  const response = await fetch(API_AUTH.login, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  const json = await response.json();
  handleApiError(response, json, "Login failed");

  const { accessToken, ...profile } = json.data;
  if (!accessToken) {
    throw new Error("Login response did not include an access token.");
  }

  saveSession(accessToken, profile);
  return json.data;
}

export async function createApiKey() {
  const token = loadToken();
  if (!token) {
    throw new Error("You must be logged in to create an API key.");
  }

  const response = await fetch(API_AUTH.createApiKey, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name: "bidly." }),
  });
  const json = await response.json();
  handleApiError(
    response,
    json,
    `Create API key request failed (${response.status})`,
  );

  const apiKey = json.data?.key;
  if (!apiKey) {
    throw new Error("Create API key response did not include a key.");
  }

  saveApiKey(apiKey);
  return json;
}

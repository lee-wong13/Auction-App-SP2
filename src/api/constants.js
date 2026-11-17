const API_BASE = "https://v2.api.noroff.dev";

export const API_AUCTION = `${API_BASE}/auction`;
export const API_LISTINGS = `${API_AUCTION}/listings`;
export const API_PROFILES = `${API_AUCTION}/profiles`;

export const API_AUTH = {
  login: `${API_BASE}/auth/login`,
  register: `${API_BASE}/auth/register`,
  createApiKey: `${API_BASE}/auth/create-api-key`,
};

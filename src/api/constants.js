const API_BASE = "https://v2.api.noroff.dev";

export const API_AUCTION = {
  listing: `${API_BASE}/auction/listings`,
  profiles: `${API_BASE}/auction/profiles`,
};

export const API_AUTH = {
  login: `${API_BASE}/auth/login`,
  register: `${API_BASE}/auth/register`,
  createApiKey: `${API_BASE}/auth/create-api-key`,
};

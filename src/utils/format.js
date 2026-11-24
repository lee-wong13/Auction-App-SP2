// Utility functions for formatting data, such as dates, prices, and strings.

export function highestBid(listing) {
  const bids = listing.bids ?? [];

  if (bids.length === 0) {
    return null;
  }

  return Math.max(...bids.map((bid) => bid.amount));
}

export function timeLeft(endsAt) {
  const remaining = new Date(endsAt).getTime() - Date.now();

  if (Number.isNaN(remaining)) {
    return "End time unavailable";
  }
  if (remaining <= 0) {
    return "Ended";
  }

  const minutes = Math.floor(remaining / 60_000);
  const days = Math.floor(minutes / 1_440);
  const hours = Math.floor((minutes % 1_440) / 60);
  const remainingMinutes = minutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h left`;
  }
  if (hours > 0) {
    return `${hours}h ${remainingMinutes}m left`;
  }
  return `${Math.max(remainingMinutes, 1)}m left`;
}

export function endingSoon(endsAt) {
  const remaining = new Date(endsAt).getTime() - Date.now();
  return remaining > 0 && remaining <= 24 * 60 * 60 * 1_000;
}

export function formatDate(dateString) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

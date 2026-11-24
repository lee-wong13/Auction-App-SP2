import "../style.css";
import { highestBid, timeLeft, endingSoon } from "../utils/format.js";

const ROOT = import.meta.env.BASE_URL;

export function renderListingCard(listing) {
  const card = document.createElement("a");
  card.className = "card";
  card.href = `${ROOT}pages/listing/?id=${listing.id}`;

  const imageBox = document.createElement("div");
  imageBox.className = "card-image";
  const media = listing.media?.[0];

  if (media?.url) {
    const img = document.createElement("img");
    img.src = media.url;
    img.alt = media.alt || listing.title;
    img.loading = "lazy";
    imageBox.append(img);
  } else {
    const placeholder = document.createElement("span");
    placeholder.className = "card-placeholder";
    placeholder.textContent = "No image";
    imageBox.append(placeholder);
  }

  const isEndingSoon = endingSoon(listing.endsAt);
  if (isEndingSoon) {
    const badge = document.createElement("span");
    badge.className = "badge badge-soon";
    badge.textContent = "Ending soon";
    imageBox.append(badge);
  }

  const body = document.createElement("div");
  body.className = "card-body";

  const title = document.createElement("h2");
  title.className = "card-title";
  title.textContent = listing.title;

  const seller = document.createElement("p");
  seller.className = "card-seller";
  seller.textContent = `by ${listing.seller?.name ?? "unknown"}`;
  body.append(title, seller);

  const top = highestBid(listing);
  const bidCount = listing._count?.bids ?? 0;

  const left = document.createElement("div");
  const bidLabel = document.createElement("span");
  bidLabel.className = "label";
  bidLabel.textContent = top ? "Current bid" : "No bids yet";
  const price = document.createElement("span");
  price.className = "price";
  price.textContent = top ? `${top} cr` : "—";
  left.append(bidLabel, price);

  const right = document.createElement("div");
  right.className = "card-right";
  const count = document.createElement("span");
  count.className = "label";
  count.textContent = `${bidCount} bid${bidCount === 1 ? "" : "s"}`;
  const time = document.createElement("span");
  time.className = "time";
  time.textContent = timeLeft(listing.endsAt);
  if (isEndingSoon) {
    time.classList.add("time-soon");
  }
  right.append(count, time);

  const footer = document.createElement("div");
  footer.className = "card-footer";
  footer.append(left, right);
  body.append(footer);

  card.append(imageBox, body);
  return card;
}

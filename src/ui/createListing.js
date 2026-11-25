import "../style.css";
import { createListing } from "../api/listing.js";
import { renderHeader } from "./header.js";
import { footerHtml } from "./footer.js";
import { loadToken } from "../utils/storages.js";

const ROOT = import.meta.env.BASE_URL;
const SUGGESTED_TAGS = ["tech", "books", "furniture", "kitchen", "sports"];

if (!loadToken()) {
  window.location.assign(`${ROOT}pages/auth/login.html`);
}

function toLocalInputValue(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
const inOneHour = toLocalInputValue(new Date(Date.now() + 60 * 60 * 1000));
const inOneWeek = toLocalInputValue(
  new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
);

const app = document.querySelector("#app");
app.append(renderHeader());

app.insertAdjacentHTML(
  "beforeend",
  `
<main class="container">
  <div class="page-head">
    <h1 class="page-title">New listing</h1>
    <p class="muted">Fields marked * are required.</p>
  </div>

  <div class="create-layout">
    <form id="listing-form" class="listing-form" novalidate>
      <p id="form-error" class="alert alert-error" role="alert" hidden></p>

      <div class="field">
        <label for="title">Title *</label>
        <input id="title" name="title" type="text" maxlength="280" placeholder="What are you selling?" required />
      </div>

      <div class="field">
        <label for="description">Description</label>
        <textarea id="description" name="description" rows="4" maxlength="280"
          placeholder="Condition, size, anything a bidder should know"></textarea>
        <p class="help">Include the condition and where and when the buyer can pick it up.</p>
      </div>

      <div class="field">
        <label for="tags">Tags</label>
        <input id="tags" name="tags" type="text" placeholder="furniture, ikea" />
        <div class="suggestions">
          <span class="help">Suggestions:</span>
          ${SUGGESTED_TAGS.map((tag) => `<button type="button" class="chip chip-small" data-tag="${tag}">+ ${tag}</button>`).join("")}
        </div>
      </div>

      <div class="field">
        <label for="image-url">Image link</label>
        <input id="image-url" name="imageUrl" type="url" placeholder="https://…" />
        <p class="help">Paste a link to an image that is already online.</p>
      </div>

      <div class="field field-narrow">
        <label for="ends-at">Auction ends *</label>
        <input id="ends-at" name="endsAt" type="datetime-local" min="${inOneHour}" value="${inOneWeek}" required />
        <p class="help">You can't change the end date after publishing.</p>
      </div>

      <div class="form-actions">
        <a class="btn btn-ghost" href="${ROOT}">Cancel</a>
        <button type="submit" class="btn btn-primary">Publish listing</button>
      </div>
    </form>
  </div>
</main>
`,
);

app.insertAdjacentHTML("beforeend", footerHtml());

const form = document.querySelector("#listing-form");
const formError = document.querySelector("#form-error");
const tagsInput = document.querySelector("#tags");
const submitButton = form.querySelector("button[type='submit']");

document.querySelectorAll("[data-tag]").forEach((button) => {
  button.addEventListener("click", () => {
    const tags = readTags();
    if (!tags.includes(button.dataset.tag)) tags.push(button.dataset.tag);
    tagsInput.value = tags.join(", ");
  });
});

function isValidUrl(text) {
  try {
    const url = new URL(text);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function readTags() {
  return tagsInput.value
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
}

function readMedia() {
  const url = form.imageUrl.value.trim();
  if (!url) return [];
  return [{ url, alt: form.title.value.trim() }];
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = !message;
  if (message)
    formError.scrollIntoView({ behavior: "smooth", block: "center" });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showError("");

  const title = form.title.value.trim();
  const description = form.description.value.trim();
  const tags = readTags();
  const media = readMedia();
  const endsAt = new Date(form.endsAt.value);

  if (!title) {
    return showError("Please add a title.");
  }
  const badImage = media.find((image) => !isValidUrl(image.url));
  if (badImage) {
    return showError(
      `"${badImage.url}" isn't a valid image link. It must start with https://`,
    );
  }
  if (!form.endsAt.value || Number.isNaN(endsAt.getTime())) {
    return showError("Please choose when the auction ends.");
  }
  if (endsAt <= new Date()) {
    return showError("The end date must be in the future.");
  }

  const listingData = {
    title,
    description,
    tags,
    media,
    endsAt: endsAt.toISOString(),
  };

  submitButton.disabled = true;
  submitButton.textContent = "Publishing…";

  try {
    const result = await createListing(listingData);
    window.location.assign(
      `${ROOT}pages/listing/?id=${encodeURIComponent(result.data.id)}`,
    );
  } catch (error) {
    showError(
      error instanceof Error ? error.message : "Failed to create listing.",
    );
    submitButton.disabled = false;
    submitButton.textContent = "Publish listing";
  }
});

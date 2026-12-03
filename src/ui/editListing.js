import "/src/style.css";
import {
  getListingById,
  updateListing,
  deleteListing,
} from "/src/api/listing.js";
import { renderHeader } from "./header.js";
import { footerHtml } from "./footer.js";
import { loadToken, loadProfile } from "../utils/storages.js";
import { formatDate } from "../utils/format.js";

const ROOT = import.meta.env.BASE_URL;
const SUGGESTED_TAGS = ["tech", "books", "furniture", "kitchen", "sports"];

if (!loadToken()) {
  window.location.assign(`${ROOT}pages/auth/login.html`);
}

const listingId = new URLSearchParams(window.location.search).get("id");
const listingUrl = `${ROOT}pages/listing/?id=${listingId}`;

const app = document.querySelector("#app");
app.append(renderHeader());

const root = document.createElement("main");
root.className = "container container-narrow";
root.innerHTML = `<p class="muted">Loading listing...</p>`;
app.append(root);
app.insertAdjacentHTML("beforeend", footerHtml());

async function loadListing() {
  if (!listingId) {
    showPageError("No listing selected.");
    return;
  }

  try {
    const result = await getListingById(listingId);
    const listing = result.data;
    const profile = loadProfile();

    if (listing.seller?.name !== profile?.name) {
      showPageError("You can only edit your own listings.");
      return;
    }

    document.title = `Edit: - ${listing.title} · Bidly`;
    renderForm(listing);
  } catch (error) {
    showPageError("Failed to load listing.");
  }
}

function showPageError(message) {
  root.replaceChildren();

  const box = document.createElement("div");
  box.className = "page-error";

  const heading = document.createElement("h1");
  heading.textContent = "Can't edit this listing";

  const messageEl = document.createElement("p");
  messageEl.textContent = message;

  const backLink = document.createElement("a");
  backLink.className = "btn btn-primary";
  backLink.href = ROOT;
  backLink.textContent = "Back to auctions";

  box.append(heading, messageEl, backLink);
  root.append(box);
}

function renderForm(listing) {
  root.innerHTML = `
    <a class="back-link" href="${listingUrl}">← Back to listing</a>

    <div class="page-head">
      <h1 class="page-title">Edit listing</h1>
      <p class="muted">Fields marked * are required.</p>
    </div>

    <div class="create-layout">
    <form id="listing-form" class="listing-form" novalidate>
      <p id="form-error" class="alert alert-error" role="alert" hidden></p>

      <div class="field">
        <label for="title">Title *</label>
        <input id="title" name="title" type="text" maxlength="280" required />
      </div>

      <div class="field">
        <label for="description">Description</label>
        <textarea id="description" name="description" rows="4" maxlength="280"></textarea>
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
        <label for="ends-at">Auction ends</label>
        <div class="locked-field">
          <input id="ends-at" type="text" disabled />
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V7a4 4 0 018 0v4"></path></svg>
        </div>
        <p class="help">The end date can't be changed after the auction starts.</p>
      </div>

      <div class="form-actions">
        <a class="btn btn-ghost" href="${listingUrl}">Cancel</a>
        <button type="submit" class="btn btn-primary">Save changes</button>
      </div>
    </form>

    <section class="danger-zone">
      <h2>Delete listing</h2>
      <p class="help">Removes the listing and all its bids. Bidders get their credits back.</p>
      <button type="button" id="open-delete" class="btn btn-danger">Delete listing</button>
    </section>
    </div>
  `;

  const form = document.querySelector("#listing-form");
  form.title.value = listing.title ?? "";
  form.description.value = listing.description ?? "";
  form.tags.value = (listing.tags ?? []).join(", ");
  form.imageUrl.value = listing.media?.[0]?.url ?? "";
  document.querySelector("#ends-at").value = formatDate(listing.endsAt);

  setupTagSuggestions(form.tags);
  setupSave(form);
  root.append(buildDeleteDialog(listing));
}

function readTags(tagsInput) {
  return tagsInput.value
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
}

function setupTagSuggestions(tagsInput) {
  document.querySelectorAll("[data-tag]").forEach((button) => {
    button.addEventListener("click", () => {
      const tags = readTags(tagsInput);
      if (!tags.includes(button.dataset.tag)) tags.push(button.dataset.tag);
      tagsInput.value = tags.join(", ");
    });
  });
}

function isValidUrl(text) {
  try {
    const url = new URL(text);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function setupSave(form) {
  const formError = document.querySelector("#form-error");
  const saveButton = form.querySelector("button[type='submit']");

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
    const tags = readTags(form.tags);

    // One image is enough: the listing title doubles as the description
    const media = [];
    const imageUrl = form.imageUrl.value.trim();
    if (imageUrl) media.push({ url: imageUrl, alt: title });

    if (!title) {
      return showError("Please add a title.");
    }
    const badImage = media.find((image) => !isValidUrl(image.url));
    if (badImage) {
      return showError(
        `"${badImage.url}" isn't a valid image link. It must start with https://`,
      );
    }

    saveButton.disabled = true;
    saveButton.textContent = "Saving…";

    try {
      await updateListing(listingId, { title, description, tags, media });
      window.location.assign(listingUrl);
    } catch (error) {
      showError(
        error instanceof Error ? error.message : "Failed to save changes.",
      );
      saveButton.disabled = false;
      saveButton.textContent = "Save changes";
    }
  });
}

function buildDeleteDialog(listing) {
  const bidCount = listing._count?.bids ?? listing.bids?.length ?? 0;

  const dialog = document.createElement("dialog");
  dialog.className = "dialog";
  dialog.setAttribute("aria-labelledby", "delete-title");

  const heading = document.createElement("h2");
  heading.id = "delete-title";
  heading.textContent = "Delete this listing?";

  const text = document.createElement("p");
  text.textContent = `"${listing.title}" and its ${bidCount} bid${bidCount === 1 ? "" : "s"} will be removed. Bidders get their credits back.`;

  const warning = document.createElement("p");
  warning.className = "danger-text";
  warning.textContent = "This can't be undone.";

  const errorText = document.createElement("p");
  errorText.className = "alert alert-error";
  errorText.setAttribute("role", "alert");
  errorText.hidden = true;

  const buttons = document.createElement("div");
  buttons.className = "dialog-actions";

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.className = "btn btn-secondary";
  cancelButton.textContent = "Cancel";
  cancelButton.addEventListener("click", () => dialog.close());

  const confirmButton = document.createElement("button");
  confirmButton.type = "button";
  confirmButton.className = "btn btn-danger-solid";
  confirmButton.textContent = "Yes, delete listing";
  confirmButton.addEventListener("click", async () => {
    confirmButton.disabled = true;
    confirmButton.textContent = "Deleting…";

    try {
      await deleteListing(listingId);
      const profile = loadProfile();
      window.location.assign(
        `${ROOT}pages/profile/?name=${encodeURIComponent(profile.name)}`,
      );
    } catch (error) {
      errorText.textContent =
        error instanceof Error ? error.message : "Failed to delete listing.";
      errorText.hidden = false;
      confirmButton.disabled = false;
      confirmButton.textContent = "Yes, delete listing";
    }
  });

  buttons.append(cancelButton, confirmButton);
  dialog.append(heading, text, warning, errorText, buttons);

  document
    .querySelector("#open-delete")
    .addEventListener("click", () => dialog.showModal());

  return dialog;
}

loadListing();

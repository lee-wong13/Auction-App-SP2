import "../style.css";
import { getProfile, updateProfile } from "../api/clients.js";
import { renderHeader } from "./header.js";
import { footerHtml } from "./footer.js";
import { loadToken, loadProfile, saveProfile } from "../utils/storages.js";

const ROOT = import.meta.env.BASE_URL;

if (!loadToken()) {
  window.location.assign(`${ROOT}pages/auth/login.html`);
}

const myProfile = loadProfile();
const profileUrl = `${ROOT}pages/profile/?name=${encodeURIComponent(myProfile?.name ?? "")}`;

const app = document.querySelector("#app");
app.append(renderHeader());

const root = document.createElement("main");
root.className = "container";
root.innerHTML = `<p class="muted">Loading profile...</p>`;
app.append(root);
app.insertAdjacentHTML("beforeend", footerHtml());

function isValidUrl(text) {
  try {
    const url = new URL(text);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

async function loadPage() {
  if (!myProfile) {
    window.location.assign(`${ROOT}pages/auth/login.html`);
    return;
  }

  try {
    const profile = await getProfile(myProfile.name);
    document.title = `Edit profile · Bidly`;
    renderForm(profile);
  } catch (error) {
    showPageError(
      error instanceof Error ? error.message : "Failed to load profile.",
    );
  }
}

function showPageError(message) {
  root.replaceChildren();

  const box = document.createElement("div");
  box.className = "page-error";

  const heading = document.createElement("h1");
  heading.textContent = "Something went wrong";

  const messageEl = document.createElement("p");
  messageEl.textContent = message;

  const backLink = document.createElement("a");
  backLink.className = "btn btn-primary";
  backLink.href = ROOT;
  backLink.textContent = "Back to auctions";

  box.append(heading, messageEl, backLink);
  root.append(box);
}

function renderForm(profile) {
  root.innerHTML = `
    <a class="backlink" href="${profileUrl}">← Back to profile</a>

    <div class="page-head">
      <h1 class="page-title">Edit Profile</h1>
    </div>

    <form id="profile-form" class="listing-form max-w-[520px]" novalidate>
      <p id="form-error" class="alert alert-error" role="alert" hidden></p>

      <div class="field">
        <label for="avatar">Avatar</label>
        <input id="avatar" name="avatar" type="url" placeholder="https://…" />
        <p class="help">A link to an image of you.</p>
      </div>

      <div class="field">
        <label for="banner">Banner</label>
        <input id="banner" name="banner" type="url" placeholder="https://…" />
        <p class="help">A wide image shown at the top of your profile.</p>
      </div>

      <div class="field">
        <label for="bio">Bio</label>
        <textarea id="bio" name="bio" rows="4" maxlength="160"></textarea>
        <p class="help">A short text about you, max 160 characters.</p>
      </div>

      <div class="form-actions">
        <a class="btn btn-secondary" href="${profileUrl}">Cancel</a>
        <button type="submit" class="btn btn-primary">Save Profile</button>
      </div>
    </form>
  `;

  const form = document.querySelector("#profile-form");
  form.avatar.value = profile.avatar?.url ?? "";
  form.banner.value = profile.banner?.url ?? "";
  form.bio.value = profile.bio ?? "";

  setupSave(form, profile);
}

function setupSave(form, profile) {
  const formError = document.querySelector("#form-error");
  const saveButton = form.querySelector("button[type='submit']");

  function showError(message) {
    formError.textContent = message;
    formError.hidden = !message;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showError("");

    const avatarUrl = form.avatar.value.trim();
    const bannerUrl = form.banner.value.trim();
    const bio = form.bio.value.trim();

    if (avatarUrl && !isValidUrl(avatarUrl)) {
      return showError("The avatar link must start with https://");
    }
    if (bannerUrl && !isValidUrl(bannerUrl)) {
      return showError("The banner link must start with https://");
    }

    const data = { bio };
    if (avatarUrl) {
      data.avatar = { url: avatarUrl, alt: `${profile.name}'s avatar` };
    }
    if (bannerUrl) {
      data.banner = { url: bannerUrl, alt: `${profile.name}'s banner` };
    }

    saveButton.disabled = true;
    saveButton.textContent = "Saving…";

    try {
      const updated = await updateProfile(profile.name, data);
      saveProfile({ ...profile, ...updated });
      window.location.assign(profileUrl);
    } catch (error) {
      showError(
        error instanceof Error ? error.message : "Failed to save profile.",
      );
      saveButton.disabled = false;
      saveButton.textContent = "Save Profile";
    }
  });
}

loadPage();

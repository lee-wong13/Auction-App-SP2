import "../style.css";
// build header component for the UI
const ROOT = import.meta.env.BASE_URL;

import { loadProfile, saveProfile, clearSession } from "../utils/storages.js";
import { getProfile } from "../api/clients.js";

export function renderHeader() {
  const profile = loadProfile();
  const header = document.createElement("header");
  header.className = "site-header";

  header.innerHTML = `
    <div class="site-header-inner">
      <a href="${ROOT}" class="logo">bidly<span>.</span></a>
      <nav class="header-actions"></nav>
    </div>
  `;

  const nav = header.querySelector(".header-actions");

  if (profile) {
    const credits = document.createElement("span");
    credits.className = "credits";
    credits.textContent = `${profile.credits ?? 0} cr`;

    getProfile(profile.name)
      .then((updated) => {
        saveProfile(updated);
        credits.textContent = `${updated.credits ?? 0} cr`;
      })
      .catch(() => {
        // If this fails we just keep showing the stored amount
      });

    const newListing = document.createElement("a");
    newListing.className = "btn btn-primary";
    newListing.href = `${ROOT}pages/listing/create/`;
    newListing.textContent = "+ New Listing";

    const accountMenu = document.createElement("div");
    accountMenu.className = "account-menu";

    const userToggle = document.createElement("button");
    userToggle.className = "account-menu-toggle";
    userToggle.type = "button";
    userToggle.setAttribute("aria-expanded", "false");
    userToggle.setAttribute("aria-controls", "account-menu");
    userToggle.setAttribute("aria-label", `${profile.name} account menu`);

    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.textContent = profile.name.charAt(0).toUpperCase();
    avatar.setAttribute("aria-hidden", "true");

    const accountName = document.createElement("span");
    accountName.textContent = profile.name;

    const chevron = document.createElement("span");
    chevron.className = "account-menu-chevron";
    chevron.setAttribute("aria-hidden", "true");
    userToggle.append(avatar, accountName, chevron);

    const accountPanel = document.createElement("div");
    accountPanel.className = "account-menu-panel";
    accountPanel.id = "account-menu";
    accountPanel.hidden = true;

    const profileLink = document.createElement("a");
    profileLink.className = "account-menu-item";
    profileLink.href = `${ROOT}pages/profile/?name=${encodeURIComponent(profile.name)}`;
    profileLink.textContent = "View profile";

    const logout = document.createElement("button");
    logout.className = "account-menu-item account-menu-logout";
    logout.type = "button";
    logout.textContent = "Log out";
    logout.addEventListener("click", () => {
      clearSession();
      window.location.href = ROOT;
    });

    accountPanel.append(profileLink, logout);
    accountMenu.append(userToggle, accountPanel);

    const closeMenu = () => {
      accountPanel.hidden = true;
      userToggle.setAttribute("aria-expanded", "false");
    };

    userToggle.addEventListener("click", () => {
      const isExpanded = userToggle.getAttribute("aria-expanded") === "true";
      accountPanel.hidden = isExpanded;
      userToggle.setAttribute("aria-expanded", String(!isExpanded));
    });

    document.addEventListener("click", (event) => {
      if (!accountMenu.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !accountPanel.hidden) {
        closeMenu();
        userToggle.focus();
      }
    });

    nav.appendChild(credits);
    nav.appendChild(newListing);
    nav.appendChild(accountMenu);
  } else {
    nav.innerHTML = `
      <a href="${ROOT}pages/auth/login.html" class="btn btn-primary">Login</a>
      <a href="${ROOT}pages/auth/signup.html" class="btn btn-ghost">Sign up</a>
    `;
  }

  return header;
}

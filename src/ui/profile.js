import "../style.css";
import {
  getProfile,
  getProfileListings,
  getProfileBids,
} from "../api/clients.js";
import { footerHtml } from "./footer.js";
import { renderHeader } from "./header.js";
import { renderListingCard } from "./../components/listingCards.js";
import { loadToken, loadProfile, saveProfile } from "../utils/storages.js";
import { formatDate } from "../utils/format.js";

const ROOT = import.meta.env.BASE_URL;

if (!loadToken()) {
  window.location.href = `${ROOT}pages/auth/login.html`;
}

const myProfile = loadProfile();
const profileName =
  new URLSearchParams(window.location.search).get("name") || myProfile?.name;
const isMe = profileName === myProfile?.name;

const app = document.getElementById("app");
app.append(renderHeader());

const root = document.createElement("div");
root.className = "container";

const loading = document.createElement("p");
loading.className = "muted";
loading.textContent = "Loading profile...";
root.append(loading);
app.append(root);
app.insertAdjacentHTML("beforeend", footerHtml());

async function loadProfilePage() {
  if (!profileName) {
    window.location.href = `${ROOT}pages/auth/login.html`;
    return;
  }

  try {
    const profile = await getProfile(profileName);
    if (isMe) saveProfile(profile);
    document.title = `${profile.name} · Bidly`;
    renderProfile(profile);
  } catch (error) {
    showError(
      error instanceof Error ? error.message : "Failed to load profile.",
    );
  }
}

function showError(text) {
  root.replaceChildren();

  const box = document.createElement("div");
  box.className = "page-error";

  const heading = document.createElement("h1");
  heading.textContent = "Something went wrong";

  const message = document.createElement("p");
  message.textContent = text;

  const backLink = document.createElement("a");
  backLink.className = "btn btn-primary";
  backLink.href = ROOT;
  backLink.textContent = "Back to auctions";

  box.append(heading, message, backLink);
  root.append(box);
}

function renderProfile(profile) {
  root.replaceChildren(
    buildBanner(profile),
    buildProfileHead(profile),
    buildTabs(profile),
  );
}

function buildBanner(profile) {
  const banner = document.createElement("div");
  banner.className = "profile-banner";

  if (profile.banner?.url) {
    const img = document.createElement("img");
    img.src = profile.banner.url;
    img.alt = profile.banner.alt || "";
    img.addEventListener("error", () => img.remove());
    banner.append(img);
  }

  return banner;
}

function buildProfileHead(profile) {
  const head = document.createElement("section");
  head.className = "profile-head";

  const who = document.createElement("div");
  who.className = "profile-who";

  const avatar = document.createElement("span");
  avatar.className = "profile-avatar";
  if (profile.avatar?.url) {
    const img = document.createElement("img");
    img.src = profile.avatar.url;
    img.alt = profile.avatar.alt || `${profile.name}'s avatar`;
    img.addEventListener("error", () => {
      img.remove();
      avatar.textContent = profile.name.charAt(0).toUpperCase();
    });
    avatar.append(img);
  } else {
    avatar.textContent = profile.name.charAt(0).toUpperCase();
  }

  const text = document.createElement("div");
  text.className = "profile-text";

  const name = document.createElement("h1");
  name.className = "profile-name";
  name.textContent = profile.name;
  text.append(name);

  if (profile.bio) {
    const bio = document.createElement("p");
    bio.className = "profile-bio";
    bio.textContent = profile.bio;
    text.append(bio);
  }

  who.append(avatar, text);

  const side = document.createElement("div");
  side.className = "profile-side";

  const stats = document.createElement("div");
  stats.className = "profile-stats";
  if (isMe) stats.append(buildStat("Credits", profile.credits ?? 0, true));
  stats.append(
    buildStat("Listings", profile._count?.listings ?? 0),
    buildStat("Wins", profile._count?.wins ?? 0),
  );
  side.append(stats);

  if (isMe) {
    const buttons = document.createElement("div");
    buttons.className = "profile-buttons";

    const editLink = document.createElement("a");
    editLink.className = "btn btn-secondary";
    editLink.href = `${ROOT}pages/profile/edit/index.html`;
    editLink.textContent = "Edit profile";

    buttons.append(editLink);
    side.append(buttons);
  }

  head.append(who, side);
  return head;
}

function buildStat(label, value, highlight = false) {
  const stat = document.createElement("div");
  stat.className = "stat";

  const labelEl = document.createElement("span");
  labelEl.className = "label";
  labelEl.textContent = label;

  const valueEl = document.createElement("span");
  valueEl.className = highlight ? "stat-value stat-credits" : "stat-value";
  valueEl.textContent = Number(value).toLocaleString("en-GB");

  stat.append(labelEl, valueEl);
  return stat;
}

function buildTabs(profile) {
  const wrapper = document.createElement("section");
  wrapper.className = "profile-tabs";

  const tabList = document.createElement("div");
  tabList.className = "tabs";
  tabList.setAttribute("role", "tablist");

  const panel = document.createElement("div");
  panel.className = "tab-panel";
  panel.setAttribute("role", "tabpanel");

  const tabs = [
    {
      id: "listings",
      label: `Listings (${profile._count?.listings ?? 0})`,
      show: () => showListings(panel),
    },
    ...(isMe
      ? [
          {
            id: "bids",
            label: `Bids (${profile._count?.bids ?? 0})`,
            show: () => showBids(panel),
          },
        ]
      : []),
    {
      id: "wins",
      label: `Wins (${profile._count?.wins ?? 0})`,
      show: () => showWins(panel, profile),
    },
  ];

  tabs.forEach((tab, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tab";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", index === 0 ? "true" : "false");
    button.textContent = tab.label;

    button.addEventListener("click", () => {
      for (const other of tabList.querySelectorAll(".tab")) {
        other.setAttribute("aria-selected", "false");
      }
      button.setAttribute("aria-selected", "true");
      tab.show();
    });

    tabList.append(button);
  });

  wrapper.append(tabList, panel);
  tabs[0].show();
  return wrapper;
}

function showMessage(panel, text) {
  const message = document.createElement("p");
  message.className = "empty-box";
  message.textContent = text;
  panel.replaceChildren(message);
}

async function showListings(panel) {
  showMessage(panel, "Loading listings...");

  try {
    const listings = await getProfileListings(profileName);

    if (listings.length === 0) {
      showMessage(
        panel,
        isMe ? "You haven't listed anything yet." : "No listings yet.",
      );
      return;
    }

    const grid = document.createElement("div");
    grid.className = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";
    grid.append(...listings.map(renderListingCard));
    panel.replaceChildren(grid);
  } catch (error) {
    showMessage(
      panel,
      error instanceof Error ? error.message : "Failed to load listings.",
    );
  }
}

async function showBids(panel) {
  showMessage(panel, "Loading bids...");

  try {
    const bids = await getProfileBids(profileName);

    const activeBids = bids.filter((bid) => bid.listing);

    if (activeBids.length === 0) {
      showMessage(panel, "You haven't placed any bids yet.");
      return;
    }

    activeBids.sort((a, b) => new Date(b.created) - new Date(a.created)); // newest first

    const grid = document.createElement("div");
    grid.className = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";

    for (const bid of activeBids) {
      // Same card as everywhere else, plus a line with our bid amount
      const card = renderListingCard(bid.listing);

      const myBid = document.createElement("p");
      myBid.className = "card-seller";
      const label = document.createElement("span");
      label.textContent = `${formatDate(bid.created)} · Your bid: `;
      const amount = document.createElement("b");
      amount.className = "tabular text-green-text";
      amount.textContent = `${bid.amount} cr`;
      myBid.append(label, amount);

      card.querySelector(".card-seller").after(myBid);
      grid.append(card);
    }

    panel.replaceChildren(grid);
  } catch (error) {
    showMessage(
      panel,
      error instanceof Error ? error.message : "Failed to load bids.",
    );
  }
}

function showWins(panel, profile) {
  const wins = profile.wins ?? [];

  if (wins.length === 0) {
    showMessage(panel, isMe ? "You haven't won anything yet." : "No wins yet.");
    return;
  }

  const grid = document.createElement("div");
  grid.className = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3";
  grid.append(...wins.map(renderListingCard));
  panel.replaceChildren(grid);
}

loadProfilePage();

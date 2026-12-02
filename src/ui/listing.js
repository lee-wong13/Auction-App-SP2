import "../style.css";
import { getListingById, placeBid, deleteListing } from "../api/listing.js";
import { getProfile } from "../api/clients.js";
import { renderHeader } from "../ui/header.js";
import { footerHtml } from "../ui/footer.js";
import { loadProfile, saveProfile } from "../utils/storages.js";
import { highestBid, timeLeft, formatDate } from "../utils/format.js";

const ROOT = import.meta.env.BASE_URL;

const listingId = new URLSearchParams(window.location.search).get("id");

const app = document.getElementById("app");
app.append(renderHeader());

const root = document.createElement("main");
root.className = "container";

const loading = document.createElement("p");
loading.className = "loading";
loading.textContent = "Loading...";
root.append(loading);

app.append(root);
app.insertAdjacentHTML("beforeend", footerHtml());

function hasEnded(endsAt) {
  return new Date(endsAt).getTime() <= Date.now();
}

function sortBids(listing) {
  const bids = [...(listing.bids ?? [])];
  bids.sort((a, b) => b.amount - a.amount);
  return bids;
}

function buildPlaceholder() {
  const placeholder = document.createElement("span");
  placeholder.className = "placeholder";
  placeholder.textContent = "No image";
  return placeholder;
}

async function loadListing(successMessage = "") {
  if (!listingId) {
    showError("Listing not found");
    return;
  }

  try {
    const result = await getListingById(listingId);
    const listing = result.data;
    document.title = `${listing.title} · Bidly`;
    renderListing(listing, successMessage);
  } catch (error) {
    showError(
      error instanceof Error ? error.message : "Failed to load listing",
    );
  }
}

async function refreshCredits() {
  const profile = loadProfile();
  if (!profile) return;

  try {
    const updated = await getProfile(profile.name);
    saveProfile(updated);

    const credits = document.querySelector(".credits");
    if (credits) {
      credits.textContent = `${updated.credits ?? 0} cr`;
    }
  } catch {
    // If this fails we just keep showing the old credit amount
  }
}

function showError(text) {
  root.replaceChildren();

  const box = document.createElement("div");
  box.className = "page-error";
  box.textContent = text;

  const heading = document.createElement("h1");
  heading.textContent = "Something went wrong";

  const message = document.createElement("p");
  message.textContent = text;

  const backLink = document.createElement("a");
  backLink.className = "btn btn-primary";
  backLink.href = ROOT;
  backLink.textContent = "Go back to auctions";

  box.append(heading, message, backLink);
  root.append(box);
}

function renderListing(listing, successMessage = "") {
  const profile = loadProfile();
  const isOwner = profile !== null && profile.name === listing.seller?.name;
  const sellerName = listing.seller?.name ?? "Unknown seller";
  const media = listing.media ?? [];

  root.replaceChildren();

  const backLink = document.createElement("a");
  backLink.className = "backlink";
  backLink.href = ROOT;
  backLink.textContent = "← All auctions";
  root.append(backLink);

  const layout = document.createElement("div");
  layout.className = "listing-layout";
  root.append(layout);

  const mainColumn = document.createElement("div");
  mainColumn.className = "listing-main";
  layout.append(mainColumn);

  const side = document.createElement("aside");
  side.className = "listing-side";
  layout.append(side);

  if (media.length > 0) {
    mainColumn.append(image(media, listing.title));
  } else {
    mainColumn.append(buildPlaceholder());
  }
  mainColumn.append(buildDescription(listing));

  const title = document.createElement("h1");
  title.className = "listing-title";
  title.textContent = listing.title;

  side.append(
    buildTags(listing),
    title,
    buildSellerLink(sellerName),
    buildBidBox(listing, successMessage, profile, isOwner),
    buildBidHistory(listing),
  );

  if (isOwner) {
    root.append(buildDeleteDialog(listing));
  }

  function image(media, title) {
    const box = document.createElement("div");
    box.className = "listing-image";

    const img = document.createElement("img");
    img.src = media[0].url;
    img.alt = media[0].alt || title;

    box.append(img);
    return box;
  }

  function buildDescription(listing) {
    const section = document.createElement("section");
    section.className = "listing-description";

    const heading = document.createElement("h2");
    heading.textContent = "Description";

    const paragraph = document.createElement("p");
    paragraph.textContent = listing.description ?? "No description available.";

    section.append(heading, paragraph);
    return section;
  }

  function buildTags(listing) {
    const tags = document.createElement("div");
    tags.className = "tags";

    if (isOwner) {
      const mine = document.createElement("span");
      mine.className = "tag tag-mine";
      mine.textContent = "Mine";
      tags.append(mine);
    }

    for (const tag of listing.tags ?? []) {
      if (!tag) continue;
      const link = document.createElement("a");
      link.className = "tag";
      link.href = `${ROOT}?tag=${encodeURIComponent(tag)}`;
      link.textContent = `#${tag}`;
      tags.append(link);
    }
    return tags;
  }

  function buildSellerLink(sellerName) {
    const link = document.createElement("a");
    link.className = "listing-seller";
    link.href = `${ROOT}pages/profile/?name=${encodeURIComponent(sellerName)}`;

    const avatar = document.createElement("span");
    avatar.className = "avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = sellerName.charAt(0).toUpperCase();

    const text = document.createElement("span");
    const soldBy = document.createElement("span");
    soldBy.className = "muted";
    soldBy.textContent = "Sold by ";
    const name = document.createElement("b");
    name.textContent = sellerName;
    text.append(soldBy, name);

    link.append(avatar, text);
    return link;
  }

  function buildBidBox(listing, successMessage, profile, isOwner) {
    const ended = hasEnded(listing.endsAt);
    const top = highestBid(listing);
    const leader = sortBids(listing)[0]?.bidder?.name;

    const box = document.createElement("section");
    box.className = "bid-box";
    box.setAttribute("aria-label", "Bidding");

    const stats = document.createElement("div");
    stats.className = "bid-stats";

    // Left side: the price
    const left = document.createElement("div");

    const priceLabel = document.createElement("span");
    priceLabel.className = "label";
    if (ended) {
      priceLabel.textContent = "Winning bid";
    } else if (top) {
      priceLabel.textContent = "Current bid";
    } else {
      priceLabel.textContent = "Starting bid";
    }

    const amount = document.createElement("span");
    amount.className = "bid-amount";
    amount.textContent = `${top || 1} cr`;

    left.append(priceLabel, amount);

    if (leader) {
      const leaderText = document.createElement("span");
      leaderText.className = "muted small";
      leaderText.textContent = ended
        ? `Won by ${leader}`
        : `Leading: ${leader}`;
      left.append(leaderText);
    }

    const right = document.createElement("div");
    right.className = "bid-stats-right";

    const timeLabel = document.createElement("span");
    timeLabel.className = "label";
    timeLabel.textContent = ended ? "Ended" : "Time left";

    const timeValue = document.createElement("span");
    timeValue.className = "bid-time";
    timeValue.textContent = ended ? "Closed" : timeLeft(listing.endsAt);

    const dateText = document.createElement("span");
    dateText.className = "muted small";
    dateText.textContent = formatDate(listing.endsAt);

    right.append(timeLabel, timeValue, dateText);

    stats.append(left, right);
    box.append(stats);

    if (successMessage) {
      const alert = document.createElement("p");
      alert.className = "alert alert-success";
      alert.setAttribute("role", "status");
      alert.textContent = successMessage;
      box.append(alert);
    }

    const action = document.createElement("div");
    action.className = "bid-action";
    action.append(buildBidAction(listing, profile, isOwner));
    box.append(action);

    return box;
  }

  function buildBidAction(listing, profile, isOwner) {
    const box = document.createElement("div");
    box.className = "bid-action-inner";

    if (hasEnded(listing.endsAt)) {
      const note = document.createElement("p");
      note.className = "muted";
      note.textContent = "This auction has ended.";
      box.append(note);
      return box;
    }

    if (!profile) {
      const note = document.createElement("p");
      note.className = "muted";
      note.textContent = "Log in to place a bid.";

      const login = document.createElement("a");
      login.className = "btn btn-primary btn-block";
      login.href = `${ROOT}pages/auth/login.html`;
      login.textContent = "Log in to bid";

      box.append(note, login);
      return box;
    }

    if (isOwner) {
      const note = document.createElement("p");
      note.className = "owner-note";
      note.textContent = "This is your listing, so you can't bid on it.";

      const buttons = document.createElement("div");
      buttons.className = "owner-actions";

      const editLink = document.createElement("a");
      editLink.className = "btn btn-secondary";
      editLink.href = `${ROOT}pages/listing/edit/?id=${encodeURIComponent(listing.id)}`;
      editLink.textContent = "Edit listing";

      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn btn-danger";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", () => {
        document.querySelector("#delete-dialog").showModal();
      });

      buttons.append(editLink, deleteButton);
      box.append(note, buttons);
      return box;
    }

    box.append(buildBidForm(listing, profile));
    return box;
  }

  function buildBidForm(listing, profile) {
    const top = highestBid(listing);
    const minBid = top ? top + 1 : 1;

    const form = document.createElement("form");
    form.className = "bid-form";
    form.noValidate = true;

    const label = document.createElement("label");
    label.htmlFor = "bid-amount";
    label.textContent = `Your bid (min ${minBid} cr)`;

    const row = document.createElement("div");
    row.className = "bid-row";

    const input = document.createElement("input");
    input.id = "bid-amount";
    input.name = "amount";
    input.type = "text";
    input.inputMode = "numeric";
    input.autocomplete = "off";
    input.placeholder = `${minBid}`;
    input.required = true;

    const button = document.createElement("button");
    button.type = "submit";
    button.className = "btn btn-primary";
    button.textContent = "Place bid";

    row.append(input, button);

    const errorText = document.createElement("p");
    errorText.className = "alert alert-error";
    errorText.setAttribute("role", "alert");
    errorText.hidden = true;

    const creditsText = document.createElement("p");
    creditsText.className = "muted small";
    creditsText.textContent = `You have ${profile.credits ?? 0} credits. If you're outbid, you get them back.`;

    form.append(errorText, label, row, creditsText);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      errorText.hidden = true;

      const text = input.value.trim();
      const amount = Number(text);
      const credits = loadProfile()?.credits ?? 0;

      // Check the bid before sending it
      let problem = "";
      if (text === "") {
        problem = "Enter a bid amount.";
      } else if (!Number.isInteger(amount)) {
        problem = "Use whole credits, no decimals.";
      } else if (amount < minBid) {
        problem = `Bid must be at least ${minBid} cr.`;
      } else if (amount > credits) {
        problem = `You only have ${credits} cr.`;
      }

      if (problem) {
        errorText.textContent = problem;
        errorText.hidden = false;
        return;
      }

      button.disabled = true;
      button.textContent = "Placing bid…";

      try {
        await placeBid(listingId, amount);
        await refreshCredits();
        loadListing(`Your bid of ${amount} cr was placed!`);
      } catch (error) {
        errorText.textContent =
          error instanceof Error ? error.message : "Failed to place bid.";
        errorText.hidden = false;
        button.disabled = false;
        button.textContent = "Place bid";
      }
    });

    return form;
  }

  function buildDeleteDialog(listing) {
    const bidCount = listing._count?.bids ?? listing.bids?.length ?? 0;

    const dialog = document.createElement("dialog");
    dialog.id = "delete-dialog";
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
        await deleteListing(listing.id);
        const profile = loadProfile();
        window.location.href = `${ROOT}pages/profile/?name=${encodeURIComponent(profile.name)}`;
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
    return dialog;
  }

  function buildBidHistory(listing) {
    const bids = sortBids(listing);
    const ended = hasEnded(listing.endsAt);

    const section = document.createElement("section");
    section.className = "bid-history";

    const heading = document.createElement("h2");
    heading.textContent = `Bid history (${bids.length})`;
    section.append(heading);

    if (bids.length === 0) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = ended
        ? "No bids yet."
        : "No bids yet — be the first!";
      section.append(empty);
      return section;
    }

    const list = document.createElement("ol");

    bids.forEach((bid, index) => {
      const item = document.createElement("li");
      if (index === 0) {
        item.classList.add("is-leading");
      }

      const who = document.createElement("span");
      const name = document.createElement("b");
      name.textContent = bid.bidder?.name ?? "Someone";
      const when = document.createElement("span");
      when.className = "muted small";
      const prefix = index === 0 ? " · Leading · " : " · ";
      when.textContent = `${prefix}${formatDate(bid.created)}`;
      who.append(name, when);

      const bidAmount = document.createElement("b");
      bidAmount.className = "tabular";
      bidAmount.textContent = `${bid.amount} cr`;

      item.append(who, bidAmount);
      list.append(item);
    });

    section.append(list);
    return section;
  }
}

loadListing();

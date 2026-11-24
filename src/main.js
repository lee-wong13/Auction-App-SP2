import "./style.css";
import { getListings } from "./api/listing.js";
import { renderHeader } from "./ui/header.js";
import { footerHtml } from "./ui/footer.js";
import { renderListingCard } from "./components/listingCards.js";

const chipClass =
  "min-h-9 cursor-pointer rounded-full border border-line bg-white px-3.5 py-1.5 text-sm font-medium text-ink hover:border-control " +
  "aria-pressed:border-green aria-pressed:bg-green-soft aria-pressed:text-green-text";

const app = document.querySelector("#app");
app.className = "flex min-h-screen flex-col bg-bg font-sans text-ink";
app.replaceChildren();
app.append(renderHeader());
app.insertAdjacentHTML(
  "beforeend",
  `
<main class="mx-auto w-full max-w-6xl flex-1 gap-6 px-4 pt-8 pb-16">
  <section class="hero">
    <div class="hero-copy">
      <h1 class="font-display font-bold text-4xl leading-tight tracking-tight md:text-5xl">
        Find it. Bid it. Win it.
      </h1>
      <p class="max-w-xl text-lg text-muted">
        Trade what you don't need for credits. Spend them on what other Noroff students are selling.
      </p>
    </div>
    <form class="hero-search" id="search-form" role="search">
    <label for="listing-search" class="hero-search-label">Search listings</label>
    <div class="hero-search-row">
      <input id="listing-search" name="q" type="search" placeholder="Desk, monitor, bike…" autocomplete="off" class="rounded-lg border border-control bg-surface px-3 py-2 text-base placeholder:text-muted focus:border-green focus:outline-2 focus:outline-green"/>
      <button type="submit" class="btn btn-search">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path></svg>
        Search
      </button>
    </div>
  </form>
  </section>

  <section id="listings-section" class="mt-6">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
        <button class="${chipClass}" type="button" data-tag="" aria-pressed="true">All</button>
        <button class="${chipClass}" type="button" data-tag="furniture" aria-pressed="false">#furniture</button>
        <button class="${chipClass}" type="button" data-tag="tech" aria-pressed="false">#tech</button>
        <button class="${chipClass}" type="button" data-tag="books" aria-pressed="false">#books</button>
        <button class="${chipClass}" type="button" data-tag="kitchen" aria-pressed="false">#kitchen</button>
      </div>

      <label class="flex items-center gap-2 text-sm text-muted">Sort
        <select id="listing-sort"
          class="min-h-9 rounded-lg border border-control bg-white px-2 py-1 text-sm font-medium text-ink">
          <option value="newest">Newest</option>
          <option value="ending">Ending soon</option>
        </select>
      </label>
    </div>

    <p id="listing-count" class="mb-3 min-h-5 text-sm text-muted"></p>
    <div id="listing-list" class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <p class="text-muted">Loading listings...</p>
    </div>
  </section>
</main>
`,
);
app.insertAdjacentHTML("beforeend", footerHtml());

const listingList = document.querySelector("#listing-list");
const listingSearch = document.querySelector("#listing-search");
const listingSort = document.querySelector("#listing-sort");
const listingCount = document.querySelector("#listing-count");
const chips = document.querySelectorAll("[data-tag]");

let allListings = [];
let currentTag = "";

const tagFromUrl = new URLSearchParams(window.location.search).get("tag");
if (tagFromUrl) {
  currentTag = tagFromUrl;
  chips.forEach((chip) => {
    const pressed = chip.dataset.tag === tagFromUrl;
    chip.setAttribute("aria-pressed", String(pressed));
  });
}

function showMessage(text) {
  const message = document.createElement("p");
  message.className =
    "col-span-full rounded-xl bg-surface p-8 text-center text-muted";
  message.textContent = text;
  listingList.replaceChildren(message);
}

function renderListings(listings) {
  listingCount.textContent = `${listings.length} auction${listings.length === 1 ? "" : "s"}`;

  if (listings.length === 0) {
    showMessage("No listings found.");
    return;
  }

  listingList.replaceChildren(...listings.map(renderListingCard));
}

function searchListings(query) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    renderListings(allListings);
    return;
  }

  renderListings(
    allListings.filter((listing) => {
      const searchableText = [
        listing.title,
        listing.description ?? "",
        ...(listing.tags ?? []),
        listing.seller?.name ?? "",
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(normalizedQuery);
    }),
  );
}

async function renderHome() {
  listingCount.textContent = "";
  showMessage("Loading listings...");

  try {
    const result = await getListings(currentTag, listingSort.value);
    allListings = result.data;
    searchListings(listingSearch.value);
  } catch (error) {
    showMessage(
      error instanceof Error ? error.message : "Failed to load listings.",
    );
  }
}

void renderHome();

listingSearch.addEventListener("input", () =>
  searchListings(listingSearch.value),
);

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.setAttribute("aria-pressed", "false"));
    chip.setAttribute("aria-pressed", "true");
    currentTag = chip.dataset.tag;
    void renderHome();
  });
});

listingSort.addEventListener("change", () => void renderHome());

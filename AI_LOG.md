# AI LOG

## 09.11.2026

Prompt: Can you help me brainstorming with this project and where I should begin first?

Why I asked
The brief covers a lot (auth, listings, bidding, profiles, planning documents and design), and I wasn't sure which order to work in. I wanted a plan where each step builds on the one before, so I wouldn't start coding before the basics were in place.

Suggestion:

A step-by-step build order, where each step should work on its own before moving on:

1. Planning first: target group, user stories, a Kanban board, a style guide and Figma prototypes (mobile first).
2. Setup: Vite project, CSS framework, deploy to GitHub Pages early.
3. API helper: one shared fetch function, tested by logging listings in the console.
4. Show listings: cards and search, working without login.
5. Authentication: register, login (token and API key), logout.
6. Single listing and bidding.
7. Create, edit and delete listings.
8. Profile: credits, avatar, listings and wins.
9. Polish: loading and error states, responsive layout, accessibility, README.

WhatS I did:

- I followed the planning phase first: I wrote the target group and persona, user stories, a Kanban board, a Gantt chart for my 5-week deadline, a style guide, wireframes and high-fidelity designs before writing any code.
- I used the build order to structure my Kanban milestones and Gantt chart.
- I changed the order where it suited me better. I built the home page before register, because it's public and easier to test, and I left deployment for later instead of doing it during setup.

Claude

## 19.11.2026

Prompt: Why the link on the button doesn't go to signup page?

Suggestion:

- The path didn't match where the file is.

What I did:

- I checked the real folder and file of my register page and fixed the href on the btn to match.

CoPilot

## 19.11.2026

Prompt: I tried to signup but it shows no response, why?

Suggestion:

- Find the line that crashes. My submit handler started with error = null;, but there is no variable called error anywhere in my code. JavaScript modules run in strict mode, so assigning to a variable that was never declared throws a ReferenceError. The handler stopped on that line, so registerUser() was never called.

Fixed:

- I removed error = null. Error hasn't been declared. So I fixed it by using
  formError.textContent = "";
  formError.classList.add("hidden");

CoPilot

## 22.11-2026

Prompt: Why the style of the search btn doesn't change?

Suggestions:

1. The class had no rule. In main.js the button has the class btn-search, but style.css had no .btn-search rule, so that class did nothing.
2. .btn overrode the border. My shared .btn rule sets border: 1px solid transparent. Rules in style.css beat Tailwind utilities in this setup, so the transparent border won over the border-control utility on the button.
3. The background matched the page. bg-bg is white (--color-bg: #ffffff), the same as the page behind it, so with an invisible border the button blended in.

Fixed:

- I added a .btn-search rule to style.css after .btn, so it overrides the transparent border:

css
.btn-search {
border-color: var(--color-control);
background: var(--color-bg);
color: var(--color-ink);
}

.btn-search:hover {
background: var(--color-surface);
}

CoPilot

## 22.11.2026

Promtp: Why can't the img be more in the center?

Fixed:

- .card-image img is already ruled by object-center in style.css, it's default, if some images still lok off-center, that's just where the subject sits within the photo itself.

Claude

## 22.11.2026

Prompt: Why my badge doesn't show?

Fixed:

- The badge wasn't showing because of invalid Tailwind classes in style.css: font-1xs, font-500, and line-height-16px don't exist, and in Tailwind v4 an unknown class inside @apply breaks the entire CSS build — so no styles were being generated at all.

## 22.11.2026

Prompt: Why the footer wasn't fetch to the home page?

Fixed:

- Two things went wrong:

1. In main.js you had <footer class="${footerHtml()}"> — that stuffs the footer's entire HTML string into a class attribute, so it rendered as an empty element.
2. In style.css this rule was hiding the footer on any screen wider than 640px.

CoPilot

## 22.11.2026

Prompt: When I click to see a single listing why doesn't it open a clicked object?

Fixed:

- cards linked to /listing/?id.., but the page lives at /pages/listing/index.html. So Vite couldn't find /listing/ and fell back to the home page.

Claude

## 24.11.2026

Prompt: Why the user doesn't grant 1,000 credits after registered?

Fixed:

- The Noroff API automatically gives every newly registered account 1000 credits on the server. Your signup page even says so. The real problem was the login flow never successfully fetched them:

1. createApiKey() was called in login.js but never imported, so first-ever logins crashed with createApiKey is not defined. So createApiKey() was imported so first-time logins can create api key
2. getProfile(email) passed the email, but the API's profile endpoint takes the username (/auction/profiles/<name>), so it 404'd. The session then only had the login response — which contains no credits field — and the header showed 0 cr. Keeping the login response and calling getProfile(user.name), then the header refresh that auto-correct stale cached profile. (I used email intead of name)

## 24.11.2026

Prompt: I changed path for + New Listing btn but it doesn't go to the page, why?

Fixed:

- Every page under pages/ must be linked with the pages/ prefix.

CoPilot

## 01.12.2026

Prompt: What could be the problem that when I clicked on Edit btn on my own listing and it doesn't take me to an edit page.

Fixed:

- Same problem as other, path.

## 09.12.2026

Prompt: I have now deployed, does it take time for everything to show on website?
After deploying to GitHub, the website didn't look like my project, just a plain text. The styling and most pages were missing, and I didn't know if I just had to wait or if something was wrong.

Suggestions:
It checked my repository and explained that waiting wouldn't help, because GitHub Pages normally updates within 1–2 minutes. The real problem was that GitHub was publishing my source code without building it:

1. No build step. The browser can't use @import "tailwindcss" or CSS imports in JavaScript on its own. Vite has to build the project into a dist folder first.
2. Only one page was built. My vite.config.js didn't list my pages, so npm run build only built index.html and left out the other 7 pages.
3. Wrong base path. base: "./" made links break on pages inside folders, and paths starting with /src/ pointed to the wrong place on GitHub Pages.

How I fix:

- I replaced my vite.config.js, add the workflow file and set Setting -> Pages -> Sources to GitHub page
- My first push didn't start the workflow. I had named the folder .github/workflow instead of .github/workflows, so GitHub didn't find it. I renamed the folder and pushed again.
- I followed the deployment in the Actions tab and checked the live site when it had a green tick.

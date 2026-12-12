# bidly.

A credit-based auction website for Noroff students. Users can list items they don't need, bid on what other students are selling, and keep track of their listings, bids, and wins.

Built as Semester Project 2 at Noroff (Frontend Dev, fall 2026) using the Noroff Auction API

Live site: https://lee-wong13.github.io/Auction-App-SP2/

## Features:

Everyone can:

- Browse active auctions on the home page
- Search listings by title
- Filter listing by tag and sort them
- View a single listing with its image, description, seller, current bid, bid history and time left

### Registered users can:

- Sign up with a @stud.noroff.no email and start with 1,000 credits
- Log in and log out
- See their credits in the header
- Place bids on other users' listings
- Create a listing with title, description, tags, images and an end date
- Edit or delete their own listings
- View profiles with listings, bids and wins
- Edit their own avatar, banner and bio

### Built with:

- HTML, CSS and vanilla JavaScript
- Vite for dev server and build
- Tailwind CSS v4. with the colours and fonts from my style guide in @theme
- Noroff Auction API V2
- GitHub Actions and GitHub Pages for deployment

## Project Structure

├── index.html # Home page
├── pages/
│ ├── auth/ # Login and sign-up pages
│ ├── listing/ # Single listing, plus create/ and edit/
│ └── profile/ # Profile, plus edit/
├── src/
│ ├── api/ # Fetch functions for auth, listings and profiles
│ ├── components/ # Reusable parts, like the listing card
│ ├── ui/ # Code for each page, header and footer
│ ├── utils/ # Storage and formatting helpers
│ ├── main.js # Home page script
│ └── style.css # Tailwind theme and shared styles
├── public/ # Favicon and icons
└── vite.config.js # Vite setup, with every page listed for the build

## Planning and Design

- Kanban Board: https://github.com/users/lee-wong13/projects/8
- Gantt chart: https://github.com/users/lee-wong13/projects/8/views/4
- Style guide and Wireframe: https://www.figma.com/design/x4csTm85uT0vRqJKzWxBYx/bidly.?node-id=0-1&t=J2VQyUDfNB8cbhVB-1

## AI Usage:

I used Claude (Anthropic) and CoPilot as a helper during planning, debugging and deployment: to explain errors, review my code and suggest fixes. I wrote the code myself, my JS2 project could be reference for this project. Each use is described in my AI log: [AI LOG](https://github.com/lee-wong13/Auction-App-SP2/blob/main/AI_LOG.md)

Author:
Smile · [GitHub: lee-wong13](https://github.com/lee-wong13)

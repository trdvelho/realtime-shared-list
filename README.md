# 🛒 Shared Groceries

A real-time collaborative grocery list app built with **Ionic/Angular** and **Firebase**.

## Features

- **Create & Manage Lists** — Instantly create named grocery lists, rename them inline, or delete them
- **Real-Time Sync** — All changes sync live via Firebase Firestore, so everyone sees updates instantly
- **Personal Lists** — Firebase Anonymous Authentication gives each user their own private set of lists
- **Check Off Items** — Tap items to mark them as done; add or remove items with a single tap
- **Share Lists** — Copy a shareable link to your clipboard to send to others
- **Bilingual (EN / FR)** — Toggle between English and Quebec French with a single click; preference is saved locally

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Ionic 7](https://ionicframework.com/) + [Angular 16](https://angular.io/) |
| Backend | [Firebase Firestore](https://firebase.google.com/docs/firestore) (real-time database) |
| Auth | Firebase Anonymous Authentication |
| Language | TypeScript |
| Styling | SCSS |

## Getting Started

### Prerequisites

- **Node.js** v20.19+ or v22.12+ (use `nvm use 22` if you have nvm)
- **Ionic CLI** (`npm i -g @ionic/cli`)

### Install & Run

```bash
# Install dependencies
npm install

# Start the dev server
ionic serve
```

The app will be available at [http://localhost:8100](http://localhost:8100).

## Project Structure

```
src/app/
├── home/                  # Home page — list creation, overview, language toggle
├── list/                  # List page — item management, sharing
└── services/
    ├── grocery.service.ts # Firestore CRUD for lists & items
    └── i18n.service.ts    # Lightweight EN/FR translation service
```

## License

MIT

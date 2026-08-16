# HouseHunt

HouseHunt is a deployable rental-property discovery and management demo built with React, TypeScript, TanStack Start, Tailwind CSS and Netlify.

## Features

- Responsive property browsing
- Search, location, type, price and amenity filters
- Property detail pages
- Favorites
- Tour/booking requests
- Tenant, landlord and admin dashboards
- Local demo authentication
- Property listing management
- Listing approval/rejection
- Persistent browser storage with `localStorage`
- Netlify-ready TanStack Start deployment
- No external database or API credentials required

## Tech stack

- React
- TypeScript
- TanStack Start / Router / Query
- Vite
- Tailwind CSS v4
- Netlify

## Demo accounts

The app works immediately after deployment. No environment variables or backend setup are required.

- Tenant: `tenant@househunt.demo` / `HouseHunt123!`
- Landlord: `landlord@househunt.demo` / `HouseHunt123!`
- Admin: `admin@househunt.demo` / `HouseHunt123!`

The "Continue with Google (demo)" button creates a local demo tenant account. It is intentionally not a real Google OAuth integration because this version has no external authentication provider.

## Local setup

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Preview the production client:

```bash
npm run preview
```

Type-check:

```bash
npx tsc --noEmit
```

## Deployment to Netlify

This repository includes the official Netlify TanStack Start Vite plugin and `netlify.toml`.

Netlify settings:

- Build command: `npm run build`
- Publish directory: `dist/client`

### GitHub + Netlify

1. Push the project to a GitHub repository.
2. In Netlify, choose **Add new project → Import an existing project**.
3. Select the GitHub repository.
4. Use `npm run build` as the build command.
5. Use `dist/client` as the publish directory.
6. Deploy.

No environment variables are required.

## Data and authentication

This standalone version deliberately does not depend on a hosted database or authentication service. Demo data is bundled with the application, and account/favorite/booking/listing changes are persisted in the browser's `localStorage`.

This makes the project suitable for a fully self-contained portfolio/demo deployment. For a production multi-user marketplace, replace the local data layer with a real backend later.

## Project structure

```text
HouseHunt/
├── src/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   │   ├── app-data.ts
│   │   └── properties.ts
│   └── routes/
├── .env.example
├── .gitignore
├── netlify.toml
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## License

This project is intended as a portfolio/project demonstration.

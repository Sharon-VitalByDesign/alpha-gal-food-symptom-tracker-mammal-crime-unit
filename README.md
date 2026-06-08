# Mammal Crime Unit

A mobile-friendly React/TypeScript static web app for tracking food intake, symptoms, medications, photos, delayed timing windows, and derived food-exposure attributes. It is intended as an observation and reporting tool, not a diagnostic or medical-advice product.

## Privacy Model

- The deployed demo stores entries only in the visitor's browser using `localStorage`.
- No account, backend, database, analytics service, API key, or server upload is included.
- New visitors start with a blank app.
- Fictional sample data appears only after clicking **Load Sample Data**.
- Visitors can remove their browser data with **Delete All Local Data**.

## Medical Disclaimer

This app does not diagnose, treat, or prevent any medical condition. It can help organize observations for a clinician, but it is not a substitute for professional medical advice or emergency care.

## Local Development

This project is currently a static app. It uses local vendored browser runtime files in `vendor/`, so there is no install step.

Run a local static server from the project root:

```sh
python3 -m http.server 4173
```

Then open:

```text
http://localhost:4173
```

If `python3` is unavailable, any static file server works.

## Build

There is no compile build step in the current static version. The deployable files are:

- `index.html`
- `src/app.tsx`
- `src/styles.css`
- `vendor/react.development.js`
- `vendor/react-dom.development.js`
- `vendor/babel.min.js`
- `vercel.json`

## Vercel Deployment

1. Push this project to a Git repository.
2. Import the repository in Vercel.
3. Use these project settings:
   - Framework Preset: `Other`
   - Build Command: leave blank
   - Output Directory: leave blank / project root
   - Install Command: leave blank
4. Deploy.

`.vercelignore` excludes generated screenshots and working files from deployment.

## Pre-Deploy Checklist

- Open the app in a fresh/private browser and confirm the dashboard is blank.
- Confirm **Load Sample Data** loads only fictional demo entries.
- Confirm **Delete All Local Data** clears entries.
- Confirm Doctor Dossier contains no jokes and no personal context.
- Confirm no screenshots or private files are committed.
- Confirm there are no API keys, tokens, backend URLs, or analytics scripts.

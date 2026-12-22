# Lead Finder

Next.js app in `frontend/`. Reads `frontend/src/data/leads.json`; nothing is saved.

## One-time setup

1. Jenkins: create the pipeline job `lead-finder` pointing at this repo
2. Jenkins: add the secret file credential `lead-finder-env` from `.env.example`
3. SonarQube: create the project `lead-finder` and the webhook back to Jenkins
4. Reverse proxy: `/lead-finder` to `lead-finder-web:3000`, keep the path

# Prep Quest

A jelly-animated daily study tracker for **CAT 2027** (3 h weekdays, 6 h weekends, Dec 2026 – Nov 2027).

- **Today** – the day's planned topics, a target-hours ring, quick hour logging per subject, a reading-comprehension check-off, and the next 7 days
- **Calendar** – heatmap of met / short / missed days; tap any day to log it
- **Syllabus** – 71 topics tagged Common / Bank / CAT with status, confidence, questions practised and accuracy
- **Mocks** – log CAT / IBPS / RRB mocks and see percentile trends
- **Stats** – adherence, hours by subject, syllabus progress, road map, July balance checkpoint, sync and backup

Works on phone and desktop, and can be installed as an app (PWA: Add to Home Screen).

## Sync across devices

Data is saved on each device and synced through `/api/sync` to an Upstash Redis store.
Connect **Upstash for Redis** in the Vercel project (Storage → Marketplace). The function reads
`KV_REST_API_URL`/`KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`.
Without it, the app still works offline on each device, with JSON export and import.

To link a second device, copy the sync code from **Stats → Sync & backup** and paste it on the other device.

## Develop

```bash
npm install
npm run dev
```

The day plan lives in `src/data/plan.json`, which is generated from the Excel tracker.

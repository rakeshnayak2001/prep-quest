# Prep Quest

A daily study tracker and free prep kit for **CAT 2027**, with a CMAT 2027 sprint up to ~11 Feb 2027 (about 24 h a week: 3 h Mon/Tue/Thu/Fri, a light 1.5 h Wednesday, 6 h Saturday, 5 h Sunday).

- **Today** – spaced-revision reminders (day 3, 10, 30 after finishing a topic), the day's planned topics, a target-hours ring, quick hour logging per subject, a reading-comprehension check-off, and the next 7 days
- **Calendar** – heatmap of met / short / missed days; tap any day to log it
- **Syllabus** – 50 CAT topics with video, warm-up and CAT PYQ links, status, confidence, questions practised and accuracy
- **Mocks** – log CAT mocks and sectionals, percentile trends, and marks lost by reason (concept, silly, time, misread, guess, skip)
- **Kit** – free replacements for each part of a paid course, free mocks and PYQs, which single mock series to buy, the mock-analysis routine, and an error log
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

The day plan lives in `src/data/plan.json`. Rebuild it with `python3 scripts/build_plan.py` (pace, mock days and phases are set at the top of that script).

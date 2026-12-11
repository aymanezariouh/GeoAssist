# 14 — Prepare the YouCode presentation

## Suggested 45-minute order

1. **10 minutes: problem and architecture.** State the client/technician roles, five collections, JWT boundary, and Nador geography. Show the editable implementation class diagram.
2. **10 minutes: code tour.** Trace login → middleware → site/report route → transaction → `$geoNear` → statistics pipeline. Explain `req.params`, `req.query`, and `req.body` with actual routes.
3. **20 minutes: live scenario.** Start from seeded data. Client creates a site and breakdown, finds an available technician, assigns; technician accepts, starts, adds a note, completes; client sees resolved status and sector statistics. Show rejection and reassignment if time permits. Keep a second technician ready.
4. **5 minutes: questions and honest limits.** Explain isolated tests and browser screenshot. Mention that the source PDF was unavailable locally and Docker Desktop was unavailable during this verification; a local replica set and actual HTTP/browser tests were used instead.

## Before entering the room

Run the commands in the root README. Check MongoDB primary, API `/api/health`, browser login, map marker, and statistics. Keep a terminal on `npm run test:integration --workspace=backend` and the report in `test-result/`. Do not show `.env`, tokens, passwords, or unrelated personal data.

## Questions to rehearse

- Why does the JWT hold `userId` and role? Which checks still query MongoDB?
- What is the difference between a site and a breakdown's copied location?
- Why does `$geoNear` need a `2dsphere` index and start the pipeline?
- What does a MongoDB transaction protect during assignment?
- Why is 30 + 90 averaged as 60 even with an open report?
- What happens when geolocation permission or map tiles fail?
- Why can React's route guard never replace Express authorization?

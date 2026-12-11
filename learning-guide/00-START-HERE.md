# Start here

This guide is for rebuilding GeoAssist without copying an AI answer. Read chapters 01–13 in order, run the exercises in chapter 15 in a separate practice folder, then use chapter 14 to prepare the YouCode presentation. Keep this repository as a reference after attempting each exercise.

## Your first run

Follow the root README to start a MongoDB replica set, configure private environment variables, seed sectors/users/demo records, and run backend and frontend. Check `/api/health`, sign in as a seeded client, and complete one report-to-mission flow. Never put passwords or a JWT secret in a committed file or screenshot.

## Suggested study loop

For each chapter: explain the data flow aloud, trace the named files, retype the small snippet in your practice project, run one test, then write down the bug you hit and how you diagnosed it. The most important concepts are props and callbacks, immutable React state, effects, `fetch`, middleware order, JWT identity, Mongoose references/populate, GeoJSON order, transactions, and aggregation.

The older `frontend/LEARNING_TASKS.md` records earlier exercises and may describe features that this implementation has since completed. Use this guide and the code as the current reference.

## Evidence and limits

The source of truth for implementation is `backend/src` and `frontend/src`; the verification record is `test-result/FINAL-TEST-REPORT.md`. Jira GEO-7 through GEO-18 and GEO-30/GEO-44 supplied acceptance criteria. The original PDF/cahier des charges was not present locally, so chapter 14 tells you how to discuss that limit honestly.

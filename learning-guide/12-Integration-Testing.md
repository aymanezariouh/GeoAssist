# 12 — Integration testing

1. **What:** `backend/tests/integration.test.js` sends real HTTP requests to the Express app against an isolated MongoDB replica set database. `frontend/tests/browser.test.js` drives Chrome through login, refresh, role guard, map, and mobile layout.
2. **Why:** A unit test cannot prove route middleware, transactions, geospatial indexes, and browser session restoration work together.
3. **How:** Each test creates a uniquely named database, inserts dedicated records, starts an API server on a free port, performs actions, asserts responses, then drops only that test database.
4. **Prerequisites:** Node's test runner, assertions, async/await, HTTP, MongoDB replica set, and controlled test data.
5. **Files:** Both `tests/*.test.js`, `backend/src/app.js`, `test-result/FINAL-TEST-REPORT.md`, `test-result/mobile-client.png`.
6. **Steps:** Start replica set → run backend HTTP test → inspect failures → run Chrome browser test → run Vite production build → save exact commands/results. Never point tests at an existing project database.
7. **Snippet:** `assert.equal((await Breakdown.findById(breakdown._id)).status, "pending", "transaction must roll back");` proves a failed assignment did not leave a partial state.
8. **Data flow:** Tests create users/sectors directly as fixtures, but exercise actual routes for login, site/report/mission actions. Browser test goes through the same API with a real Vite page and checks `localStorage` indirectly by reloading.
9. **Alternative:** Postman collections are useful exploratory checks; repeatable automated tests are better for regression. A production deployment still needs a separate environment test.
10. **Mistakes:** Testing only controller functions, forgetting to wait for indexes, sharing a database with user data, ignoring cleanup on failure, or claiming a browser test passed when only the build passed.
11. **Debug:** Read the first failed HTTP method/path and returned JSON; inspect MongoDB state after the action; run the single test script again only after fixing the specific cause.
12. **Practice:** Keep assertions tied to business rules: 401/403/404/409, ownership, valid transitions, distance, and statistics. Report unexecuted checks honestly.
13. **Docs/search:** [Node test runner](https://nodejs.org/api/test.html), [Playwright](https://playwright.dev/docs/intro), [MongoDB transactions](https://www.mongodb.com/docs/manual/core/transactions/). Search `Node test isolated MongoDB database`.
14. **Exercise:** Add an assertion that a technician outside the selected radius cannot claim and the breakdown stays pending.
15. **Teacher question:** What does the browser test prove that the backend HTTP test cannot, and vice versa?

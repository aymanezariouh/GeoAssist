import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import User from "../src/models/User.schema.js";
import Site from "../src/models/Site.schema.js";
import Sector from "../src/models/sector.schema.js";
import Breakdown from "../src/models/breakdown.schema.js";
import Mission from "../src/models/missionSchema.js";

test("real HTTP workflow against an isolated MongoDB replica set database", async (t) => {
  const dbName = `geoassist_test_${Date.now()}_${process.pid}`;
  const mongoBase = process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27018";
  process.env.JWT_SECRET = `integration-${Date.now()}-${Math.random()}`;
  process.env.JWT_EXPIRES_IN = "1h";
  let server;
  try {
    await mongoose.connect(`${mongoBase}/${dbName}?replicaSet=rs0`, { serverSelectionTimeoutMS: 5000 });
    await Promise.all([User.init(), Site.init(), Sector.init(), Breakdown.init(), Mission.init()]);
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    const base = `http://127.0.0.1:${server.address().port}/api`;
    const request = async (path, token, method = "GET", body) => {
      const response = await fetch(`${base}${path}`, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body === undefined ? {} : { "Content-Type": "application/json" }) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
      return { status: response.status, data: await response.json() };
    };
    const expectStatus = async (path, token, method, body, status) => {
      const result = await request(path, token, method, body);
      assert.equal(result.status, status, `${method} ${path}: ${JSON.stringify(result.data)}`);
      return result.data;
    };
    const password = `test-${Date.now()}`;
    const passwordHash = await bcrypt.hash(password, 4);
    const [client1, client2, tech1, tech2] = await User.create([
      { name: "Test Client One", email: "client.one@integration.test", passwordHash, role: "client" },
      { name: "Test Client Two", email: "client.two@integration.test", passwordHash, role: "client" },
      { name: "Test Tech One", email: "tech.one@integration.test", passwordHash, role: "technician" },
      { name: "Test Tech Two", email: "tech.two@integration.test", passwordHash, role: "technician" },
    ]);
    const polygon = { type: "Polygon", coordinates: [[[-3, 35], [-2, 35], [-2, 36], [-3, 36], [-3, 35]]] };
    const sector = await Sector.create({ code: "TEST", name_fr: "Test sector", name_ar: "Test", geometry: polygon, anchor: { type: "Point", coordinates: [-2.93, 35.17] } });
    const health = await expectStatus("/health", null, "GET", undefined, 200);
    assert.equal(health.status, "ok");
    const login = async (email) => (await expectStatus("/auth/login", null, "POST", { email, password }, 200)).token;
    const clientToken = await login("CLIENT.ONE@INTEGRATION.TEST");
    const otherClientToken = await login(client2.email);
    const techToken = await login(tech1.email);
    const secondTechToken = await login(tech2.email);
    assert.equal((await expectStatus("/auth/me", techToken, "GET", undefined, 200)).user.role, "technician");
    await expectStatus("/sites", null, "GET", undefined, 401);
    await expectStatus("/sites", "bad.token.value", "GET", undefined, 401);
    await expectStatus("/sites", jwt.sign({ userId: client1.id, role: "client", exp: 1 }, process.env.JWT_SECRET), "GET", undefined, 401);
    await expectStatus("/sites", techToken, "GET", undefined, 403);
    await expectStatus("/auth/login", null, "POST", { email: client1.email, password: "wrong" }, 401);
    const malformed = await fetch(`${base}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{invalid" });
    assert.equal(malformed.status, 400, "malformed JSON must not reach the controller");
    assert.equal((await malformed.json()).error, "Invalid JSON body");
    const point = { type: "Point", coordinates: [-2.93, 35.17] };
    await expectStatus("/sites", clientToken, "POST", { name: "Bad", address: "Bad", sector: sector.id, location: { type: "Point", coordinates: [35.17, -200] } }, 400);
    const site = (await expectStatus("/sites", clientToken, "POST", { name: "Test site", address: "Nador", sector: sector.id, location: point }, 201)).site;
    const disposableSite = (await expectStatus("/sites", clientToken, "POST", { name: "Disposable site", address: "Nador", sector: sector.id, location: point }, 201)).site;
    await expectStatus(`/sites/${disposableSite._id}`, clientToken, "DELETE", undefined, 200);
    await expectStatus(`/sites/${site._id}`, otherClientToken, "GET", undefined, 404);
    await expectStatus(`/sites/${site._id}`, clientToken, "PATCH", { name: "Updated test site" }, 200);
    await expectStatus("/breakdowns", otherClientToken, "POST", { title: "Not owned", description: "Attempt", site: site._id }, 404);
    const breakdown = (await expectStatus("/breakdowns", clientToken, "POST", { title: "Test breakdown", description: "Needs repair", site: site._id }, 201)).breakdown;
    assert.deepEqual(breakdown.location.coordinates, point.coordinates);
    await expectStatus(`/sites/${site._id}`, clientToken, "DELETE", undefined, 409);
    await expectStatus(`/breakdowns/${breakdown._id}`, otherClientToken, "GET", undefined, 404);
    await expectStatus(`/breakdowns/${breakdown._id}/notes`, clientToken, "POST", { text: "Please inspect" }, 201);
    await expectStatus(`/breakdowns/${breakdown._id}/notes`, clientToken, "POST", { text: "x".repeat(1001) }, 400);
    await expectStatus(`/breakdowns/${breakdown._id}/notes`, otherClientToken, "POST", { text: "No access" }, 404);
    await expectStatus("/technicians/location", techToken, "PATCH", { coordinates: point.coordinates }, 200);
    await expectStatus("/technicians/location", secondTechToken, "PATCH", { coordinates: [-2.931, 35.17] }, 200);
    await expectStatus("/technicians/availability", techToken, "PATCH", { availability: true }, 200);
    await expectStatus("/technicians/availability", secondTechToken, "PATCH", { availability: true }, 200);
    const farSite = (await expectStatus("/sites", clientToken, "POST", { name: "Far test site", address: "Nador", sector: sector.id, location: { type: "Point", coordinates: [-2.8, 35.17] } }, 201)).site;
    const farBreakdown = (await expectStatus("/breakdowns", clientToken, "POST", { title: "Far breakdown", description: "Outside one km", site: farSite._id }, 201)).breakdown;
    const nearby = await expectStatus(`/breakdowns/${breakdown._id}/technicians`, clientToken, "GET", undefined, 200);
    assert.equal(nearby.technicians.length, 2);
    const withinOneKm = (await expectStatus("/technicians/nearby-breakdowns?radiusKm=1", techToken, "GET", undefined, 200)).breakdowns;
    assert.deepEqual(withinOneKm.map((item) => item._id), [breakdown._id]);
    await expectStatus("/missions/claim", techToken, "POST", { breakdownId: farBreakdown._id, radiusKm: 1 }, 409);
    assert.equal((await Breakdown.findById(farBreakdown._id)).status, "pending");
    await expectStatus("/technicians/nearby-breakdowns?radiusKm=100", techToken, "GET", undefined, 400);
    const failedAssignment = await expectStatus("/missions", clientToken, "POST", { breakdownId: breakdown._id, technicianId: new mongoose.Types.ObjectId().toString() }, 409);
    assert.ok(failedAssignment.error);
    assert.equal((await Breakdown.findById(breakdown._id)).status, "pending", "transaction must roll back");
    const mission = (await expectStatus("/missions", clientToken, "POST", { breakdownId: breakdown._id, technicianId: tech1.id }, 201)).mission;
    await expectStatus(`/missions/${mission._id}/complete`, techToken, "PATCH", undefined, 409);
    await expectStatus(`/missions/${mission._id}/accept`, secondTechToken, "PATCH", undefined, 409);
    await expectStatus(`/missions/${mission._id}/accept`, techToken, "PATCH", undefined, 200);
    await expectStatus(`/missions/${mission._id}/start`, techToken, "PATCH", undefined, 200);
    await expectStatus(`/missions/${mission._id}/complete`, techToken, "PATCH", undefined, 200);
    await expectStatus(`/breakdowns/${breakdown._id}/notes`, clientToken, "POST", { text: "Too late" }, 404);
    const refreshed = await expectStatus(`/breakdowns/${breakdown._id}`, clientToken, "GET", undefined, 200);
    assert.equal(refreshed.breakdown.status, "resolved");
    assert.equal(refreshed.breakdown.history.at(-1).status, "resolved");
    assert.ok(refreshed.breakdown.history.some((entry) => entry.status === "accepted"));
    assert.equal((await expectStatus("/missions", clientToken, "GET", undefined, 200)).missions[0].status, "completed");
    const secondBreakdown = (await expectStatus("/breakdowns", clientToken, "POST", { title: "Reject me", description: "Second task", site: site._id }, 201)).breakdown;
    const rejectedMission = (await expectStatus("/missions", clientToken, "POST", { breakdownId: secondBreakdown._id, technicianId: tech1.id }, 201)).mission;
    await expectStatus(`/missions/${rejectedMission._id}/reject`, techToken, "PATCH", undefined, 200);
    const rejectedBreakdown = await Breakdown.findById(secondBreakdown._id);
    assert.equal(rejectedBreakdown.status, "pending");
    assert.ok(rejectedBreakdown.history.some((entry) => entry.status === "rejected"));
    await expectStatus("/missions", clientToken, "POST", { breakdownId: secondBreakdown._id, technicianId: tech2.id }, 201);
    const claimable = (await expectStatus("/breakdowns", clientToken, "POST", { title: "Claim me", description: "Nearby task", site: site._id }, 201)).breakdown;
    await expectStatus("/missions/claim", techToken, "POST", { breakdownId: claimable._id, radiusKm: 1 }, 201);
    assert.equal((await Breakdown.findById(claimable._id)).status, "assigned");
    const raceBreakdown = (await expectStatus("/breakdowns", clientToken, "POST", { title: "Concurrent assignment", description: "One winner", site: site._id }, 201)).breakdown;
    const [raceTech1, raceTech2] = await User.create([
      { name: "Race tech one", email: "race.one@integration.test", passwordHash, role: "technician", techDetails: { availability: true, lastGeoJSON: point } },
      { name: "Race tech two", email: "race.two@integration.test", passwordHash, role: "technician", techDetails: { availability: true, lastGeoJSON: point } },
    ]);
    const raceResults = await Promise.all([raceTech1, raceTech2].map((technician) => request("/missions", clientToken, "POST", { breakdownId: raceBreakdown._id, technicianId: technician.id })));
    assert.deepEqual(raceResults.map((result) => result.status).sort(), [201, 409], JSON.stringify(raceResults));
    assert.equal(await Mission.countDocuments({ breakdown: raceBreakdown._id }), 1);
    const now = new Date();
    const statisticsSector = await Sector.create({ code: "STATS", name_fr: "Statistics sector", name_ar: "Stats", geometry: polygon, anchor: { type: "Point", coordinates: [-2.93, 35.17] } });
    const sampleSector = statisticsSector._id;
    await Breakdown.create([
      { title: "30 minutes", description: "Stats", site: site._id, client: client1._id, sector: sampleSector, location: point, status: "resolved", createdAt: new Date(now - 120 * 60000), resolvedAt: new Date(now - 90 * 60000) },
      { title: "90 minutes", description: "Stats", site: site._id, client: client1._id, sector: sampleSector, location: point, status: "resolved", createdAt: new Date(now - 120 * 60000), resolvedAt: new Date(now - 30 * 60000) },
      { title: "Open stats", description: "Stats", site: site._id, client: client1._id, sector: sampleSector, location: point, status: "pending", createdAt: new Date(now - 120 * 60000) },
    ]);
    const stats = await expectStatus(`/statistics/sectors?start=${now.toISOString().slice(0, 10)}`, clientToken, "GET", undefined, 200);
    const statisticsRow = stats.statistics.find((row) => String(row.sectorId) === String(sampleSector));
    assert.equal(statisticsRow.total, 3);
    assert.equal(statisticsRow.completed, 2);
    assert.equal(statisticsRow.averageMinutes, 60);
    assert.equal((await expectStatus("/statistics/sectors", otherClientToken, "GET", undefined, 200)).statistics.length, 0);
    await expectStatus("/statistics/sectors?start=bad", clientToken, "GET", undefined, 400);
    assert.equal((await expectStatus(`/breakdowns?status=resolved&sector=${sampleSector}`, clientToken, "GET", undefined, 200)).breakdowns.length, 2);
    await Sector.updateOne({ _id: sector._id }, { $set: { active: false } });
    assert.equal((await expectStatus("/sectors", null, "GET", undefined, 200)).sector.some((item) => item._id === sector.id), false);
    await expectStatus("/sites", clientToken, "POST", { name: "Inactive sector site", address: "Nador", sector: sector.id, location: point }, 404);
    await expectStatus("/breakdowns", clientToken, "POST", { title: "Inactive sector report", description: "Not allowed", site: site._id }, 409);
    t.diagnostic("HTTP workflow, ownership, JWT, transaction rollback, geospatial search, notes, history, and statistics passed");
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (mongoose.connection.readyState === 1 && mongoose.connection.db.databaseName === dbName) await mongoose.connection.db.dropDatabase();
    await mongoose.disconnect();
  }
});

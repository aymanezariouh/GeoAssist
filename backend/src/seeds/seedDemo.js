import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User.schema.js";
import Sector from "../models/sector.schema.js";
import Site from "../models/Site.schema.js";
import Breakdown from "../models/breakdown.schema.js";
import Mission from "../models/missionSchema.js";
import connectDB from "../config/db.js";

// Run seedUsers and seedSectors first. This seed only creates records that are missing.
try {
  await connectDB();
  const clients = await User.find({ email: { $in: ["client1@geoassist.test", "client2@geoassist.test"] }, role: "client" }).sort({ email: 1 });
  const technicians = await User.find({ email: { $in: ["tech1@geoassist.test", "tech2@geoassist.test"] }, role: "technician" }).sort({ email: 1 });
  const sectors = await Sector.find({ active: { $ne: false } }).sort({ code: 1 }).limit(3);
  if (clients.length !== 2 || technicians.length !== 2 || sectors.length < 3) {
    throw new Error("Seed two clients, two technicians, and at least three sectors first");
  }
  const sites = [];
  for (let clientIndex = 0; clientIndex < 2; clientIndex += 1) {
    for (let sectorIndex = 0; sectorIndex < 3; sectorIndex += 1) {
      const name = `Demo Site ${clientIndex * 3 + sectorIndex + 1}`;
      let site = await Site.findOne({ name, client: clients[clientIndex]._id });
      if (!site) {
        site = await Site.create({
          name,
          address: `Nador demo location ${clientIndex * 3 + sectorIndex + 1}`,
          client: clients[clientIndex]._id,
          sector: sectors[sectorIndex]._id,
          location: sectors[sectorIndex].anchor,
        });
      }
      sites.push(site);
    }
  }
  for (let index = 0; index < 10; index += 1) {
    const site = sites[index % sites.length];
    const name = `Demo Breakdown ${index + 1}`;
    const existing = await Breakdown.findOne({ title: name, site: site._id, client: site.client });
    if (existing) continue;
    const completed = index === 8 || index === 9;
    const createdAt = new Date(Date.now() - (index + 2) * 60 * 60 * 1000);
    const resolvedAt = completed ? new Date(createdAt.getTime() + (index === 8 ? 30 : 90) * 60000) : undefined;
    const breakdown = await Breakdown.create({
      title: name,
      description: `Presentation issue ${index + 1} at ${site.name}`,
      site: site._id,
      client: site.client,
      sector: site.sector,
      location: site.location,
      status: completed ? "resolved" : "pending",
      createdAt,
      resolvedAt,
      history: [
        { status: "pending", actor: site.client, createdAt },
        ...(completed ? [{ status: "assigned", actor: site.client, createdAt }, { status: "accepted", actor: technicians[index % 2]._id, createdAt }, { status: "in_progress", actor: technicians[index % 2]._id, createdAt }, { status: "resolved", actor: technicians[index % 2]._id, createdAt: resolvedAt }] : []),
      ],
    });
    if (completed) {
      await Mission.create({ breakdown: breakdown._id, technician: technicians[index % 2]._id, client: site.client, status: "completed", startedAt: createdAt, completedAt: resolvedAt });
    }
  }
  for (let index = 0; index < 2; index += 1) {
    const technician = technicians[index];
    if (!technician.techDetails?.lastGeoJSON?.coordinates) {
      await User.updateOne({ _id: technician._id }, { $set: { "techDetails.lastGeoJSON": sectors[index].anchor, "techDetails.positionUpdatedAt": new Date() } });
    }
  }
  console.log("Demo seed complete: 2 clients, 2 technicians, 3 sectors, 6 sites, 10 breakdowns");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}

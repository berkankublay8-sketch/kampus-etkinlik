import "dotenv/config";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { seedEvents } from "./data/seed-events.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";

try {
  await connectDatabase();
  const passwordHash = await bcrypt.hash(randomBytes(32).toString("hex"), 10);
  const seedUser = new User({ name: "Seed User", email: "seed@ornek.com", passwordHash });
  await seedUser.validate();
  await Promise.all(seedEvents.map((event) => new Event({ ...event, owner: seedUser.id }).validate()));

  // Bu komut yalnızca örnek veriyle sıfırlanacak veritabanında çalıştırılmalı.
  await Event.deleteMany({});
  await User.deleteMany({});
  await seedUser.save();
  const created = await Event.insertMany(seedEvents.map((event) => ({ ...event, owner: seedUser.id })));
  console.log(`${created.length} etkinlik eklendi`);
} catch (error) {
  console.error("Seed tamamlanamadı.", error.name);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}

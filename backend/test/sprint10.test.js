import "dotenv/config";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { execFile } from "node:child_process";
import { setServers } from "node:dns";
import { after, before, test } from "node:test";
import { promisify } from "node:util";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import app from "../src/app.js";
import { Event } from "../src/models/event-model.js";
import { User } from "../src/models/user-model.js";

const dbName = `kampus_sprint10_test_${randomBytes(6).toString("hex")}`;
const execFileAsync = promisify(execFile);
let server;
let baseUrl;

before(async () => {
  assert.ok(process.env.MONGODB_URI, "MONGODB_URI gerekli");
  assert.ok(process.env.JWT_SECRET, "JWT_SECRET gerekli");
  if (process.env.MONGODB_URI.startsWith("mongodb+srv://") && process.env.MONGODB_DNS_SERVERS) {
    setServers(process.env.MONGODB_DNS_SERVERS.split(",").map((server) => server.trim()));
  }
  await mongoose.connect(process.env.MONGODB_URI, { dbName, serverSelectionTimeoutMS: 10000 });
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (mongoose.connection.readyState === 1) {
    assert.match(mongoose.connection.name, /^kampus_sprint10_test_/);
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
});

async function request(method, path, body, token, authorization) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  if (authorization !== undefined) headers.Authorization = authorization;
  const response = await fetch(baseUrl + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, body: text ? JSON.parse(text) : null };
}

test("Sprint 10 sözleşmesi ve sahiplik", async () => {
  const a = { name: "Ayşe", email: "AYSE@ornek.com ", password: "gizli123" };
  const b = { name: "Berk", email: "berk@ornek.com", password: "gizli456" };
  let result = await request("POST", "/auth/register", { name: "Ayşe" });
  assert.equal(result.status, 400);
  result = await request("POST", "/auth/register", { ...a, password: "12345" });
  assert.equal(result.status, 400);

  const registeredA = await request("POST", "/auth/register", a);
  assert.equal(registeredA.status, 201);
  assert.deepEqual(Object.keys(registeredA.body).sort(), ["_id", "email", "name"]);
  assert.equal(registeredA.body.email, "ayse@ornek.com");
  const storedA = await User.findById(registeredA.body._id);
  assert.match(storedA.passwordHash, /^\$2[aby]\$/);
  assert.notEqual(storedA.passwordHash, a.password);

  result = await request("POST", "/auth/register", { ...a, email: "ayse@ORNEK.com" });
  assert.equal(result.status, 409);
  const registeredB = await request("POST", "/auth/register", b);
  assert.equal(registeredB.status, 201);

  const wrongPassword = await request("POST", "/auth/login", { email: a.email, password: "wrong" });
  const unknownEmail = await request("POST", "/auth/login", { email: "none@ornek.com", password: "wrong" });
  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownEmail.status, 401);
  assert.deepEqual(wrongPassword.body, unknownEmail.body);

  const loginA = await request("POST", "/auth/login", { email: a.email, password: a.password });
  const loginB = await request("POST", "/auth/login", { email: b.email, password: b.password });
  assert.equal(loginA.status, 200);
  assert.equal(loginB.status, 200);
  assert.deepEqual(Object.keys(loginA.body).sort(), ["token", "user"]);
  assert.deepEqual(Object.keys(loginA.body.user).sort(), ["_id", "email", "name"]);
  assert.equal(jwt.verify(loginA.body.token, process.env.JWT_SECRET).sub, registeredA.body._id);
  const tokenA = loginA.body.token;
  const tokenB = loginB.body.token;

  assert.equal((await request("GET", "/auth/me", undefined, tokenA)).status, 200);
  assert.equal((await request("GET", "/auth/me")).status, 401);
  assert.equal((await request("GET", "/auth/me", undefined, undefined, tokenA)).status, 401);
  assert.equal((await request("GET", "/auth/me", undefined, undefined, "Bearer bad.token" )).status, 401);
  assert.equal((await request("GET", "/auth/me", undefined, jwt.sign({ sub: registeredA.body._id }, "another-secret"))).status, 401);
  assert.equal((await request("GET", "/auth/me", undefined, jwt.sign({ sub: registeredA.body._id }, process.env.JWT_SECRET, { expiresIn: -1 }))).status, 401);

  const eventBody = { title: "Sprint 10 Etkinliği", category: "Seminer", date: "15-12-2026", capacity: 30 };
  assert.equal((await request("POST", "/events", eventBody)).status, 401);
  const created = await request("POST", "/events", { ...eventBody, owner: registeredB.body._id }, tokenA);
  assert.equal(created.status, 201);
  assert.equal(created.body.owner, registeredA.body._id);
  const id = created.body._id;
  assert.equal((await request("GET", "/events")).status, 200);
  assert.equal((await request("GET", `/events/${id}`)).status, 200);
  assert.equal((await request("GET", "/events/upcoming")).status, 200);
  assert.equal((await request("PATCH", `/events/${id}`, { title: "Başka" }, tokenB)).status, 403);
  assert.equal((await request("DELETE", `/events/${id}`, undefined, tokenB)).status, 403);
  assert.equal((await request("PATCH", `/events/${id}`, { owner: registeredB.body._id }, tokenA)).status, 400);
  assert.equal((await request("PATCH", `/events/${id}`, { title: "Güncellenmiş Etkinlik" }, tokenA)).status, 200);
  assert.equal((await request("DELETE", `/events/${id}`, undefined, tokenA)).status, 204);
  assert.equal((await request("DELETE", `/events/${id}`, undefined, tokenA)).status, 404);
  assert.equal(await Event.countDocuments({}), 0);
});

test("seed iki kez çalışınca altı sahipli etkinlik ve hash'li kullanıcı kalır", async () => {
  const isolatedUri = new URL(process.env.MONGODB_URI);
  isolatedUri.pathname = `/${dbName}`;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { stdout } = await execFileAsync(process.execPath, ["src/seed.js"], {
      cwd: new URL("..", import.meta.url),
      env: { ...process.env, MONGODB_URI: isolatedUri.toString() },
    });
    assert.match(stdout, /6 etkinlik eklendi/);
    assert.equal(await Event.countDocuments({}), 6);
    assert.equal(await User.countDocuments({}), 1);
  }
  const seedUser = await User.findOne({ email: "seed@ornek.com" });
  assert.match(seedUser.passwordHash, /^\$2[aby]\$/);
  assert.equal(await Event.countDocuments({ owner: seedUser.id }), 6);
});

test("Postman Sprint 10 koleksiyonu", { skip: !process.env.RUN_POSTMAN_COLLECTION }, async () => {
  const command = `newman run requests/kampus-api-sprint10.json --env-var baseUrl=${baseUrl} --reporters cli`;
  const { stdout } = await execFileAsync("powershell.exe", ["-NoProfile", "-Command", command], {
    cwd: new URL("..", import.meta.url),
    maxBuffer: 5 * 1024 * 1024,
  });
  assert.match(stdout, /requests[^\r\n]*19[^\r\n]*0/);
  assert.match(stdout, /assertions[^\r\n]*41[^\r\n]*0/);
});

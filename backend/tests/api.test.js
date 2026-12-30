const assert = require("node:assert/strict");
const { after, before, beforeEach, test } = require("node:test");
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const supertest = require("supertest");

process.env.JWT_SECRET = "test-secret-with-at-least-thirty-two-characters";
process.env.NODE_ENV = "test";

const app = require("../server");
const User = require("../models/User");
const Task = require("../models/Task");

let mongo;

async function csrf(agent) {
  const response = await agent.get("/api/auth/csrf").expect(200);
  return response.body.csrfToken;
}

async function register(agent, email, expectedStatus = 201) {
  const token = await csrf(agent);
  return agent
    .post("/api/auth/register")
    .set("X-CSRF-Token", token)
    .send({ email, password: "strong-password-123" })
    .expect(expectedStatus);
}

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

beforeEach(async () => {
  await Promise.all([User.deleteMany({}), Task.deleteMany({})]);
});

after(async () => {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
});

test("registration hashes passwords and creates an authenticated session", async () => {
  const agent = supertest.agent(app);
  const response = await register(agent, "Alice@Example.com");
  assert.equal(response.body.user.email, "alice@example.com");
  assert.ok(response.headers["set-cookie"].some((cookie) => cookie.includes("taskflow_token=") && cookie.includes("HttpOnly")));

  const user = await User.findOne({ email: "alice@example.com" }).select("+passwordHash");
  assert.ok(user.passwordHash);
  assert.notEqual(user.passwordHash, "strong-password-123");
  assert.equal(await bcrypt.compare("strong-password-123", user.passwordHash), true);
  await agent.get("/api/auth/me").expect(200, {
    user: { id: user.id, email: "alice@example.com" }
  });
});

test("registration requires a valid CSRF token and rejects duplicate accounts", async () => {
  const agent = supertest.agent(app);
  await agent.post("/api/auth/register")
    .send({ email: "alice@example.com", password: "strong-password-123" })
    .expect(403);
  await register(agent, "alice@example.com");
  await register(agent, "ALICE@example.com", 409);
});

test("task APIs require authentication and isolate task access by owner", async () => {
  const alice = supertest.agent(app);
  const aliceRegistration = await register(alice, "alice@example.com");
  const aliceCsrf = await csrf(alice);
  const taskResponse = await alice.post("/api/tasks")
    .set("X-CSRF-Token", aliceCsrf)
    .send({ title: "Alice task", status: "Pending" })
    .expect(201);
  const taskId = taskResponse.body._id;
  assert.equal(taskResponse.body.owner, aliceRegistration.body.user.id);

  await supertest(app).get("/api/tasks").expect(401);
  await supertest(app).post("/api/tasks").send({ title: "Unauthenticated" }).expect(401);
  await Task.collection.insertOne({
    title: "Legacy unassigned task",
    description: "",
    status: "Pending",
    dueDate: null,
    createdAt: new Date(),
    updatedAt: new Date()
  });

  const bob = supertest.agent(app);
  await register(bob, "bob@example.com");
  const bobCsrf = await csrf(bob);
  await bob.get("/api/tasks").expect(200, []);
  await bob.get(`/api/tasks/${taskId}`).expect(404);
  await bob.put(`/api/tasks/${taskId}`)
    .set("X-CSRF-Token", bobCsrf)
    .send({ title: "Stolen task" })
    .expect(404);
  await bob.delete(`/api/tasks/${taskId}`)
    .set("X-CSRF-Token", bobCsrf)
    .expect(404);
  await alice.get(`/api/tasks/${taskId}`).expect(200);
  await alice.get("/api/tasks").expect(200, [taskResponse.body]);
});

test("task mutations enforce CSRF and preserve CRUD behavior", async () => {
  const agent = supertest.agent(app);
  await register(agent, "owner@example.com");
  const token = await csrf(agent);
  await agent.post("/api/tasks").send({ title: "Missing CSRF" }).expect(403);
  const created = await agent.post("/api/tasks")
    .set("X-CSRF-Token", token)
    .send({ title: "A task", description: "Details", status: "Pending" })
    .expect(201);
  const updated = await agent.put(`/api/tasks/${created.body._id}`)
    .set("X-CSRF-Token", token)
    .send({ status: "Completed" })
    .expect(200);
  assert.equal(updated.body.status, "Completed");
  await agent.delete(`/api/tasks/${created.body._id}`)
    .set("X-CSRF-Token", token)
    .expect(200);
  await agent.get("/api/tasks").expect(200, []);
});

test("login rejects invalid credentials and logout clears the session", async () => {
  const agent = supertest.agent(app);
  await register(agent, "user@example.com");
  const token = await csrf(agent);
  await agent.post("/api/auth/login")
    .set("X-CSRF-Token", token)
    .send({ email: "user@example.com", password: "wrong-password" })
    .expect(401);
  await agent.post("/api/auth/logout")
    .set("X-CSRF-Token", token)
    .expect(200);
  await agent.get("/api/auth/me").expect(401);
});

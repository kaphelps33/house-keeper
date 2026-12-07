import { it, beforeAll, beforeEach, afterEach, afterAll, expect } from "vitest";
import request from "supertest";
import { app } from "../app";
import type Database from "better-sqlite3";
import { makeTestDB } from "./testDb";
import { describe } from "node:test";

let db: Database.Database;

beforeAll(() => {
  db = makeTestDB();
});
beforeEach(() => {
  db.exec("SAVEPOINT t");
});
afterEach(() => {
  db.exec("ROLLBACK to t");
});
afterAll(() => {
  db.close();
});

it("GET /api/health returns 200 and status ok", async () => {
  const res = await request(app).get("/api/health");
  expect(res.status).toEqual(200);
  expect(res.body).toHaveProperty("status");
});

describe("authentication routes", () => {
  it("POST /auth/sign-up returns 404 with missing information", async () => {
    const res = await request(app).post("/auth/sign-up");
    console.log(res.status);
    expect(res.status).toEqual(404);
    expect(res.body).toHaveProperty("error");
  });
});

const crypto = require("node:crypto");
const { env } = require("../config/env");
const { createHttpError } = require("../utils/errors");
const { serializeUserRow, validateRegisterPayload } = require("../models/user.model");

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || "").split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function signToken(payload) {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString(
    "base64url"
  );
  const body = Buffer.from(
    JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30, // 30 days
    })
  ).toString("base64url");
  const signature = crypto
    .createHmac("sha256", env.authSecret)
    .update(`${header}.${body}`)
    .digest("base64url");
  return `${header}.${body}.${signature}`;
}

function verifyToken(token) {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto
    .createHmac("sha256", env.authSecret)
    .update(`${header}.${body}`)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function createAuthService(db) {
  async function registerUser(payload) {
    validateRegisterPayload(payload);
    const fullName = payload.fullName.trim();
    const email = payload.email.trim().toLowerCase();
    const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";
    const collegeId =
      typeof payload.collegeId === "string" ? payload.collegeId.trim() : "";

    const existingRes = await db.query(
      "SELECT id FROM users WHERE LOWER(email) = LOWER($1)",
      [email]
    );
    if (existingRes.rows.length > 0) {
      throw createHttpError(409, "An account with this email already exists.");
    }

    const now = new Date().toISOString();
    const passwordHash = hashPassword(payload.password);

    const res = await db.query(
      `
        INSERT INTO users (full_name, email, phone, college_id, password_hash, role, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, 'customer', $6, $7)
        RETURNING *
      `,
      [fullName, email, phone, collegeId, passwordHash, now, now]
    );

    const user = serializeUserRow(res.rows[0]);
    const token = signToken({ sub: user.id, email: user.email, role: user.role });
    return { user, token };
  }

  async function loginUser(payload) {
    if (!payload || typeof payload !== "object") {
      throw createHttpError(400, "Invalid login payload.");
    }
    const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
    const password = typeof payload.password === "string" ? payload.password : "";

    if (!email || !password) {
      throw createHttpError(400, "Email and password are required.");
    }

    const res = await db.query("SELECT * FROM users WHERE LOWER(email) = LOWER($1)", [
      email,
    ]);
    const row = res.rows[0];
    if (!row || !verifyPassword(password, row.password_hash)) {
      throw createHttpError(401, "Invalid email or password.");
    }

    const user = serializeUserRow(row);
    const token = signToken({ sub: user.id, email: user.email, role: user.role });
    return { user, token };
  }

  async function getUserFromToken(token) {
    const decoded = verifyToken(token);
    if (!decoded || !decoded.sub) {
      throw createHttpError(401, "Invalid or expired session token.");
    }
    const res = await db.query("SELECT * FROM users WHERE id = $1", [
      Number(decoded.sub),
    ]);
    const user = serializeUserRow(res.rows[0]);
    if (!user) {
      throw createHttpError(401, "User account not found.");
    }
    return user;
  }

  async function listCustomers({ search = "" } = {}) {
    const clauses = [];
    const params = [];

    if (search && search.trim()) {
      const q = `%${search.trim().toLowerCase()}%`;
      params.push(q);
      const p = `$${params.length}`;
      clauses.push(
        `(LOWER(full_name) LIKE ${p} OR LOWER(email) LIKE ${p} OR LOWER(phone) LIKE ${p} OR LOWER(college_id) LIKE ${p})`
      );
    }

    const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const res = await db.query(
      `SELECT * FROM users ${whereSql} ORDER BY id DESC`,
      params
    );
    return res.rows.map(serializeUserRow);
  }

  return {
    registerUser,
    loginUser,
    getUserFromToken,
    listCustomers,
  };
}

module.exports = { createAuthService };

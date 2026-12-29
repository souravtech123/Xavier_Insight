const { createHttpError } = require("../utils/errors");

function serializeUserRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone || "",
    collegeId: row.college_id || "",
    role: row.role || "customer",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateRegisterPayload(payload) {
  if (!payload || typeof payload !== "object") {
    throw createHttpError(400, "Invalid registration payload.");
  }

  const fullName = typeof payload.fullName === "string" ? payload.fullName.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  const password = typeof payload.password === "string" ? payload.password : "";
  const phone = typeof payload.phone === "string" ? payload.phone.trim() : "";

  const errors = [];
  if (!fullName || fullName.length < 2) {
    errors.push("Full name is required (min 2 characters).");
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("A valid email address is required.");
  }
  if (!password || password.length < 6) {
    errors.push("Password must be at least 6 characters.");
  }
  if (phone && phone.replace(/\D/g, "").length < 7) {
    errors.push("Phone number looks invalid.");
  }

  if (errors.length > 0) {
    throw createHttpError(400, errors.join(" "));
  }
}

module.exports = { serializeUserRow, validateRegisterPayload };
